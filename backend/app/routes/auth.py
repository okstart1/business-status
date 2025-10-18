"""
Authentication routes for user registration, login, and token management.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.services.auth import AuthService
from app.schemas.auth import UserRegister, UserLogin, Token, RefreshToken
from app.schemas.user import UserResponse
from app.models.user import User

router = APIRouter()
security = HTTPBearer()

@router.post("/register", response_model=UserResponse)
async def register(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_db)
):
    """
    Register a new user.

    Creates a new user account with the provided email, username, and password.
    The password is securely hashed before storage.
    """
    return await AuthService.register_user(db, user_data)

@router.post("/login", response_model=Token)
async def login(
    login_data: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """
    Login with email and password.

    Authenticates user credentials and returns a JWT access token
    that can be used for subsequent API requests.
    """
    return await AuthService.login_user(db, login_data)

@router.post("/refresh", response_model=Token)
async def refresh_token(refresh_data: RefreshToken):
    """
    Refresh access token using refresh token.

    Provides a new access token when the current one expires,
    using a valid refresh token.
    """
    return await AuthService.refresh_access_token(refresh_data.refresh_token)

@router.get("/me", response_model=UserResponse)
async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
):
    """
    Get current authenticated user information.

    Returns the profile information of the currently authenticated user
    based on the provided JWT token.
    """
    token = credentials.credentials
    user = await AuthService.get_current_user(db, token)
    return UserResponse.model_validate(user)

# Dependency for protected routes
async def get_current_active_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Dependency to get current active user for protected routes.

    This dependency can be used in any route that requires authentication.
    It automatically validates the JWT token and returns the current user.
    """
    token = credentials.credentials
    user = await AuthService.get_current_user(db, token)

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )

    return user