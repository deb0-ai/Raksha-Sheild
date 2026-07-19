from typing import Optional
import uuid
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models.investigation import Investigation
from app.repositories.base_repository import BaseRepository
from app.schemas.investigation import InvestigationCreate

class InvestigationRepository(BaseRepository[Investigation]):
    def __init__(self, db: Session):
        super().__init__(Investigation, db)

    def get_by_complaint_id(self, complaint_id: uuid.UUID, include_deleted: bool = False) -> Optional[Investigation]:
        """
        Retrieves the AI investigation report linked to a specific complaint case.
        """
        statement = select(Investigation).where(Investigation.complaint_id == complaint_id)
        if not include_deleted:
            statement = statement.where(Investigation.deleted_at == None)
        return self.db.execute(statement).scalar_one_or_none()

    def create_investigation_record(
        self,
        complaint_id: uuid.UUID,
        gemini_summary: str,
        police_recommendation: str,
        citizen_advice: str,
        possible_laws: str,
        next_steps: str
    ) -> Investigation:
        """
        Stores the structured output report in the investigations PostgreSQL table.
        """
        db_obj_data = {
            "complaint_id": complaint_id,
            "gemini_summary": gemini_summary,
            "police_recommendation": police_recommendation,
            "citizen_advice": citizen_advice,
            "possible_laws": possible_laws,
            "next_steps": next_steps
        }
        return super().create(db_obj_data)
