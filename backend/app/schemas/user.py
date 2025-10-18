"""
User-related Pydantic schemas.
"""
from pydantic import BaseModel, EmailStr, ConfigDict
from datetime import datetime
from uuid import UUID
from typing import Optional

class UserBase(BaseModel):
    """Base user schema with common fields."""
    email: EmailStr
    username: str

class UserCreate(UserBase):
    """Schema for user creation."""
    password: str

class UserUpdate(BaseModel):
    """Schema for user updates."""
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    is_active: Optional[bool] = None

class UserInDB(UserBase):
    """Schema for user data stored in database."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    is_active: bool
    is_superuser: bool
    created_at: datetime
    updated_at: datetime
    hashed_password: str

class UserResponse(UserBase):
    """Schema for user response (without password)."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime