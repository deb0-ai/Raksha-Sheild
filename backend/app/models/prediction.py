from sqlalchemy import String, Float, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database.database import BaseModel

class Prediction(BaseModel):
    __tablename__ = "predictions"

    prediction_type: Mapped[str] = mapped_column(String(100), nullable=False, index=True) # e.g. overview, trends, hotspots, resources, threats
    forecast_value: Mapped[str] = mapped_column(Text, nullable=False) # JSON encoded prediction payload
    confidence: Mapped[float] = mapped_column(Float, default=1.0, nullable=False)
    model_version: Mapped[str] = mapped_column(String(50), default="1.0.0", nullable=False)
