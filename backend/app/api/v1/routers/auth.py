from fastapi import APIRouter, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.auth import (
    UserRegister, 
    UserLogin, 
    UserResponse, 
    TokenResponse, 
    LoginResponse, 
    UserUpdateProfile, 
    UserChangePassword
)
from app.services.auth_service import AuthService
from app.dependencies.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Authentication & User Management"])
security_scheme = HTTPBearer()

@router.post(
    "/register", 
    response_model=UserResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Register a New User",
    description="Registers a citizen, police officer, or administrator. Performs unique email/phone validation and password strength checks."
)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    auth_service = AuthService(db)
    return auth_service.register_user(user_in)

@router.post(
    "/login", 
    response_model=LoginResponse,
    summary="User Login",
    description="Authenticates users using email and password. Returns active access token, refresh token, and user profile details."
)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    auth_service = AuthService(db)
    tokens = auth_service.authenticate_user(login_in)
    user = auth_service.user_repo.get_by_email(login_in.email)
    return LoginResponse(tokens=tokens, user=user)

@router.post(
    "/refresh", 
    response_model=TokenResponse,
    summary="Refresh Session Tokens",
    description="Accepts a valid refresh token and returns a new access and refresh token pair."
)
def refresh(refresh_token: str, db: Session = Depends(get_db)):
    auth_service = AuthService(db)
    return auth_service.refresh_user_token(refresh_token)

@router.post(
    "/logout",
    summary="Logout User session",
    description="Invalidates the currently active JWT access token by adding it to the system-wide blacklist."
)
def logout(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    auth_service = AuthService(db)
    auth_service.logout_user(credentials.credentials)
    return {"success": True, "detail": "Token invalidated and logged out successfully"}

@router.get(
    "/me", 
    response_model=UserResponse,
    summary="Get Current User Profile",
    description="Retrieves the profile details of the currently authenticated session user."
)
@router.get(
    "/profile", 
    response_model=UserResponse,
    summary="Get Current User Profile (Alias)",
    description="Alias for /me to satisfy frontend requirements."
)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put(
    "/profile", 
    response_model=UserResponse,
    summary="Update User Profile details",
    description="Allows logged-in users to update profile parameters like full name or phone number."
)
def update_profile(
    profile_in: UserUpdateProfile,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    auth_service = AuthService(db)
    return auth_service.update_profile(current_user, profile_in)

@router.put(
    "/change-password",
    summary="Change Password",
    description="Allows authenticated users to change their password by validating their current password."
)
def change_password(
    password_in: UserChangePassword,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    auth_service = AuthService(db)
    auth_service.change_password(current_user, password_in)
    return {"success": True, "detail": "Password changed successfully"}
