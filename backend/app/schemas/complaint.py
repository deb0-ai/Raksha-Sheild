from datetime import datetime
import uuid
from pydantic import BaseModel, Field, EmailStr, field_validator
from typing import Optional, List
from app.utils.validators import is_valid_phone, is_valid_upi

class ComplaintBase(BaseModel):
    title: str = Field(..., min_length=5, max_length=255)
    description: str = Field(..., min_length=20)
    complaint_type: str = Field(..., description="e.g. Identity Theft, Phishing, UPI Scam")
    scam_category: str = Field(..., description="e.g. UPI, Phone, Website")
    city: str = Field(..., max_length=100)
    state: str = Field(..., max_length=100)
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    # Suspect Info
    phone_number: Optional[str] = None
    email: Optional[str] = None
    upi_id: Optional[str] = None
    bank_account: Optional[str] = None
    transaction_amount: Optional[float] = 0.0
    incident_date: datetime

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, v: Optional[str]) -> Optional[str]:
        if v and not is_valid_phone(v):
            raise ValueError("Invalid phone number format. Must match standard digits or international format.")
        return v

    @field_validator("upi_id")
    @classmethod
    def validate_upi(cls, v: Optional[str]) -> Optional[str]:
        if v and not is_valid_upi(v):
            raise ValueError("Invalid UPI identifier format (should match example@handle).")
        return v

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: Optional[str]) -> Optional[str]:
        if v:
            # Basic validation
            if "@" not in v or "." not in v:
                raise ValueError("Invalid email format.")
        return v

class ComplaintCreate(ComplaintBase):
    pass

class ComplaintUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    complaint_type: Optional[str] = None
    scam_category: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    phone_number: Optional[str] = None
    email: Optional[str] = None
    upi_id: Optional[str] = None
    bank_account: Optional[str] = None
    transaction_amount: Optional[float] = None
    incident_date: Optional[datetime] = None
    status: Optional[str] = None  # Pending, AI Analysis, Under Investigation, Resolved, Closed
    priority: Optional[str] = None  # Low, Medium, High, Critical
    risk_score: Optional[float] = None

class ComplaintResponse(ComplaintBase):
    id: uuid.UUID
    case_number: str
    citizen_id: uuid.UUID
    status: str
    priority: str
    risk_score: float
    ai_status: str
    attachments: List[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ComplaintStats(BaseModel):
    total_count: int
    pending_count: int
    ai_analysis_count: int
    under_investigation_count: int
    resolved_count: int
    closed_count: int
