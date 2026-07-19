from fastapi import APIRouter, Depends, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.complaint import ComplaintCreate, ComplaintResponse, ComplaintUpdate, ComplaintStats
from app.services.complaint_service import ComplaintService
from app.dependencies.auth import get_current_user, RoleChecker
from app.models.user import User
from app.utils.exceptions import APIException
import uuid
import os
import datetime
import logging
from typing import List, Optional

logger = logging.getLogger("raksha_shield.api.v1.routers.complaints")

router = APIRouter(prefix="/complaints", tags=["Complaint Cases Management"])

# Determine absolute path for uploads folder inside backend root
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Helper to save uploaded files to disk
def save_uploaded_file(file: UploadFile) -> str:
    """
    Saves an UploadFile to uploads directory and returns the absolute local path.
    Enforces maximum 25MB file size limit for system security.
    """
    allowed_extensions = {".jpg", ".jpeg", ".png", ".pdf", ".mp3", ".wav", ".mp4", ".avi", ".mov"}
    ext = os.path.splitext(file.filename)[1].lower() if file.filename else ""
    
    if ext not in allowed_extensions:
        raise APIException(
            status_code=400, 
            detail=f"Unsupported file type '{ext}'. Allowed: JPEG, PNG, PDF, MP3, WAV, MP4, AVI, MOV"
        )

    # Enforce maximum file size limit (25MB) to prevent disk depletion DoS attacks
    MAX_FILE_SIZE = 25 * 1024 * 1024  # 25 MB
    try:
        file.file.seek(0, os.SEEK_END)
        size = file.file.tell()
        file.file.seek(0)  # Reset pointer
        if size > MAX_FILE_SIZE:
            raise APIException(
                status_code=400,
                detail=f"Attachment file exceeds the maximum 25MB limit. Got {size / (1024 * 1024):.2f}MB."
            )
    except Exception as e:
        if isinstance(e, APIException):
            raise e
        logger.warning(f"File size validation check bypassed: {str(e)}")
        
    # Generate secure filename to avoid conflicts
    unique_filename = f"{uuid.uuid4()}{ext}"
    dest_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    try:
        with open(dest_path, "wb") as f:
            f.write(file.file.read())
    except Exception as e:
        raise APIException(
            status_code=500,
            detail="Failed to write uploaded attachment to system storage."
        )
        
    return f"/uploads/{unique_filename}"

@router.post(
    "", 
    response_model=ComplaintResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Submit a Cyber Complaint Incident",
    description="Registers a new cyber crime case in PostgreSQL. Supports uploading incident attachments (Images, PDF, Audio, Video)."
)
def submit_complaint(
    title: str = Form(...),
    description: str = Form(...),
    complaint_type: str = Form(...),
    scam_category: str = Form(...),
    city: str = Form(...),
    state: str = Form(...),
    incident_date: str = Form(...),
    phone_number: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    upi_id: Optional[str] = Form(None),
    bank_account: Optional[str] = Form(None),
    transaction_amount: Optional[float] = Form(0.0),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    files: Optional[List[UploadFile]] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        dt_incident = datetime.datetime.fromisoformat(incident_date)
    except Exception:
        raise APIException(status_code=400, detail="Invalid incident_date format. Must be ISO 8601 string (YYYY-MM-DDTHH:MM:SS)")

    # Validate using Pydantic schema
    complaint_in = ComplaintCreate(
        title=title,
        description=description,
        complaint_type=complaint_type,
        scam_category=scam_category,
        city=city,
        state=state,
        latitude=latitude,
        longitude=longitude,
        phone_number=phone_number,
        email=email,
        upi_id=upi_id,
        bank_account=bank_account,
        transaction_amount=transaction_amount,
        incident_date=dt_incident
    )

    # Save files if any are attached
    saved_paths = []
    if files:
        for f in files:
            if f.filename: # avoid empty stubs
                saved_paths.append(save_uploaded_file(f))

    complaint_service = ComplaintService(db)
    complaint = complaint_service.create_complaint(
        citizen_id=current_user.id,
        complaint_in=complaint_in,
        attachments=saved_paths
    )
    
    # Automatically run the local AI Analysis pipeline
    from app.services.scam_service import ScamService
    try:
        scam_service = ScamService(db)
        scam_service.analyze_and_store_complaint(complaint.id)
    except Exception as e:
        import logging
        logger = logging.getLogger("raksha_shield.api.complaints")
        logger.error(f"Error executing automatic AI Scam analysis pipeline: {str(e)}")

    # Automatically run Google Gemini AI investigation analysis
    from app.services.investigation_service import InvestigationService
    try:
        investigation_service = InvestigationService(db)
        investigation_service.investigate_complaint_case(complaint.id)
    except Exception as e:
        import logging
        logger = logging.getLogger("raksha_shield.api.complaints")
        logger.error(f"Error executing automatic Gemini AI Investigation pipeline: {str(e)}")

    # Automatically sync the newly created/analyzed case to Neo4j graph
    from app.graph.neo4j.graph_service import GraphService
    try:
        graph_service = GraphService(db)
        graph_service.sync_complaint_to_graph(complaint.id)
    except Exception as e:
        import logging
        logger = logging.getLogger("raksha_shield.api.complaints")
        logger.error(f"Error executing automatic Neo4j Graph sync pipeline: {str(e)}")

    # Refresh DB session to return newly calculated risk_score/status/priority
    db.refresh(complaint)
    return complaint

@router.get(
    "", 
    response_model=List[ComplaintResponse],
    summary="List and Filter Incident Complaints",
    description="Lists complaints with dynamic filtering and sorting. Citizens see only their own cases; Police/Admin see all cases."
)
def get_complaints(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    city: Optional[str] = None,
    state: Optional[str] = None,
    complaint_type: Optional[str] = None,
    min_risk_score: Optional[float] = None,
    max_risk_score: Optional[float] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    sort_by: str = "newest",  # newest, oldest, highest_risk, priority
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    dt_start = None
    dt_end = None
    try:
        if start_date:
            dt_start = datetime.datetime.fromisoformat(start_date)
        if end_date:
            dt_end = datetime.datetime.fromisoformat(end_date)
    except Exception:
        raise APIException(status_code=400, detail="Invalid date format. Must be ISO 8601 string.")

    complaint_service = ComplaintService(db)
    return complaint_service.list_complaints(
        current_user=current_user,
        status=status,
        priority=priority,
        city=city,
        state=state,
        complaint_type=complaint_type,
        min_risk_score=min_risk_score,
        max_risk_score=max_risk_score,
        start_date=dt_start,
        end_date=dt_end,
        sort_by=sort_by,
        skip=skip,
        limit=limit
    )

@router.get(
    "/search", 
    response_model=List[ComplaintResponse],
    summary="Search Incident Cases",
    description="Fuzzy searches complaint attributes like case number, suspect identifiers (UPI, Phone, Email), or city. [Police and Admin only]"
)
def search_complaints(
    q: str,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    complaint_service = ComplaintService(db)
    return complaint_service.list_complaints(
        current_user=current_user,
        search_query=q,
        skip=skip,
        limit=limit
    )

@router.get(
    "/stats",
    response_model=ComplaintStats,
    summary="Get Database Incident Statistics",
    description="Retrieves aggregate statuses metrics of all recorded cyber incidents. [Admin only]"
)
def get_global_statistics(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Admin"]))
):
    complaint_service = ComplaintService(db)
    return complaint_service.get_statistics(current_user)

@router.get(
    "/{case_id}", 
    response_model=ComplaintResponse,
    summary="Retrieve Detailed Complaint Details",
    description="Gets full details of a specific complaint by Case UUID. Access restricted to Case Owner, Police, or Admins."
)
def get_complaint_details(
    case_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    complaint_service = ComplaintService(db)
    return complaint_service.get_complaint(case_id, current_user)

@router.put(
    "/{case_id}", 
    response_model=ComplaintResponse,
    summary="Update Complaint Lifecycle Status or Priority",
    description="Permits status transitions (AI Analysis, Resolved, Under Investigation) or priority configuration. [Police and Admin only]"
)
def update_complaint_details(
    case_id: uuid.UUID,
    payload: ComplaintUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    complaint_service = ComplaintService(db)
    return complaint_service.update_complaint(case_id, payload, current_user)

@router.delete(
    "/{case_id}", 
    response_model=ComplaintResponse,
    summary="Soft-Delete/Archive Complaint case",
    description="Performs soft-delete removal of a case marking it as archived. [Admin only]"
)
def delete_complaint_record(
    case_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Admin"]))
):
    complaint_service = ComplaintService(db)
    return complaint_service.delete_complaint(case_id, current_user)
