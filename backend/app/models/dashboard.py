"""
Dashboard configuration model for storing user dashboard settings.
"""
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Text, Boolean, ForeignKey, UniqueConstraint, Index
from sqlalchemy.dialects.postgresql import UUID as PG_UUID, JSONB
from typing import Dict, Any, Optional
import uuid

from app.database import Base
from app.models.base import TimestampMixin

class DashboardConfig(Base, TimestampMixin):
    """Model for storing dashboard configuration data."""

    __tablename__ = "dashboard_configs"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )
    config_json: Mapped[Dict[str, Any]] = mapped_column(
        JSONB,
        nullable=False,
        default=dict
    )
    is_default: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False
    )

    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        back_populates="dashboard_configs",
        lazy="selectin"
    )

    # Constraints and indexes
    __table_args__ = (
        UniqueConstraint("user_id", "name", name="unique_user_dashboard_name"),
        Index("idx_dashboard_configs_user_id", "user_id"),
        Index("idx_dashboard_configs_default", "user_id", "is_default"),
    )

    def __repr__(self) -> str:
        return f"<DashboardConfig(id={self.id}, name={self.name}, user_id={self.user_id}, is_default={self.is_default})>"