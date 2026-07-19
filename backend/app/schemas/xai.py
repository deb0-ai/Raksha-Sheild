from pydantic import BaseModel, Field
from datetime import datetime
import uuid
from typing import Dict, List, Any

class XAIExplanationResponse(BaseModel):
    id: uuid.UUID = Field(..., description="Unique explanation report ID")
    complaint_id: uuid.UUID = Field(..., description="Associated complaint case ID")
    explanation_text: str = Field(..., description="Explainable description of why the decision was outputted")
    keywords: Dict[str, float] = Field(..., description="Extracted keywords mapping to TF-IDF statistical significance weights")
    risk_score_breakdown: Dict[str, float] = Field(..., description="Contribution breakdown values sum to final risk rating")
    confidence_explanation: str = Field(..., description="Contextual explanation on model categorization reliability")
    alternative_classifications: List[Dict[str, Any]] = Field(..., description="Alternative categories computed by model with likelihood ratios")
    ai_limitations: str = Field(..., description="Noted data limits and potential algorithm boundary thresholds")
    human_recommendation: str = Field(..., description="Practical guidelines recommended for manual investigator oversight")
    created_at: datetime = Field(..., description="Report creation timestamp")

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "e4d5d31e-bfa1-468b-bfa1-d8945f747bcc",
                "complaint_id": "c4d5d31e-bfa1-468b-bfa1-d8945f747bcc",
                "explanation_text": (
                    "Case flagged as 'Digital Arrest' due to repeating extortion patterns. "
                    "Caller masqueraded as customs enforcement officers demanding quick UPI fund clearance."
                ),
                "keywords": {
                    "customs": 0.94,
                    "arrest": 0.88,
                    "upi": 0.45,
                    "cbi": 0.72
                },
                "risk_score_breakdown": {
                    "scam_category_weight": 40.0,
                    "transaction_amount_impact": 15.0,
                    "linked_offender_history": 35.0
                },
                "confidence_explanation": (
                    "Confidence rating (92%) is high due to exact matches on UPI ids "
                    "already associated with active fraud cases in Neo4j."
                ),
                "alternative_classifications": [
                    {"category": "Impersonation", "likelihood": 0.82, "notes": "Strong correlation overlap"},
                    {"category": "UPI Fraud", "likelihood": 0.45, "notes": "Secondary transaction method"}
                ],
                "ai_limitations": (
                    "NLP analysis assumes input complaint text description contains "
                    "valid case variables. Sarcasm or highly sparse phrasing can skew category matching."
                ),
                "human_recommendation": (
                    "Verify linked bank routing nodes in the fraud knowledge graph. "
                    "Contact nodal officer for transaction chargeback within 24 hours."
                ),
                "created_at": "2026-07-17T20:15:00Z"
            }
        }
