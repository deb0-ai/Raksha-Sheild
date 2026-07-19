from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.investigation import InvestigationResponse
from app.services.investigation_service import InvestigationService
from app.dependencies.auth import get_current_user
from app.models.user import User
import uuid

router = APIRouter(prefix="/investigation", tags=["AI Cyber Crime Investigation Engine"])

@router.post(
    "/analyze/{complaint_id}", 
    response_model=InvestigationResponse,
    status_code=status.HTTP_200_OK,
    summary="Trigger Gemini AI Case Investigation",
    description="Invokes Google Gemini AI to analyze the complaint facts, suspect indicators, and scam keywords, generating a complete digital forensic report. [Police and Admin only]"
)
def analyze_case(
    complaint_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Police or Admins can trigger/run investigations; Citizens are protected from running LLM directly
    from app.dependencies.auth import RoleChecker
    RoleChecker(["Police", "Admin"])(current_user)
    
    investigation_service = InvestigationService(db)
    return investigation_service.investigate_complaint_case(complaint_id)

@router.get(
    "/{complaint_id}", 
    response_model=InvestigationResponse,
    summary="Retrieve Stored AI Investigation Report",
    description="Gets the recorded structured digital forensic investigation report from PostgreSQL database."
)
def get_investigation_report(
    complaint_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    investigation_service = InvestigationService(db)
    # Check permissions: citizens can only retrieve details for cases they own
    report = investigation_service.get_investigation_by_complaint(complaint_id)
    
    from app.repositories.complaint_repository import ComplaintRepository
    complaint_repo = ComplaintRepository(db)
    complaint = complaint_repo.get_by_id(complaint_id)
    
    if current_user.role == "Citizen" and complaint and complaint.citizen_id != current_user.id:
        from app.utils.exceptions import ForbiddenException
        raise ForbiddenException(detail="You do not have permission to view this digital forensic report")

    return report
