import uuid
from datetime import datetime
from sqlalchemy import String, Text, ForeignKey, Float, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import Optional, List, TYPE_CHECKING
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.scam_analysis import ScamAnalysis
    from app.models.investigation import Investigation
    from app.models.report import Report
    from app.models.counterfeit_case import CounterfeitCase
    from app.models.xai import AIExplanation

class Complaint(BaseModel):
    __tablename__ = "complaints"

    case_number: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    citizen_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    complaint_type: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    scam_category: Mapped[str] = mapped_column(String(100), nullable=False)
    city: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    state: Mapped[str] = mapped_column(String(100), nullable=False)
    latitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, nullable=True)

    # Suspect Details (Individual fields)
    phone_number: Mapped[Optional[str]] = mapped_column(String(50), index=True, nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(255), index=True, nullable=True)
    upi_id: Mapped[Optional[str]] = mapped_column(String(255), index=True, nullable=True)
    bank_account: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    # Transaction details
    transaction_amount: Mapped[Optional[float]] = mapped_column(Float, default=0.0, nullable=True)
    incident_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    attachments: Mapped[dict] = mapped_column(JSON, default=list, nullable=False) # JSON List of file paths

    # Lifecycle State
    status: Mapped[str] = mapped_column(String(50), default="Pending", index=True, nullable=False)
    priority: Mapped[str] = mapped_column(String(50), default="Medium", nullable=False)
    risk_score: Mapped[float] = mapped_column(Float, default=0.0, index=True, nullable=False)
    ai_status: Mapped[str] = mapped_column(String(50), default="Pending", nullable=False)

    # Relationships
    citizen: Mapped["User"] = relationship("User", back_populates="complaints")
    
    scam_analyses: Mapped[List["ScamAnalysis"]] = relationship(
        "ScamAnalysis", 
        back_populates="complaint",
        cascade="all, delete-orphan"
    )
    
    investigations: Mapped[List["Investigation"]] = relationship(
        "Investigation",
        back_populates="complaint",
        cascade="all, delete-orphan"
    )
    
    reports: Mapped[List["Report"]] = relationship(
        "Report",
        back_populates="complaint",
        cascade="all, delete-orphan"
    )
    
    counterfeit_cases: Mapped[List["CounterfeitCase"]] = relationship(
        "CounterfeitCase",
        back_populates="complaint",
        cascade="all, delete-orphan"
    )

    ai_explanation: Mapped[Optional["AIExplanation"]] = relationship(
        "AIExplanation",
        back_populates="complaint",
        uselist=False,
        cascade="all, delete-orphan"
    )
