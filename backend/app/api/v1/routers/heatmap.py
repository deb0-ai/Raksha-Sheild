from fastapi import APIRouter, Depends
from app.dependencies.auth import get_current_user, RoleChecker
from app.models.user import User

router = APIRouter(prefix="/heatmap", tags=["Heatmap Geo Analytics"])
allowed_roles = ["Police", "Admin", "Cyber Crime Officer", "Bank Officer"]

@router.get("/clusters")
def get_geo_clusters(
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    """
    Get localized GPS coordinates corresponding to heavy fraud rates.
    """
    return {
        "clusters": [
            {"lat": 28.6139, "lng": 77.2090, "intensity": 0.8, "description": "Delhi NCR - UPI scam reports spike"},
            {"lat": 12.9716, "lng": 77.5946, "intensity": 0.6, "description": "Bengaluru - Phishing activity"},
            {"lat": 19.0760, "lng": 72.8777, "intensity": 0.9, "description": "Mumbai - OTP fraud alerts"}
        ]
    }
