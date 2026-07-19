from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import List, TYPE_CHECKING
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.fraud_relation import FraudRelation

class FraudEntity(BaseModel):
    __tablename__ = "fraud_entities"

    entity_type: Mapped[str] = mapped_column(String(50), index=True, nullable=False) # Phone, Website, UPI, Email
    entity_value: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)

    # Relationships
    relations_as_source: Mapped[List["FraudRelation"]] = relationship(
        "FraudRelation",
        foreign_keys="[FraudRelation.source_entity]",
        back_populates="source",
        cascade="all, delete-orphan"
    )
    relations_as_target: Mapped[List["FraudRelation"]] = relationship(
        "FraudRelation",
        foreign_keys="[FraudRelation.target_entity]",
        back_populates="target",
        cascade="all, delete-orphan"
    )
