from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.scam import ScamAnalyzeRequest, ScamAnalyzeResponse, ScamAnalysisDBResponse
from app.services.scam_service import ScamService
from app.dependencies.auth import get_current_user
from app.models.user import User
import uuid

router = APIRouter(prefix="/scam", tags=["AI Scam Detection Engine"])

@router.post(
    "/analyze", 
    response_model=ScamAnalyzeResponse, 
    summary="Real-time Scam Incident Analysis",
    description="Processes raw texts (SMS, email body, WhatsApp chat transcript) through the local NLP pipeline, extracting threat indicators, entity data, and computing real-time risk scores."
)
def analyze_text(
    payload: ScamAnalyzeRequest, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    scam_service = ScamService(db)
    return scam_service.analyze_scam_text(payload.text)

@router.get(
    "/{complaint_id}", 
    response_model=ScamAnalysisDBResponse,
    summary="Retrieve AI Case Report Details",
    description="Retrieves the detailed AI analysis report saved in PostgreSQL associated with a specific complaint case ID."
)
def get_complaint_ai_report(
    complaint_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Retrieve report
    scam_service = ScamService(db)
    return scam_service.get_analysis_by_complaint(complaint_id)
