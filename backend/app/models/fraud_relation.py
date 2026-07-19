import uuid
from sqlalchemy import String, Float, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.fraud_entity import FraudEntity

class FraudRelation(BaseModel):
    __tablename__ = "fraud_relations"

    source_entity: Mapped[uuid.UUID] = mapped_column(ForeignKey("fraud_entities.id"), nullable=False)
    target_entity: Mapped[uuid.UUID] = mapped_column(ForeignKey("fraud_entities.id"), nullable=False)
    relation_type: Mapped[str] = mapped_column(String(100), nullable=False) # e.g. LINKED_TO, IS_COMMUNICATING_WITH
    weight: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)

    # Relationships
    source: Mapped["FraudEntity"] = relationship("FraudEntity", foreign_keys=[source_entity], back_populates="relations_as_source")
    target: Mapped["FraudEntity"] = relationship("FraudEntity", foreign_keys=[target_entity], back_populates="relations_as_target")
