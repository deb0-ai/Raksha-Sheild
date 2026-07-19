import os
import uuid
import logging
from typing import List, Optional
from fastapi import UploadFile
from sqlalchemy.orm import Session
from app.repositories.counterfeit_repository import CounterfeitRepository
from app.repositories.complaint_repository import ComplaintRepository
from app.repositories.user_repository import UserRepository
from app.ai.vision.currency_detector import currency_detector
from app.graph.neo4j.graph_service import GraphService
from app.models.counterfeit_case import CounterfeitCase
from app.models.user import User
from app.utils.exceptions import APIException, NotFoundException, ForbiddenException

logger = logging.getLogger("raksha_shield.services.counterfeit_service")

# Setup uploads directory for currency scans
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads", "currency")
os.makedirs(UPLOAD_DIR, exist_ok=True)

class CounterfeitService:
    def __init__(self, db: Session):
        self.db = db
        self.counterfeit_repo = CounterfeitRepository(db)
        self.complaint_repo = ComplaintRepository(db)
        self.user_repo = UserRepository(db)
        self.graph_service = GraphService(db)

    def scan_currency(
        self,
        file: UploadFile,
        current_user: User,
        complaint_id: Optional[uuid.UUID] = None
    ) -> CounterfeitCase:
        """
        Validates the upload, runs the computer vision counterfeit detection engine,
        commits the record to PostgreSQL, and links it in the Neo4j graph if classified as counterfeit.
        """
        # 1. Security & File validation
        allowed_extensions = {".jpg", ".jpeg", ".png"}
        ext = os.path.splitext(file.filename)[1].lower() if file.filename else ""
        if ext not in allowed_extensions:
            raise APIException(
                status_code=400,
                detail=f"Unsupported file format '{ext}'. Allowed formats: JPG, JPEG, PNG."
            )

        # Max file size limit: 15MB
        MAX_FILE_SIZE = 15 * 1024 * 1024  # 15 MB
        try:
            # Read first chunk to verify size, or seek
            file.file.seek(0, os.SEEK_END)
            size = file.file.tell()
            file.file.seek(0)  # Reset pointer
            if size > MAX_FILE_SIZE:
                raise APIException(
                    status_code=400,
                    detail=f"Uploaded file exceeds the maximum 15MB limit. Got {size / (1024 * 1024):.2f}MB."
                )
        except Exception as e:
            if isinstance(e, APIException):
                raise e
            logger.warning(f"File size check skipped or failed: {str(e)}")

        # 2. Check complaint ID if supplied
        complaint = None
        if complaint_id:
            complaint = self.complaint_repo.get_by_id(complaint_id)
            if not complaint:
                raise NotFoundException(detail=f"Complaint with ID {complaint_id} not found.")
            
            # Authorization check: Citizen can only scan for their own complaints
            if current_user.role == "Citizen" and complaint.citizen_id != current_user.id:
                raise ForbiddenException(detail="You do not have permission to attach scans to this complaint case.")

        # 3. Save uploaded file to uploads/currency/ with unique filename
        filename = f"{uuid.uuid4()}{ext}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        
        try:
            with open(filepath, "wb") as buffer:
                buffer.write(file.file.read())
        except Exception as e:
            logger.error(f"Failed to write uploaded image: {str(e)}")
            raise APIException(status_code=500, detail="Failed to write uploaded file to storage.")

        web_path = f"/uploads/currency/{filename}"

        # 4. Invoke OpenCV pipeline and aggregate checks
        logger.info(f"Running CV counterfeit engine on saved image: {filepath}")
        analysis = currency_detector.verify_currency(filepath)

        # 5. Save scan in PostgreSQL
        scan_record = self.counterfeit_repo.create_scan_record(
            user_id=current_user.id,
            image_path=web_path,
            prediction=analysis["prediction"],
            confidence=analysis["confidence"],
            detected_features=analysis["detected_features"],
            missing_features=analysis["missing_features"],
            ai_observation=analysis["ai_observation"],
            recommendation=analysis["recommendation"],
            complaint_id=complaint_id
        )

        # 6. Graph Integration: If classified as Counterfeit, sync to Neo4j
        if analysis["prediction"] == "Counterfeit":
            try:
                # Sync logic: Create Counterfeit Node -> Link Complaint -> Link Location -> Link User
                logger.info(f"Counterfeit note detected. Syncing scan {scan_record.id} to Neo4j graph.")
                self.graph_service.sync_counterfeit_to_graph(scan_record.id)
            except Exception as e:
                logger.error(f"Failed to sync counterfeit scan to graph: {str(e)}")

        return scan_record

    def get_scan(self, scan_id: uuid.UUID, current_user: User) -> CounterfeitCase:
        """
        Retrieves a single scan record.
        Enforces access control rules:
        - Citizens can only view their own scans.
        - Officer/Admin can view all.
        """
        scan = self.counterfeit_repo.get_by_id(scan_id)
        if not scan:
            raise NotFoundException(detail="Currency scan record not found.")

        if current_user.role == "Citizen" and scan.user_id != current_user.id:
            raise ForbiddenException(detail="You do not have permission to view this scan record.")

        return scan

    def list_scans(
        self,
        current_user: User,
        skip: int = 0,
        limit: int = 100
    ) -> List[CounterfeitCase]:
        """
        Retrieves paginated currency scans list matching user permissions.
        """
        return self.counterfeit_repo.query_scan_history(
            user_id=current_user.id,
            role=current_user.role,
            skip=skip,
            limit=limit
        )
