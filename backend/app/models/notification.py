import uuid
from sqlalchemy import String, Boolean, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING, Optional
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.complaint import Complaint

class Notification(BaseModel):
    __tablename__ = "notifications"

    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    message: Mapped[str] = mapped_column(String(500), nullable=False)
    type: Mapped[str] = mapped_column(String(50), default="Info", nullable=False)  # Info, Warning, Alert, Update
    is_read: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    priority: Mapped[str] = mapped_column(String(50), default="Medium", nullable=False) # Low, Medium, High, Critical
    complaint_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("complaints.id"), nullable=True)

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="notifications")
    complaint: Mapped[Optional["Complaint"]] = relationship("Complaint")
