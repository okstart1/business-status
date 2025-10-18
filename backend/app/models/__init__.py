"""
Models package initialization.
Exports all database models for easy importing.
"""
from app.models.base import TimestampMixin
from app.models.user import User
from app.models.metric import Metric
from app.models.dashboard import DashboardConfig

__all__ = [
    "TimestampMixin",
    "User",
    "Metric",
    "DashboardConfig",
]