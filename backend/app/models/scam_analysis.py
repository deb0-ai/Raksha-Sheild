import uuid
from sqlalchemy import String, Float, Text, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.complaint import Complaint

class ScamAnalysis(BaseModel):
    __tablename__ = "scam_analyses"

    complaint_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("complaints.id"), nullable=False)
    scam_type: Mapped[str] = mapped_column(String(100), nullable=False)
    confidence: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    risk_score: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    keywords: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False) # JSON structure containing keyword flags
    entities: Mapped[dict] = mapped_column(JSON, default=dict, nullable=False) # JSON structure containing entities
    recommendation: Mapped[str] = mapped_column(Text, nullable=True)

    # Relationships
    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="scam_analyses")
