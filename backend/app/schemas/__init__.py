"""
Schemas package initialization.
Exports all Pydantic schemas for easy importing.
"""
from app.schemas.auth import UserRegister, UserLogin, Token, TokenData, RefreshToken
from app.schemas.user import UserBase, UserCreate, UserUpdate, UserInDB, UserResponse
from app.schemas.metric import (
    MetricType, MetricCreate, MetricUpdate, MetricResponse,
    MetricSummary, MetricTrend, MetricListParams
)
from app.schemas.dashboard import DashboardConfigCreate, DashboardConfigUpdate, DashboardConfigResponse, DashboardStats

__all__ = [
    # Auth schemas
    "UserRegister",
    "UserLogin",
    "Token",
    "TokenData",
    "RefreshToken",
    # User schemas
    "UserBase",
    "UserCreate",
    "UserUpdate",
    "UserInDB",
    "UserResponse",
    # Metric schemas
    "MetricType",
    "MetricCreate",
    "MetricUpdate",
    "MetricResponse",
    "MetricSummary",
    "MetricTrend",
    "MetricListParams",
    # Dashboard schemas
    "DashboardConfigCreate",
    "DashboardConfigUpdate",
    "DashboardConfigResponse",
    "DashboardStats",
]