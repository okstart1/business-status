from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str

class UserUpdate(UserBase):
    password: Optional[str] = None

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Dashboard schemas
class DashboardStats(BaseModel):
    total_users: int
    total_revenue: float
    active_users: int
    conversion_rate: float

class MetricCreate(BaseModel):
    metric_name: str
    metric_value: float
    category: Optional[str] = None

class MetricResponse(BaseModel):
    id: int
    metric_name: str
    metric_value: float
    date_recorded: datetime
    category: Optional[str] = None

    class Config:
        from_attributes = True

# Generic response schemas
class MessageResponse(BaseModel):
    message: str
    success: bool = True