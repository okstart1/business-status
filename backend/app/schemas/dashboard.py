"""
Dashboard-related Pydantic schemas.
"""
from pydantic import BaseModel, ConfigDict, Field
from datetime import datetime
from uuid import UUID
from typing import Optional, Dict, Any

class DashboardStats(BaseModel):
    """Schema for dashboard statistics."""
    total_users: int = Field(..., description="Total number of users")
    total_revenue: float = Field(..., description="Total revenue")
    active_users: int = Field(..., description="Number of active users")
    conversion_rate: float = Field(..., description="Conversion rate percentage")

class DashboardConfigCreate(BaseModel):
    """Schema for creating a dashboard configuration."""
    name: str = Field(..., max_length=255, description="Name of the dashboard configuration")
    description: Optional[str] = Field(None, description="Description of the dashboard")
    config_json: Dict[str, Any] = Field(..., description="Dashboard configuration JSON")
    is_default: bool = Field(default=False, description="Whether this is the default dashboard")

class DashboardConfigUpdate(BaseModel):
    """Schema for updating a dashboard configuration."""
    name: Optional[str] = Field(None, max_length=255)
    description: Optional[str] = None
    config_json: Optional[Dict[str, Any]] = None
    is_default: Optional[bool] = None

class DashboardConfigResponse(BaseModel):
    """Schema for dashboard configuration response."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    name: str
    description: Optional[str]
    config_json: Dict[str, Any]
    is_default: bool
    created_at: datetime
    updated_at: datetime