from datetime import datetime
import uuid
from pydantic import BaseModel, EmailStr, Field, model_validator
from typing import Optional
import re

class TokenPayload(BaseModel):
    sub: str  # maps to user email
    role: str
    exp: int
    type: str = "access"

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = Field(None, max_length=150)
    phone: Optional[str] = Field(None, max_length=50)
    role: str = Field("Citizen", description="Citizen, Police, or Admin")

class UserRegister(UserBase):
    password: str = Field(..., min_length=6, max_length=64)
    confirm_password: str = Field(..., min_length=6, max_length=64)

    @model_validator(mode="after")
    def verify_passwords_match(self) -> "UserRegister":
        if self.password != self.confirm_password:
            raise ValueError("Passwords do not match")
        return self

    @model_validator(mode="after")
    def validate_role(self) -> "UserRegister":
        # Standardize and validate roles
        allowed = ["Citizen", "Police", "Admin", "Cyber Crime Officer", "Bank Officer"]
        if self.role not in allowed:
            raise ValueError(f"Role must be one of {allowed}")
        return self

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdateProfile(BaseModel):
    full_name: Optional[str] = Field(None, max_length=150)
    phone: Optional[str] = Field(None, max_length=50)

class UserChangePassword(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=64)
    confirm_new_password: str = Field(..., min_length=6, max_length=64)

    @model_validator(mode="after")
    def verify_new_passwords_match(self) -> "UserChangePassword":
        if self.new_password != self.confirm_new_password:
            raise ValueError("New passwords do not match")
        return self

class UserResponse(UserBase):
    id: uuid.UUID
    phone: Optional[str] = None
    is_verified: bool
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int = 1800 # 30 minutes in seconds

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ForgotPasswordResponse(BaseModel):
    message: str
    otp_sent: bool
    expires_in_seconds: int = 600

class VerifyOTPRequest(BaseModel):
    email: EmailStr
    otp: str
    purpose: str  # "password_reset" | "email_verification"

class VerifyOTPResponse(BaseModel):
    message: str
    verified: bool
    reset_token: Optional[str] = None

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    reset_token: str
    new_password: str = Field(..., min_length=6, max_length=64)

class ResetPasswordResponse(BaseModel):
    message: str
    success: bool

class ResendOTPRequest(BaseModel):
    email: EmailStr
    purpose: str  # "password_reset" | "email_verification"

class ResendOTPResponse(BaseModel):
    message: str
    expires_in_seconds: int = 600

class LoginResponse(BaseModel):
    tokens: TokenResponse
    user: UserResponse

