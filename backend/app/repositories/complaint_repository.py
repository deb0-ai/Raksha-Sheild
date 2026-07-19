from typing import Optional, List
import uuid
import datetime
from sqlalchemy.orm import Session
from sqlalchemy import select, func, extract
from app.models.complaint import Complaint
from app.repositories.base_repository import BaseRepository
from app.schemas.complaint import ComplaintCreate

class ComplaintRepository(BaseRepository[Complaint]):
    def __init__(self, db: Session):
        super().__init__(Complaint, db)

    def get_by_case_number(self, case_number: str, include_deleted: bool = False) -> Optional[Complaint]:
        statement = select(Complaint).where(Complaint.case_number == case_number)
        if not include_deleted:
            statement = statement.where(Complaint.deleted_at == None)
        return self.db.execute(statement).scalar_one_or_none()

    def get_next_case_sequence(self) -> str:
        """
        Calculates the next case number for the current year (Format: RS-YYYY-000001).
        This count query is safe for development; in high-concurrency production 
        environments a redis lock or database sequence would be used.
        """
        current_year = datetime.datetime.utcnow().year
        # Count complaints registered in the current UTC year
        statement = select(func.count(Complaint.id)).where(
            extract('year', Complaint.created_at) == current_year
        )
        count = self.db.execute(statement).scalar() or 0
        next_num = count + 1
        return f"RS-{current_year}-{next_num:06d}"

    def create_complaint_record(
        self, 
        obj_in: ComplaintCreate, 
        citizen_id: uuid.UUID, 
        case_number: str,
        attachments: List[str]
    ) -> Complaint:
        """
        Generates and inserts a new complaint record with its generated case number and upload paths.
        """
        db_obj_data = obj_in.model_dump()
        db_obj_data["citizen_id"] = citizen_id
        db_obj_data["case_number"] = case_number
        db_obj_data["attachments"] = attachments
        db_obj_data["status"] = "Pending"
        db_obj_data["priority"] = "Medium"
        db_obj_data["risk_score"] = 0.0
        db_obj_data["ai_status"] = "Pending"
        return super().create(db_obj_data)

    def query_complaints(
        self,
        citizen_id: Optional[uuid.UUID] = None,
        search_query: Optional[str] = None,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        city: Optional[str] = None,
        state: Optional[str] = None,
        complaint_type: Optional[str] = None,
        min_risk_score: Optional[float] = None,
        max_risk_score: Optional[float] = None,
        start_date: Optional[datetime.datetime] = None,
        end_date: Optional[datetime.datetime] = None,
        sort_by: str = "newest",
        skip: int = 0,
        limit: int = 100
    ) -> List[Complaint]:
        """
        Queries complaints with support for citizen scope, searching, filtering, sorting, and pagination.
        """
        statement = select(Complaint).where(Complaint.deleted_at == None)
        
        # Security: restrict Citizen visibility to their own complaints
        if citizen_id:
            statement = statement.where(Complaint.citizen_id == citizen_id)
            
        # Filters
        if status:
            statement = statement.where(Complaint.status == status)
        if priority:
            statement = statement.where(Complaint.priority == priority)
        if city:
            statement = statement.where(Complaint.city.ilike(f"%{city}%"))
        if state:
            statement = statement.where(Complaint.state.ilike(f"%{state}%"))
        if complaint_type:
            statement = statement.where(Complaint.complaint_type == complaint_type)
        if min_risk_score is not None:
            statement = statement.where(Complaint.risk_score >= min_risk_score)
        if max_risk_score is not None:
            statement = statement.where(Complaint.risk_score <= max_risk_score)
        if start_date:
            statement = statement.where(Complaint.incident_date >= start_date)
        if end_date:
            statement = statement.where(Complaint.incident_date <= end_date)

        # Text search matching case number, suspect identifier fields or location
        if search_query:
            q = f"%{search_query}%"
            statement = statement.where(
                (Complaint.case_number.ilike(q)) |
                (Complaint.phone_number.ilike(q)) |
                (Complaint.upi_id.ilike(q)) |
                (Complaint.email.ilike(q)) |
                (Complaint.city.ilike(q)) |
                (Complaint.status.ilike(q)) |
                (Complaint.complaint_type.ilike(q))
            )
            
        # Sorting
        if sort_by == "oldest":
            statement = statement.order_by(Complaint.created_at.asc())
        elif sort_by == "highest_risk":
            statement = statement.order_by(Complaint.risk_score.desc())
        elif sort_by == "priority":
            statement = statement.order_by(Complaint.priority.desc())
        else: # newest
            statement = statement.order_by(Complaint.created_at.desc())
            
        statement = statement.offset(skip).limit(limit)
        return list(self.db.execute(statement).scalars().all())

    def count_complaints(
        self,
        citizen_id: Optional[uuid.UUID] = None,
        status: Optional[str] = None
    ) -> int:
        """
        Fetches counts of complaints for statistics calculations.
        """
        statement = select(func.count(Complaint.id)).where(Complaint.deleted_at == None)
        if citizen_id:
            statement = statement.where(Complaint.citizen_id == citizen_id)
        if status:
            statement = statement.where(Complaint.status == status)
        return self.db.execute(statement).scalar() or 0
