"""
Metric model for storing application metrics and analytics data.
"""
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, DECIMAL, DateTime, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID as PG_UUID, JSONB
from sqlalchemy.sql import func
from datetime import datetime
from typing import Dict, Any
import uuid

from app.database import Base

class Metric(Base):
    """Model for storing metrics data with support for different metric types."""

    __tablename__ = "metrics"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False
    )
    metric_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True
    )
    metric_value: Mapped[float] = mapped_column(
        DECIMAL(15, 4),
        nullable=False
    )
    metric_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True
    )
    meta_data: Mapped[Dict[str, Any]] = mapped_column(
        JSONB,
        nullable=False,
        default=dict
    )
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        index=True,
        default=func.now
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        back_populates="metrics",
        lazy="selectin"
    )

    # Composite indexes for performance
    __table_args__ = (
        Index("idx_metrics_user_time_range", "user_id", "timestamp"),
        Index("idx_metrics_name_user", "metric_name", "user_id"),
        Index("idx_metrics_analytics", "user_id", "metric_name", "timestamp"),
    )

    def __repr__(self) -> str:
        return f"<Metric(id={self.id}, name={self.metric_name}, value={self.metric_value}, type={self.metric_type})>"