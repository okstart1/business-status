# Dashboard/Analytics Backend Architecture

## Overview
This document outlines the backend architecture for a Dashboard/Analytics web application built with Python FastAPI and PostgreSQL. The system is designed to handle user authentication, metrics collection, and dashboard configuration management with scalability and performance in mind.

## Technology Stack
- **Framework**: FastAPI (Python 3.11+)
- **Database**: PostgreSQL 15+
- **ORM**: SQLAlchemy 2.0
- **Migrations**: Alembic
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Pydantic v2
- **Caching**: Redis (optional for session management and query caching)
- **Connection Pooling**: asyncpg with SQLAlchemy async engine

## Project Structure

```
app/
├── __init__.py
├── main.py                     # FastAPI application entry point
├── config.py                   # Configuration management
├── database.py                 # Database connection and session management
├── dependencies.py             # Common dependencies (auth, db session)
├── middleware/
│   ├── __init__.py
│   ├── error_handler.py       # Global error handling middleware
│   ├── rate_limiter.py        # Rate limiting middleware
│   └── cors.py                # CORS configuration
├── models/
│   ├── __init__.py
│   ├── base.py                # Base model class
│   ├── user.py                # User model
│   ├── metric.py              # Metrics model
│   └── dashboard.py           # Dashboard configuration model
├── schemas/
│   ├── __init__.py
│   ├── user.py                # User Pydantic schemas
│   ├── metric.py              # Metrics Pydantic schemas
│   ├── dashboard.py           # Dashboard Pydantic schemas
│   └── auth.py                # Authentication schemas
├── api/
│   ├── __init__.py
│   ├── v1/
│   │   ├── __init__.py
│   │   ├── router.py          # Main v1 router
│   │   ├── auth.py            # Authentication endpoints
│   │   ├── metrics.py         # Metrics endpoints
│   │   └── dashboard.py       # Dashboard endpoints
├── services/
│   ├── __init__.py
│   ├── auth.py                # Authentication business logic
│   ├── metrics.py             # Metrics business logic
│   └── dashboard.py           # Dashboard business logic
├── utils/
│   ├── __init__.py
│   ├── security.py            # Password hashing, JWT utilities
│   ├── pagination.py          # Pagination utilities
│   └── validators.py          # Custom validators
└── tests/
    ├── __init__.py
    ├── conftest.py            # Test configuration
    ├── test_auth.py
    ├── test_metrics.py
    └── test_dashboard.py

alembic/
├── versions/
├── env.py
├── script.py.mako
└── alembic.ini

requirements.txt
.env.example
.gitignore
docker-compose.yml
Dockerfile
README.md
```

## Database Schema Design

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_superuser BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
```

### Metrics Table
```sql
CREATE TABLE metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_name VARCHAR(255) NOT NULL,
    metric_value DECIMAL(15,4) NOT NULL,
    metric_type VARCHAR(50) NOT NULL, -- 'counter', 'gauge', 'histogram'
    metadata JSONB DEFAULT '{}',
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_metrics_user_id ON metrics(user_id);
CREATE INDEX idx_metrics_timestamp ON metrics(timestamp);
CREATE INDEX idx_metrics_name_user ON metrics(metric_name, user_id);
CREATE INDEX idx_metrics_type ON metrics(metric_type);
-- Composite index for analytics queries
CREATE INDEX idx_metrics_analytics ON metrics(user_id, metric_name, timestamp);
```

### Dashboard Configs Table
```sql
CREATE TABLE dashboard_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    config_json JSONB NOT NULL DEFAULT '{}',
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, name)
);

CREATE INDEX idx_dashboard_configs_user_id ON dashboard_configs(user_id);
CREATE INDEX idx_dashboard_configs_default ON dashboard_configs(user_id, is_default);
```

## SQLAlchemy Model Definitions

### Base Model
```python
# app/models/base.py
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import DateTime, func
from datetime import datetime
import uuid

class Base(DeclarativeBase):
    pass

class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
```

### User Model
```python
# app/models/user.py
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Boolean, UUID
from .base import Base, TimestampMixin
import uuid

class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    username: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_superuser: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    metrics = relationship("Metric", back_populates="user", cascade="all, delete-orphan")
    dashboard_configs = relationship("DashboardConfig", back_populates="user", cascade="all, delete-orphan")
```

### Metric Model
```python
# app/models/metric.py
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, DECIMAL, DateTime, ForeignKey, JSON, UUID
from .base import Base
from datetime import datetime
import uuid

class Metric(Base):
    __tablename__ = "metrics"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    metric_name: Mapped[str] = mapped_column(String(255), index=True)
    metric_value: Mapped[float] = mapped_column(DECIMAL(15, 4))
    metric_type: Mapped[str] = mapped_column(String(50), index=True)
    metadata: Mapped[dict] = mapped_column(JSON, default={})
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        index=True,
        default=func.now
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    # Relationships
    user = relationship("User", back_populates="metrics")
```

### Dashboard Config Model
```python
# app/models/dashboard.py
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Text, Boolean, ForeignKey, JSON, UUID, UniqueConstraint
from .base import Base, TimestampMixin
import uuid

class DashboardConfig(Base, TimestampMixin):
    __tablename__ = "dashboard_configs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        index=True
    )
    name: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text, nullable=True)
    config_json: Mapped[dict] = mapped_column(JSON, default={})
    is_default: Mapped[bool] = mapped_column(Boolean, default=False)

    # Relationships
    user = relationship("User", back_populates="dashboard_configs")

    __table_args__ = (
        UniqueConstraint('user_id', 'name', name='unique_user_dashboard_name'),
    )
```

## Pydantic Schema Definitions

### Authentication Schemas
```python
# app/schemas/auth.py
from pydantic import BaseModel, EmailStr
from typing import Optional

class UserRegister(BaseModel):
    email: EmailStr
    username: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class TokenData(BaseModel):
    user_id: Optional[str] = None
```

### User Schemas
```python
# app/schemas/user.py
from pydantic import BaseModel, EmailStr, ConfigDict
from datetime import datetime
from uuid import UUID
from typing import Optional

class UserBase(BaseModel):
    email: EmailStr
    username: str

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    is_active: Optional[bool] = None

class UserInDB(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    is_active: bool
    is_superuser: bool
    created_at: datetime
    updated_at: datetime

class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    is_active: bool
    created_at: datetime
```

### Metric Schemas
```python
# app/schemas/metric.py
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from uuid import UUID
from typing import Optional, Dict, Any
from enum import Enum

class MetricType(str, Enum):
    COUNTER = "counter"
    GAUGE = "gauge"
    HISTOGRAM = "histogram"

class MetricCreate(BaseModel):
    metric_name: str = Field(..., max_length=255)
    metric_value: float
    metric_type: MetricType
    metadata: Optional[Dict[str, Any]] = {}
    timestamp: Optional[datetime] = None

class MetricUpdate(BaseModel):
    metric_value: Optional[float] = None
    metadata: Optional[Dict[str, Any]] = None

class MetricResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    metric_name: str
    metric_value: float
    metric_type: str
    metadata: Dict[str, Any]
    timestamp: datetime
    user_id: UUID
    created_at: datetime

class MetricSummary(BaseModel):
    metric_name: str
    count: int
    avg_value: float
    min_value: float
    max_value: float
    latest_value: float
    latest_timestamp: datetime

class MetricTrend(BaseModel):
    timestamp: datetime
    value: float
```

### Dashboard Schemas
```python
# app/schemas/dashboard.py
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from uuid import UUID
from typing import Optional, Dict, Any

class DashboardConfigCreate(BaseModel):
    name: str = Field(..., max_length=255)
    description: Optional[str] = None
    config_json: Dict[str, Any]
    is_default: bool = False

class DashboardConfigUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    config_json: Optional[Dict[str, Any]] = None
    is_default: Optional[bool] = None

class DashboardConfigResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    name: str
    description: Optional[str]
    config_json: Dict[str, Any]
    is_default: bool
    created_at: datetime
    updated_at: datetime
```

## API Endpoint Specifications

### Authentication Endpoints
```python
# POST /api/v1/auth/register
# Request: UserRegister
# Response: UserResponse
# Status: 201 Created

# POST /api/v1/auth/login
# Request: UserLogin
# Response: Token
# Status: 200 OK

# GET /api/v1/auth/me
# Headers: Authorization: Bearer <token>
# Response: UserResponse
# Status: 200 OK

# POST /api/v1/auth/refresh
# Headers: Authorization: Bearer <refresh_token>
# Response: Token
# Status: 200 OK
```

### Metrics Endpoints
```python
# GET /api/v1/metrics
# Query Parameters:
#   - metric_name: Optional[str]
#   - metric_type: Optional[MetricType]
#   - start_date: Optional[datetime]
#   - end_date: Optional[datetime]
#   - limit: int = 100
#   - offset: int = 0
# Response: List[MetricResponse]
# Status: 200 OK

# POST /api/v1/metrics
# Request: MetricCreate
# Response: MetricResponse
# Status: 201 Created

# GET /api/v1/metrics/{metric_id}
# Response: MetricResponse
# Status: 200 OK

# PUT /api/v1/metrics/{metric_id}
# Request: MetricUpdate
# Response: MetricResponse
# Status: 200 OK

# DELETE /api/v1/metrics/{metric_id}
# Status: 204 No Content

# GET /api/v1/metrics/summary
# Query Parameters:
#   - metric_name: Optional[str]
#   - start_date: Optional[datetime]
#   - end_date: Optional[datetime]
# Response: List[MetricSummary]
# Status: 200 OK

# GET /api/v1/metrics/trends
# Query Parameters:
#   - metric_name: str (required)
#   - start_date: Optional[datetime]
#   - end_date: Optional[datetime]
#   - interval: str = "1h" (1h, 1d, 1w)
# Response: List[MetricTrend]
# Status: 200 OK
```

### Dashboard Endpoints
```python
# GET /api/v1/dashboard/configs
# Response: List[DashboardConfigResponse]
# Status: 200 OK

# POST /api/v1/dashboard/configs
# Request: DashboardConfigCreate
# Response: DashboardConfigResponse
# Status: 201 Created

# GET /api/v1/dashboard/configs/{config_id}
# Response: DashboardConfigResponse
# Status: 200 OK

# PUT /api/v1/dashboard/configs/{config_id}
# Request: DashboardConfigUpdate
# Response: DashboardConfigResponse
# Status: 200 OK

# DELETE /api/v1/dashboard/configs/{config_id}
# Status: 204 No Content

# GET /api/v1/dashboard/configs/default
# Response: DashboardConfigResponse
# Status: 200 OK

# PUT /api/v1/dashboard/configs/{config_id}/set-default
# Status: 200 OK
```

## Security Implementation

### JWT Authentication
- Access tokens with 15-minute expiration
- Refresh tokens with 7-day expiration
- Token blacklisting for logout functionality
- Secure token storage recommendations

### Password Security
- bcrypt hashing with salt rounds = 12
- Password strength validation
- Rate limiting on login attempts

### API Security
- Input validation with Pydantic
- SQL injection prevention with SQLAlchemy ORM
- CORS configuration for frontend domains
- Request size limits
- API key authentication for service-to-service calls

## Performance Optimizations

### Database Optimizations
```sql
-- Indexes for common query patterns
CREATE INDEX CONCURRENTLY idx_metrics_user_time_range
ON metrics(user_id, timestamp)
WHERE timestamp >= NOW() - INTERVAL '30 days';

-- Partial index for active users
CREATE INDEX CONCURRENTLY idx_users_active
ON users(id) WHERE is_active = true;

-- Composite index for dashboard queries
CREATE INDEX CONCURRENTLY idx_dashboard_user_default
ON dashboard_configs(user_id, is_default)
WHERE is_default = true;
```

### Query Optimization Strategies
- Use of database connection pooling (asyncpg)
- Lazy loading for relationships
- Bulk operations for metrics insertion
- Query result caching with Redis
- Database query logging and monitoring

### Caching Strategy
- Redis for session storage
- Query result caching for analytics endpoints
- Application-level caching for dashboard configs
- CDN integration for static assets

## Rate Limiting Strategy

### Implementation Levels
1. **Global Rate Limiting**: 1000 requests/hour per IP
2. **User Rate Limiting**: 500 requests/hour per authenticated user
3. **Endpoint-Specific Limiting**:
   - Authentication endpoints: 5 attempts/minute
   - Metrics creation: 100 requests/minute
   - Analytics queries: 50 requests/minute

### Rate Limiting Storage
- Redis-based rate limiting with sliding window
- Rate limit headers in responses
- Graceful degradation when limits exceeded

## Error Handling

### Error Response Format
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": ["error description"]
    },
    "timestamp": "2024-01-01T00:00:00Z",
    "request_id": "uuid"
  }
}
```

### Error Categories
- **400 Bad Request**: Validation errors, malformed requests
- **401 Unauthorized**: Authentication required
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **422 Unprocessable Entity**: Business logic validation errors
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: Server errors with request tracking

## Monitoring and Observability

### Logging Strategy
- Structured logging with JSON format
- Request/response logging with correlation IDs
- Database query logging for performance monitoring
- Security event logging

### Metrics and Monitoring
- Application metrics (request latency, error rates)
- Database metrics (connection pool, query performance)
- Business metrics (user activity, data volume)
- Infrastructure metrics integration

### Health Checks
- `/health` endpoint for basic health check
- `/health/detailed` for comprehensive system status
- Database connectivity check
- External service dependency checks

## Deployment Considerations

### Docker Configuration
- Multi-stage Dockerfile for optimized image size
- Non-root user for security
- Health check integration
- Environment-specific configurations

### Environment Configuration
- Development, staging, and production environments
- Environment variable management
- Secret management integration
- Database migration automation

### Scalability Planning
- Horizontal scaling with load balancer
- Database read replicas for analytics queries
- Microservice decomposition strategy
- Event-driven architecture for real-time updates

This architecture provides a solid foundation for a scalable Dashboard/Analytics application with proper separation of concerns, security best practices, and performance optimizations built in from the start.