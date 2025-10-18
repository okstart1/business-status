# Dashboard Analytics Backend

A comprehensive FastAPI backend for the Dashboard Analytics application with authentication, metrics tracking, and dashboard configuration management.

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication
  - User registration and login
  - Protected routes with role-based access
  - Password hashing with bcrypt

- **Metrics Management**
  - Create, read, update, delete metrics
  - Support for different metric types (counter, gauge, histogram)
  - Time-series data and trends
  - Aggregated statistics and summaries
  - Filtering and pagination

- **Dashboard Configuration**
  - Save and manage custom dashboard layouts
  - JSON-based configuration storage
  - Default dashboard support
  - User-specific configurations

- **Database**
  - Async PostgreSQL with SQLAlchemy 2.0
  - Proper indexing for performance
  - Connection pooling
  - Automatic migrations

## 🏗️ Architecture

### Project Structure
```
backend/
├── app/
│   ├── models/           # SQLAlchemy models
│   │   ├── user.py       # User model with relationships
│   │   ├── metric.py     # Metric model with indexes
│   │   └── dashboard.py  # Dashboard configuration model
│   ├── routes/           # FastAPI routes
│   │   ├── auth.py       # Authentication endpoints
│   │   ├── metrics.py    # Metrics CRUD operations
│   │   ├── dashboard.py  # Dashboard management
│   │   └── users.py      # User management
│   ├── schemas/          # Pydantic schemas
│   │   ├── auth.py       # Auth request/response models
│   │   ├── user.py       # User schemas
│   │   ├── metric.py     # Metric schemas
│   │   └── dashboard.py  # Dashboard schemas
│   ├── services/         # Business logic
│   │   └── auth.py       # Authentication service
│   ├── utils/            # Utilities
│   │   └── security.py   # JWT and password utilities
│   ├── database.py       # Database configuration
│   └── main.py           # FastAPI application
├── init_db.py            # Database initialization script
├── requirements.txt      # Python dependencies
└── .env.example          # Environment variables template
```

## 🛠️ Setup & Installation

### Prerequisites
- Python 3.9+
- PostgreSQL 12+
- pip or pipenv

### 1. Clone and Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Environment Configuration
```bash
cp .env.example .env
# Edit .env with your database credentials and secret key
```

### 3. Database Setup
```bash
# Create PostgreSQL database
createdb dashboard_analytics

# Initialize tables (with optional sample data)
python init_db.py --with-sample-data
```

### 4. Run the Application
```bash
# Development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Production server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## 📚 API Documentation

Once running, access interactive API documentation at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info
- `POST /api/auth/refresh` - Refresh access token

#### Metrics
- `POST /api/metrics` - Create new metric
- `GET /api/metrics` - List metrics (with filtering)
- `GET /api/metrics/summary` - Get aggregated statistics
- `GET /api/metrics/trends` - Get time-series data
- `GET /api/metrics/{id}` - Get specific metric
- `PUT /api/metrics/{id}` - Update metric
- `DELETE /api/metrics/{id}` - Delete metric

#### Dashboard
- `POST /api/dashboard` - Create dashboard config
- `GET /api/dashboard` - List user's dashboards
- `GET /api/dashboard/{id}` - Get specific dashboard
- `PUT /api/dashboard/{id}` - Update dashboard
- `DELETE /api/dashboard/{id}` - Delete dashboard

## 🔐 Authentication Flow

1. **Register**: `POST /api/auth/register`
   ```json
   {
     "email": "user@example.com",
     "username": "username",
     "password": "secure_password"
   }
   ```

2. **Login**: `POST /api/auth/login`
   ```json
   {
     "email": "user@example.com",
     "password": "secure_password"
   }
   ```

3. **Use Token**: Include in Authorization header:
   ```
   Authorization: Bearer <access_token>
   ```

## 📊 Metrics Usage

### Create Metric
```json
POST /api/metrics
{
  "metric_name": "revenue",
  "metric_value": 15000.50,
  "metric_type": "gauge",
  "metadata": {
    "currency": "USD",
    "period": "monthly"
  }
}
```

### Query Metrics with Filters
```
GET /api/metrics?metric_name=revenue&start_date=2024-01-01&limit=50
```

### Get Trend Data
```
GET /api/metrics/trends?metric_name=revenue&days=30&interval_hours=6
```

## 🏪 Dashboard Configuration

### Create Dashboard
```json
POST /api/dashboard
{
  "name": "Sales Dashboard",
  "description": "Main sales metrics overview",
  "config_json": {
    "layout": "grid",
    "widgets": [
      {
        "id": "revenue_widget",
        "type": "metric",
        "metric_name": "revenue",
        "position": {"x": 0, "y": 0, "w": 6, "h": 4}
      }
    ],
    "theme": "dark",
    "refresh_interval": 30
  },
  "is_default": false
}
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql+asyncpg://...` |
| `SECRET_KEY` | JWT signing key | Required |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT token expiry | `15` |
| `CORS_ORIGINS` | Allowed origins | `http://localhost:5173` |
| `DATABASE_POOL_SIZE` | Connection pool size | `5` |

### Database Performance

The application includes optimized indexes:
- `idx_metrics_user_time_range` - User metrics by time range
- `idx_metrics_name_user` - Metrics by name and user
- `idx_metrics_analytics` - Analytics queries optimization

## 🧪 Development

### Running Tests
```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest
```

### Database Migrations
```bash
# Generate migration
alembic revision --autogenerate -m "Add new feature"

# Run migrations
alembic upgrade head
```

### Code Quality
```bash
# Format code
black app/

# Type checking
mypy app/

# Linting
flake8 app/
```

## 🚀 Deployment

### Docker
```dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Production Considerations
- Use environment variables for all secrets
- Configure proper logging
- Set up monitoring (health checks)
- Use a reverse proxy (nginx)
- Configure SSL/TLS
- Set up database backups

## 📈 Monitoring & Health

- Health check: `GET /health`
- API info: `GET /api/info`
- Structured logging with request IDs
- Global exception handling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes with tests
4. Run code quality checks
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.