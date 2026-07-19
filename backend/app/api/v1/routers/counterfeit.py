from fastapi import APIRouter, Depends, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.counterfeit import CounterfeitScanResponse
from app.services.counterfeit_service import CounterfeitService
from app.dependencies.auth import get_current_user
from app.models.user import User
import uuid
from typing import List, Optional

router = APIRouter(prefix="/counterfeit", tags=["Counterfeit Currency Detection"])

@router.post(
    "/scan",
    response_model=CounterfeitScanResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Scan Currency Note for Counterfeits",
    description=(
        "Upload a high-resolution image of an Indian currency banknote (JPG, JPEG, PNG). "
        "The CV engine will run edge, texture, and color space analysis to verify security "
        "markings (Watermark, Metallic Thread, OVI shifting, etc.) and save the scan."
    )
)
def scan_currency(
    file: UploadFile = File(..., description="Image file of the banknote (max 15MB)"),
    complaint_id: Optional[uuid.UUID] = Form(None, description="Optional complaint UUID to link this scan to"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = CounterfeitService(db)
    return service.scan_currency(file=file, current_user=current_user, complaint_id=complaint_id)


@router.get(
    "/history",
    response_model=List[CounterfeitScanResponse],
    summary="Retrieve Currency Scan History",
    description=(
        "Returns a list of past scans. Access boundaries are enforced:\n"
        "- Citizen users: Retrieve only scans they executed.\n"
        "- Officer & Admin users: Retrieve all scans executed platform-wide."
    )
)
def get_scan_history(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = CounterfeitService(db)
    return service.list_scans(current_user=current_user, skip=skip, limit=limit)


@router.get(
    "/{scan_id}",
    response_model=CounterfeitScanResponse,
    summary="Retrieve Specific Currency Scan Details",
    description="Fetch full details of a specific counterfeit verification scan by UUID."
)
def get_scan_detail(
    scan_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = CounterfeitService(db)
    return service.get_scan(scan_id=scan_id, current_user=current_user)
