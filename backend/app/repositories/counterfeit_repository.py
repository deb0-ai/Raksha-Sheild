import uuid
from typing import List, Optional
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.repositories.base_repository import BaseRepository
from app.models.counterfeit_case import CounterfeitCase

class CounterfeitRepository(BaseRepository[CounterfeitCase]):
    def __init__(self, db: Session):
        super().__init__(CounterfeitCase, db)

    def create_scan_record(
        self,
        user_id: uuid.UUID,
        image_path: str,
        prediction: str,
        confidence: float,
        detected_features: dict,
        missing_features: list,
        ai_observation: str,
        recommendation: str,
        complaint_id: Optional[uuid.UUID] = None
    ) -> CounterfeitCase:
        """
        Saves a new counterfeit currency scan record to PostgreSQL.
        """
        scan_data = {
            "user_id": user_id,
            "complaint_id": complaint_id,
            "image_path": image_path,
            "prediction": prediction,
            "confidence": confidence,
            "detected_features": detected_features,
            "missing_features": missing_features,
            "ai_observation": ai_observation,
            "recommendation": recommendation
        }
        return self.create(scan_data)

    def query_scan_history(
        self,
        user_id: uuid.UUID,
        role: str,
        skip: int = 0,
        limit: int = 100
    ) -> List[CounterfeitCase]:
        """
        Queries scan records with role-based filtering:
        - Citizens: Can only see their own verification scan history.
        - Officers & Admins: Can view all scan histories.
        """
        statement = select(self.model).where(self.model.deleted_at == None)
        
        if role == "Citizen":
            statement = statement.where(self.model.user_id == user_id)
            
        statement = statement.order_by(self.model.created_at.desc()).offset(skip).limit(limit)
        return list(self.db.execute(statement).scalars().all())
