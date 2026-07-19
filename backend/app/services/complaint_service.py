from typing import List, Optional
import uuid
import datetime
import logging
from sqlalchemy.orm import Session
from app.repositories.complaint_repository import ComplaintRepository
from app.schemas.complaint import ComplaintCreate, ComplaintUpdate, ComplaintStats
from app.models.complaint import Complaint
from app.models.user import User
from app.utils.exceptions import NotFoundException, ForbiddenException

logger = logging.getLogger("raksha_shield.services.complaint_service")

class ComplaintService:
    def __init__(self, db: Session):
        self.db = db
        self.complaint_repo = ComplaintRepository(db)

    def create_complaint(
        self, 
        citizen_id: uuid.UUID, 
        complaint_in: ComplaintCreate,
        attachments: List[str]
    ) -> Complaint:
        """
        Creates and stores a new complaint in the PostgreSQL database.
        Generates case number automatically (Format: RS-YYYY-XXXXXX).
        """
        case_number = self.complaint_repo.get_next_case_sequence()
        
        complaint = self.complaint_repo.create_complaint_record(
            obj_in=complaint_in,
            citizen_id=citizen_id,
            case_number=case_number,
            attachments=attachments
        )
        logger.info(f"Complaint Created: Case Number {case_number} by User {citizen_id}")
        return complaint

    def get_complaint(self, case_id: uuid.UUID, current_user: User) -> Complaint:
        """
        Retrieves a complaint by UUID. Enforces security boundaries:
        - Citizen: Can only retrieve own complaints.
        - Police/Admin: Access all.
        """
        complaint = self.complaint_repo.get_by_id(case_id)
        if not complaint:
            raise NotFoundException(detail="Complaint not found")

        # Security check: Citizens can only see their own complaints
        if current_user.role == "Citizen" and complaint.citizen_id != current_user.id:
            raise ForbiddenException(detail="You do not have permission to view this complaint case")

        return complaint

    def list_complaints(
        self,
        current_user: User,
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
        Lists complaints.
        - Citizens are limited to their own complaints.
        - Police and Admin see all complaints filtered by parameters.
        """
        citizen_id = current_user.id if current_user.role == "Citizen" else None
        
        return self.complaint_repo.query_complaints(
            citizen_id=citizen_id,
            search_query=search_query,
            status=status,
            priority=priority,
            city=city,
            state=state,
            complaint_type=complaint_type,
            min_risk_score=min_risk_score,
            max_risk_score=max_risk_score,
            start_date=start_date,
            end_date=end_date,
            sort_by=sort_by,
            skip=skip,
            limit=limit
        )

    def update_complaint(
        self, 
        case_id: uuid.UUID, 
        complaint_update: ComplaintUpdate, 
        current_user: User
    ) -> Complaint:
        """
        Updates complaint details, status, or priority.
        - Citizens: Cannot update details or status once submitted (raises Forbidden).
        - Police/Admin: Update any complaint.
        """
        complaint = self.complaint_repo.get_by_id(case_id)
        if not complaint:
            raise NotFoundException(detail="Complaint not found")

        # Security check: Citizens cannot update complaint records
        if current_user.role == "Citizen":
            raise ForbiddenException(detail="Citizens are not permitted to modify active complaints.")

        update_data = complaint_update.model_dump(exclude_unset=True)
        updated_complaint = self.complaint_repo.update(complaint, update_data)
        logger.info(f"Complaint Updated: Case Number {updated_complaint.case_number} by User {current_user.id}")
        return updated_complaint

    def delete_complaint(self, case_id: uuid.UUID, current_user: User) -> Complaint:
        """
        Deletes a complaint case.
        - Restricted: Admin only.
        - Performs soft delete.
        """
        if current_user.role != "Admin":
            raise ForbiddenException(detail="Only administrators can delete or archive complaints")

        complaint = self.complaint_repo.get_by_id(case_id)
        if not complaint:
            raise NotFoundException(detail="Complaint not found")

        # Performs soft delete
        deleted_complaint = self.complaint_repo.delete(complaint, soft_delete=True)
        logger.info(f"Complaint Deleted: Case ID {case_id} by Admin {current_user.id}")
        return deleted_complaint

    def get_statistics(self, current_user: User) -> ComplaintStats:
        """
        Retrieves global statistics of complaint statuses. Admin only.
        """
        if current_user.role != "Admin":
            raise ForbiddenException(detail="Access denied. Administrators only.")

        total = self.complaint_repo.count_complaints()
        pending = self.complaint_repo.count_complaints(status="Pending")
        ai_analysis = self.complaint_repo.count_complaints(status="AI Analysis")
        investigation = self.complaint_repo.count_complaints(status="Under Investigation")
        resolved = self.complaint_repo.count_complaints(status="Resolved")
        closed = self.complaint_repo.count_complaints(status="Closed")

        return ComplaintStats(
            total_count=total,
            pending_count=pending,
            ai_analysis_count=ai_analysis,
            under_investigation_count=investigation,
            resolved_count=resolved,
            closed_count=closed
        )
