from typing import Dict, Any
from app.models.complaint import Complaint
from app.models.user import User
from app.models.counterfeit_case import CounterfeitCase

class EntityMapper:
    @staticmethod
    def map_counterfeit_properties(case: CounterfeitCase) -> Dict[str, Any]:
        """
        Maps CounterfeitCase ORM fields to Cypher parameters.
        """
        return {
            "id": str(case.id),
            "image_path": case.image_path,
            "prediction": case.prediction,
            "confidence": float(case.confidence),
            "created_at": case.created_at.isoformat() if case.created_at else ""
        }

    @staticmethod
    def map_complaint_properties(complaint: Complaint) -> Dict[str, Any]:
        """
        Maps Complaint ORM fields to Cypher merge parameters.
        """
        return {
            "id": str(complaint.id),
            "case_number": complaint.case_number,
            "title": complaint.title,
            "complaint_type": complaint.complaint_type,
            "scam_category": complaint.scam_category,
            "status": complaint.status,
            "risk_score": float(complaint.risk_score),
            "incident_date": complaint.incident_date.isoformat() if complaint.incident_date else "",
            "created_at": complaint.created_at.isoformat() if complaint.created_at else ""
        }

    @staticmethod
    def map_citizen_properties(user: User) -> Dict[str, Any]:
        """
        Maps User ORM fields to Cypher Citizen merge parameters.
        """
        return {
            "id": str(user.id),
            "full_name": user.full_name or "Anonymous",
            "email": user.email,
            "phone": user.phone or "Unknown"
        }
