from typing import Optional, List
import uuid
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models.scam_analysis import ScamAnalysis
from app.repositories.base_repository import BaseRepository

class ScamRepository(BaseRepository[ScamAnalysis]):
    def __init__(self, db: Session):
        super().__init__(ScamAnalysis, db)

    def get_by_complaint_id(self, complaint_id: uuid.UUID, include_deleted: bool = False) -> Optional[ScamAnalysis]:
        """
        Retrieves the scam analysis record associated with a specific complaint.
        """
        statement = select(ScamAnalysis).where(ScamAnalysis.complaint_id == complaint_id)
        if not include_deleted:
            statement = statement.where(ScamAnalysis.deleted_at == None)
        return self.db.execute(statement).scalar_one_or_none()

    def create_analysis_record(
        self,
        complaint_id: uuid.UUID,
        scam_type: str,
        confidence: float,
        risk_score: float,
        keywords: dict,
        entities: dict,
        recommendation: str
    ) -> ScamAnalysis:
        """
        Saves a newly generated scam analysis report linked to a complaint case.
        """
        db_obj_data = {
            "complaint_id": complaint_id,
            "scam_type": scam_type,
            "confidence": confidence,
            "risk_score": risk_score,
            "keywords": keywords,
            "entities": entities,
            "recommendation": recommendation
        }
        return super().create(db_obj_data)
