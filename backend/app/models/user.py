from sqlalchemy import String, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship, synonym
from typing import List, TYPE_CHECKING
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.complaint import Complaint
    from app.models.report import Report
    from app.models.notification import Notification
    from app.models.audit_log import AuditLog

class User(BaseModel):
    __tablename__ = "users"

    full_name: Mapped[str] = mapped_column(String(255), nullable=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    phone: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), default="Citizen", nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Synonyms for schema mapping
    name = synonym("full_name")
    hashed_password = synonym("password_hash")

    # Relationships
    complaints: Mapped[List["Complaint"]] = relationship(
        "Complaint", 
        back_populates="citizen",
        cascade="all, delete-orphan"
    )
    reports: Mapped[List["Report"]] = relationship(
        "Report", 
        back_populates="creator",
        cascade="all, delete-orphan"
    )
    notifications: Mapped[List["Notification"]] = relationship(
        "Notification", 
        back_populates="user",
        cascade="all, delete-orphan"
    )
    audit_logs: Mapped[List["AuditLog"]] = relationship(
        "AuditLog", 
        back_populates="user"
    )
