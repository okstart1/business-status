"""
Metric-related Pydantic schemas.
"""
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from uuid import UUID
from typing import Optional, Dict, Any
from enum import Enum

class MetricType(str, Enum):
    """Enumeration of supported metric types."""
    COUNTER = "counter"
    GAUGE = "gauge"
    HISTOGRAM = "histogram"

class MetricCreate(BaseModel):
    """Schema for creating a new metric."""
    metric_name: str = Field(..., max_length=255, description="Name of the metric")
    metric_value: float = Field(..., description="Numeric value of the metric")
    metric_type: MetricType = Field(..., description="Type of metric")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Additional metadata")
    timestamp: Optional[datetime] = Field(None, description="Timestamp for the metric (defaults to now)")

class MetricUpdate(BaseModel):
    """Schema for updating an existing metric."""
    metric_value: Optional[float] = None
    metadata: Optional[Dict[str, Any]] = None

class MetricResponse(BaseModel):
    """Schema for metric response."""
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
    """Schema for metric summary statistics."""
    metric_name: str
    count: int
    avg_value: float
    min_value: float
    max_value: float
    latest_value: float
    latest_timestamp: datetime

class MetricTrend(BaseModel):
    """Schema for metric trend data points."""
    timestamp: datetime
    value: float

class MetricListParams(BaseModel):
    """Schema for metric list query parameters."""
    metric_name: Optional[str] = None
    metric_type: Optional[MetricType] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    limit: int = Field(default=100, ge=1, le=1000)
    offset: int = Field(default=0, ge=0)