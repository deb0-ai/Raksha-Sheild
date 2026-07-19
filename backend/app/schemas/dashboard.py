from pydantic import BaseModel, Field
from typing import Dict, List, Any, Optional
from datetime import datetime

class DashboardOverviewResponse(BaseModel):
    total_complaints: int = Field(..., description="Cumulative cyber crime cases registered")
    open_cases: int = Field(..., description="Active complaints currently unresolved")
    closed_cases: int = Field(..., description="Complaints marked Resolved or Dismissed")
    pending_investigations: int = Field(..., description="Complaints pending officer investigations")
    high_risk_cases: int = Field(..., description="Complaints with risk score between 61 and 85")
    critical_cases: int = Field(..., description="Complaints with risk score above 85")
    resolved_today: int = Field(..., description="Complaints resolved within the current calendar day")
    new_complaints_today: int = Field(..., description="Complaints filed within the current calendar day")

    class Config:
        json_schema_extra = {
            "example": {
                "total_complaints": 142,
                "open_cases": 88,
                "closed_cases": 54,
                "pending_investigations": 23,
                "high_risk_cases": 35,
                "critical_cases": 12,
                "resolved_today": 4,
                "new_complaints_today": 7
            }
        }

class ScamAnalyticsResponse(BaseModel):
    top_scam_categories: Dict[str, int] = Field(..., description="Map of scam category name to complaint counts")
    category_percentage: Dict[str, float] = Field(..., description="Map of category name to percentage ratio")
    weekly_trends: Dict[str, int] = Field(..., description="Complaint volume grouped by ISO week sequence")
    monthly_trends: Dict[str, int] = Field(..., description="Complaint volume grouped by calendar month name")
    yearly_trends: Dict[str, int] = Field(..., description="Complaint volume grouped by calendar year")

    class Config:
        json_schema_extra = {
            "example": {
                "top_scam_categories": {
                    "UPI Fraud": 52,
                    "Digital Arrest": 28,
                    "Phishing": 22,
                    "KYC Scam": 15,
                    "Other": 25
                },
                "category_percentage": {
                    "UPI Fraud": 36.6,
                    "Digital Arrest": 19.7,
                    "Phishing": 15.5,
                    "KYC Scam": 10.6,
                    "Other": 17.6
                },
                "weekly_trends": {"Week 25": 14, "Week 26": 21, "Week 27": 19, "Week 28": 26},
                "monthly_trends": {"May": 38, "June": 49, "July": 55},
                "yearly_trends": {"2026": 142}
            }
        }

class RiskAnalyticsResponse(BaseModel):
    low_risk: int = Field(..., description="Cases with risk score under 31")
    medium_risk: int = Field(..., description="Cases with risk score between 31 and 60")
    high_risk: int = Field(..., description="Cases with risk score between 61 and 85")
    critical_risk: int = Field(..., description="Cases with risk score 86 or higher")
    average_risk_score: float = Field(..., description="Mean average risk score across all registered complaints")

    class Config:
        json_schema_extra = {
            "example": {
                "low_risk": 42,
                "medium_risk": 53,
                "high_risk": 35,
                "critical_risk": 12,
                "average_risk_score": 54.8
            }
        }

class LocationAnalyticsResponse(BaseModel):
    top_states: Dict[str, int] = Field(..., description="Complaint counts grouped by state")
    top_cities: Dict[str, int] = Field(..., description="Complaint counts grouped by city")
    complaint_density: List[Dict[str, Any]] = Field(..., description="Geographical heat mapping density counts")
    hotspot_ranking: List[Dict[str, Any]] = Field(..., description="Top ranked cities sorted by vulnerability metrics")

    class Config:
        json_schema_extra = {
            "example": {
                "top_states": {"Maharashtra": 45, "Karnataka": 32, "Delhi": 28, "West Bengal": 18, "Other": 19},
                "top_cities": {"Mumbai": 25, "Bengaluru": 22, "Pune": 18, "Kolkata": 12},
                "complaint_density": [
                    {"state": "Maharashtra", "lat": 19.076, "lng": 72.877, "count": 25, "risk": "High"},
                    {"state": "Karnataka", "lat": 12.971, "lng": 77.594, "count": 22, "risk": "Medium"}
                ],
                "hotspot_ranking": [
                    {"rank": 1, "city": "Mumbai", "state": "Maharashtra", "crime_density": 88.5},
                    {"rank": 2, "city": "Bengaluru", "state": "Karnataka", "crime_density": 82.1}
                ]
            }
        }

class CounterfeitAnalyticsResponse(BaseModel):
    total_scans: int = Field(..., description="Cumulative scans executed")
    genuine_notes: int = Field(..., description="Banknotes verified as genuine")
    counterfeit_notes: int = Field(..., description="Banknotes detected as counterfeit")
    confidence_distribution: Dict[str, int] = Field(..., description="Grouped count of scan scores (e.g. 90%+, 80-90%, etc.)")

    class Config:
        json_schema_extra = {
            "example": {
                "total_scans": 74,
                "genuine_notes": 52,
                "counterfeit_notes": 22,
                "confidence_distribution": {
                    "90% and above": 38,
                    "80-89%": 18,
                    "60-79%": 12,
                    "Under 60%": 6
                }
            }
        }

class GraphAnalyticsResponse(BaseModel):
    total_nodes: int = Field(..., description="suspect and complaint entities indexed in Neo4j")
    total_relationships: int = Field(..., description="link mappings in Neo4j")
    connected_components: int = Field(..., description="independent sub-clusters in graph")
    top_connected_phone_numbers: List[Dict[str, Any]] = Field(..., description="suspect phones linked to multiple complaints")
    top_connected_upi_ids: List[Dict[str, Any]] = Field(..., description="suspect UPI accounts linked to multiple complaints")
    top_connected_bank_accounts: List[Dict[str, Any]] = Field(..., description="suspect bank account numbers linked to multiple complaints")
    most_linked_complaints: List[Dict[str, Any]] = Field(..., description="complaints sharing highest suspect metrics")
    fraud_clusters: List[Dict[str, Any]] = Field(..., description="identified cluster groups in Neo4j")

    class Config:
        json_schema_extra = {
            "example": {
                "total_nodes": 245,
                "total_relationships": 380,
                "connected_components": 14,
                "top_connected_phone_numbers": [
                    {"value": "+919876543210", "shared_cases": 5, "risk": 0.95},
                    {"value": "+919123456789", "shared_cases": 3, "risk": 0.82}
                ],
                "top_connected_upi_ids": [
                    {"value": "cheat@ybl", "shared_cases": 4, "risk": 0.92}
                ],
                "top_connected_bank_accounts": [
                    {"value": "1000987224212", "shared_cases": 3, "risk": 0.88}
                ],
                "most_linked_complaints": [
                    {"case_number": "RS-2026-000004", "linked_indicators": 4}
                ],
                "fraud_clusters": [
                    {"cluster_id": 1, "size": 6, "main_crime_type": "UPI Fraud", "risk_rating": "Critical"}
                ]
            }
        }

class OfficerAnalyticsResponse(BaseModel):
    assigned_cases: int = Field(..., description="Complaints assigned to police officers")
    resolved_cases: int = Field(..., description="Complaints resolved by officers")
    average_resolution_time_hours: float = Field(..., description="Average case lifecycle resolution time in hours")
    pending_workload: List[Dict[str, Any]] = Field(..., description="Active cases workload counts grouped per officer name")

    class Config:
        json_schema_extra = {
            "example": {
                "assigned_cases": 98,
                "resolved_cases": 54,
                "average_resolution_time_hours": 42.6,
                "pending_workload": [
                    {"officer_name": "Inspector Deshmukh", "pending_cases": 12, "rank": "Senior Inspector"},
                    {"officer_name": "Sub-Inspector Patil", "pending_cases": 8, "rank": "Sub-Inspector"}
                ]
            }
        }

class AlertItem(BaseModel):
    id: str = Field(..., description="Unique alert identifier")
    alert_type: str = Field(..., description="Alert classification: Critical Risk Complaint, Repeated Phone Number, Repeated UPI, Large Fraud Cluster, Counterfeit Detection")
    message: str = Field(..., description="Notification summary message describing the trigger incident")
    severity: str = Field(..., description="Severity grading: Critical, High, Medium")
    timestamp: datetime = Field(..., description="Event generation timestamp")
    meta: Dict[str, Any] = Field(default={}, description="Contextual payload metadata for click-through details")

class AlertsResponse(BaseModel):
    alerts: List[AlertItem] = Field(..., description="List of real-time fraud alerts")

    class Config:
        json_schema_extra = {
            "example": {
                "alerts": [
                    {
                        "id": "alert-1",
                        "alert_type": "Repeated Phone Number",
                        "message": "Phone number +919876543210 has been linked to a new complaint RS-2026-000045. This number is linked to 5 other cases.",
                        "severity": "Critical",
                        "timestamp": "2026-07-17T19:20:00Z",
                        "meta": {"phone_number": "+919876543210", "total_cases": 6}
                    },
                    {
                        "id": "alert-2",
                        "alert_type": "Counterfeit Detection",
                        "message": "Counterfeit currency scan verified at high confidence (0.94) on user upload.",
                        "severity": "High",
                        "timestamp": "2026-07-17T19:15:00Z",
                        "meta": {"scan_id": "e2f1837c-fba1-4c12-9c12-32a225381aa9"}
                    }
                ]
            }
        }

class DashboardStats(BaseModel):
    # Legacy wrapper for backward-compatibility checks
    total_complaints: int
    pending_complaints: int
    under_investigation: int
    resolved_complaints: int
    dismissed_complaints: int
    system_risk_level: str
    category_distribution: Dict[str, int]
    recent_activity: List[Dict[str, Any]]
