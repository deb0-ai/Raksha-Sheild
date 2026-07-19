from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Dict, Any, Optional

class PredictionOverviewResponse(BaseModel):
    expected_complaints_next_day: float = Field(..., description="Expected complaints volume for the next 24 hours")
    expected_complaints_next_week: float = Field(..., description="Expected complaints volume for the next 7 days")
    expected_complaints_next_month: float = Field(..., description="Expected complaints volume for the next 30 days")
    confidence: float = Field(..., description="Calculated model confidence coefficient (0.0 to 1.0)")
    generated_time: datetime = Field(..., description="Forecast generation timestamp")
    model_version: str = Field("1.0.0", description="Model framework identifier")

    class Config:
        json_schema_extra = {
            "example": {
                "expected_complaints_next_day": 8.4,
                "expected_complaints_next_week": 62.1,
                "expected_complaints_next_month": 245.8,
                "confidence": 0.88,
                "generated_time": "2026-07-17T20:00:00Z",
                "model_version": "RS-TrendPredictor-v1.0.0"
            }
        }

class TrendPredictionResponse(BaseModel):
    emerging_scam_categories: List[str] = Field(..., description="Scam categories exhibiting accelerated growth rates")
    scam_growth_rates: Dict[str, float] = Field(..., description="Category growth projections (percentage rate increase)")
    confidence: float = Field(..., description="Confidence index rating")
    generated_time: datetime = Field(..., description="Timestamp")

    class Config:
        json_schema_extra = {
            "example": {
                "emerging_scam_categories": ["Digital Arrest", "Courier Scam", "UPI Fraud"],
                "scam_growth_rates": {
                    "Digital Arrest": 22.4,
                    "Courier Scam": 15.8,
                    "UPI Fraud": 8.2
                },
                "confidence": 0.85,
                "generated_time": "2026-07-17T20:00:00Z"
            }
        }

class HotspotPredictionResponse(BaseModel):
    high_risk_districts: List[str] = Field(..., description="Districts with critical expected risk indices")
    high_risk_cities: List[str] = Field(..., description="Cities with critical expected risk indices")
    risk_by_city: Dict[str, float] = Field(..., description="Assigned risk rating (0 to 100) per city")
    affected_regions: List[Dict[str, Any]] = Field(..., description="Coordinates mapping of expected high-vulnerability locations")
    confidence: float = Field(..., description="Confidence index rating")

    class Config:
        json_schema_extra = {
            "example": {
                "high_risk_districts": ["Pune District", "Bengaluru Urban", "Mumbai Suburban"],
                "high_risk_cities": ["Mumbai", "Bengaluru", "Pune"],
                "risk_by_city": {
                    "Mumbai": 88.5,
                    "Bengaluru": 82.1,
                    "Pune": 75.4
                },
                "affected_regions": [
                    {"city": "Mumbai", "lat": 19.076, "lng": 72.877, "expected_risk": "Critical"},
                    {"city": "Bengaluru", "lat": 12.971, "lng": 77.594, "expected_risk": "High"}
                ],
                "confidence": 0.82
            }
        }

class ResourcePredictionResponse(BaseModel):
    officer_workload_prediction: List[Dict[str, Any]] = Field(..., description="Upcoming case allocation forecasts per active officer")
    investigation_queue_size_prediction: int = Field(..., description="Forecasted pending complaints queue backlog size")
    suggested_resources: List[Dict[str, Any]] = Field(..., description="Recommended personnel reallocations based on volume trends")
    confidence: float = Field(..., description="Confidence index rating")

    class Config:
        json_schema_extra = {
            "example": {
                "officer_workload_prediction": [
                    {"officer_name": "Inspector Deshmukh", "predicted_load": 15, "recommendation": "Deploy Assistant"},
                    {"officer_name": "SI Patil", "predicted_load": 11, "recommendation": "Standard workload"}
                ],
                "investigation_queue_size_prediction": 35,
                "suggested_resources": [
                    {"department": "UPI Fraud Cell", "current_staff": 8, "recommended_staff": 12, "action": "Reallocate 4 personnel"}
                ],
                "confidence": 0.89
            }
        }

class ThreatIntelResponse(BaseModel):
    detected_patterns: List[Dict[str, Any]] = Field(..., description="Identified campaigns, repeat suspect waves, and fraud clusters")
    recommended_preventive_actions: List[str] = Field(..., description="Proactive safety measures recommended to mitigate risk")
    confidence: float = Field(..., description="Confidence index rating")

    class Config:
        json_schema_extra = {
            "example": {
                "detected_patterns": [
                    {"pattern_name": "Spike in Customs Impersonation calls", "severity": "Critical", "indicators_linked": 8},
                    {"pattern_name": "UPI money mule ring targeting student accounts", "severity": "High", "indicators_linked": 15}
                ],
                "recommended_preventive_actions": [
                    "Publish public citizen safety advisory regarding Customs summons scam.",
                    "Notify partner banks to monitor mule accounts receiving quick successive transfers."
                ],
                "confidence": 0.94
            }
        }
