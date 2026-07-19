import uuid
from sqlalchemy import Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import Optional, TYPE_CHECKING
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.complaint import Complaint

class Investigation(BaseModel):
    __tablename__ = "investigations"

    complaint_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("complaints.id"), nullable=False)
    gemini_summary: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    police_recommendation: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    citizen_advice: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    possible_laws: Mapped[Optional[str]] = mapped_column(Text, nullable=True) # Text description of legal violations
    next_steps: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="investigations")
