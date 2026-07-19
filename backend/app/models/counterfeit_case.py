import uuid
from sqlalchemy import String, Float, ForeignKey, JSON, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING, Optional
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.complaint import Complaint
    from app.models.user import User

class CounterfeitCase(BaseModel):
    __tablename__ = "counterfeit_cases"

    complaint_id: Mapped[Optional[uuid.UUID]] = mapped_column(ForeignKey("complaints.id"), nullable=True)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id"), nullable=False)
    image_path: Mapped[str] = mapped_column(String(500), nullable=False)
    prediction: Mapped[str] = mapped_column(String(100), nullable=False)  # Genuine, Counterfeit
    confidence: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    detected_features: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    missing_features: Mapped[Optional[list]] = mapped_column(JSON, nullable=True)
    ai_observation: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    recommendation: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    complaint: Mapped[Optional["Complaint"]] = relationship("Complaint", back_populates="counterfeit_cases")
    user: Mapped["User"] = relationship("User")


