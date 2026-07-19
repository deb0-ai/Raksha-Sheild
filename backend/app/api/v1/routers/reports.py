from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.report import ReportResponse
from app.dependencies.auth import RoleChecker
from app.models.user import User
from typing import List

router = APIRouter(prefix="/reports", tags=["Analytical Reports"])

@router.get("", response_model=List[ReportResponse])
def list_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    """
    Get all compiled threat vectors report dossiers. [Police, Admin only]
    """
    return []

@router.post("/generate/{complaint_id}", response_model=ReportResponse)
def generate_report_dossier(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    """
    Compile a formal incident report file. [Police, Admin only]
    """
    return {
        "id": 1,
        "name": f"Incident_Dossier_{complaint_id}.txt",
        "type": "Cyber Threat",
        "file_path": f"/app/uploads/generated_reports/Incident_Dossier_{complaint_id}.txt",
        "generated_by": current_user.id,
        "created_at": "2026-07-16T21:00:00Z"
    }
