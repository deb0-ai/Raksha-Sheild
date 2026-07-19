from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.xai import XAIExplanationResponse
from app.xai.explanation_engine import ExplanationEngine
from app.dependencies.auth import RoleChecker
from app.models.user import User
import uuid

router = APIRouter(prefix="/xai", tags=["Explainable AI (XAI) Module"])

# Only officers and admins can audit explanation diagnostics reports
officers_admins_gate = RoleChecker(["Police", "Admin"])

@router.get(
    "/{complaint_id}",
    response_model=XAIExplanationResponse,
    status_code=status.HTTP_200_OK,
    summary="Fetch Explainable AI Decision Diagnostics Report",
    description="Returns TF-IDF features, alternative categorizations, and human review steps. Restricted to Police and Admins."
)
def get_complaint_explanation(
    complaint_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(officers_admins_gate)
):
    return ExplanationEngine.get_or_generate_explanation(complaint_id, db)
