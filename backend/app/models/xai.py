import uuid
from sqlalchemy import String, ForeignKey, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.complaint import Complaint

class AIExplanation(BaseModel):
    __tablename__ = "ai_explanations"

    complaint_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("complaints.id"), nullable=False, unique=True, index=True)
    explanation_text: Mapped[str] = mapped_column(Text, nullable=False)
    keywords: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False) # Important keywords and weights
    risk_score_breakdown: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False) # Risk score components
    confidence_explanation: Mapped[str] = mapped_column(Text, nullable=False)
    alternative_classifications: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False) # Alternatives considered
    ai_limitations: Mapped[str] = mapped_column(Text, nullable=False)
    human_recommendation: Mapped[str] = mapped_column(Text, nullable=False)

    # Relationships
    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="ai_explanation")
