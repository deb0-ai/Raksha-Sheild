import logging
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.prediction import Prediction
from typing import Optional, List

logger = logging.getLogger("raksha_shield.repositories.prediction_repository")

class PredictionRepository:
    def __init__(self, db: Session):
        self.db = db

    def save_prediction(
        self,
        prediction_type: str,
        forecast_value: str,
        confidence: float,
        model_version: str
    ) -> Optional[Prediction]:
        """
        Saves a prediction run outcome in PostgreSQL.
        """
        try:
            pred = Prediction(
                prediction_type=prediction_type,
                forecast_value=forecast_value,
                confidence=confidence,
                model_version=model_version
            )
            self.db.add(pred)
            self.db.commit()
            self.db.refresh(pred)
            return pred
        except Exception as e:
            self.db.rollback()
            logger.warning(
                f"PostgreSQL offline. Cannot save prediction type '{prediction_type}' to database. "
                f"Falling back to local logs. Error: {str(e)}"
            )
            return None

    def get_latest_prediction(self, prediction_type: str) -> Optional[Prediction]:
        """
        Queries the most recent forecast generated for a prediction type category.
        """
        try:
            stmt = (
                select(Prediction)
                .where(Prediction.prediction_type == prediction_type, Prediction.deleted_at == None)
                .order_by(Prediction.created_at.desc())
                .limit(1)
            )
            return self.db.execute(stmt).scalar_one_or_none()
        except Exception as e:
            logger.debug(f"PostgreSQL offline. Cannot get latest prediction for '{prediction_type}'. Error: {str(e)}")
            return None

    def get_prediction_history(self) -> List[Prediction]:
        """
        Lists all prediction log records.
        """
        try:
            stmt = select(Prediction).where(Prediction.deleted_at == None).order_by(Prediction.created_at.desc())
            return list(self.db.execute(stmt).scalars().all())
        except Exception as e:
            logger.debug(f"PostgreSQL offline. Cannot get prediction history. Error: {str(e)}")
            return []
