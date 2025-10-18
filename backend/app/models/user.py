"""
User model for authentication and authorization.
"""
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, Boolean, UUID
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from typing import List
import uuid

from app.database import Base
from app.models.base import TimestampMixin

class User(Base, TimestampMixin):
    """User model for storing user authentication data."""

    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        PG_UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        nullable=False
    )
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )
    username: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        index=True,
        nullable=False
    )
    hashed_password: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )
    is_superuser: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    # Relationships
    metrics: Mapped[List["Metric"]] = relationship(
        "Metric",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin"
    )
    dashboard_configs: Mapped[List["DashboardConfig"]] = relationship(
        "DashboardConfig",
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin"
    )

    def __repr__(self) -> str:
        return f"<User(id={self.id}, username={self.username}, email={self.email})>"