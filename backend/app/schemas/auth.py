"""
Authentication-related Pydantic schemas.
"""
from pydantic import BaseModel, EmailStr
from typing import Optional

class UserRegister(BaseModel):
    """Schema for user registration."""
    email: EmailStr
    username: str
    password: str

class UserLogin(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str

class Token(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class TokenData(BaseModel):
    """Schema for token data extraction."""
    user_id: Optional[str] = None
    username: Optional[str] = None

class RefreshToken(BaseModel):
    """Schema for refresh token request."""
    refresh_token: str