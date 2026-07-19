from pydantic import BaseModel, Field
from typing import List, Dict, Any
import uuid

class ScamAnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=10, description="Raw SMS/Email/WhatsApp/Call Transcript/Complaint text to analyze")

class ScamEntitiesResponse(BaseModel):
    phone_numbers: List[str] = Field(default_factory=list)
    emails: List[str] = Field(default_factory=list)
    upi_ids: List[str] = Field(default_factory=list)
    bank_accounts: List[str] = Field(default_factory=list)
    ifsc_codes: List[str] = Field(default_factory=list)
    urls: List[str] = Field(default_factory=list)
    ip_addresses: List[str] = Field(default_factory=list)
    money_amounts: List[str] = Field(default_factory=list)
    dates: List[str] = Field(default_factory=list)
    government_agencies: List[str] = Field(default_factory=list)
    organizations: List[str] = Field(default_factory=list)
    cities: List[str] = Field(default_factory=list)
    states: List[str] = Field(default_factory=list)

class ScamAnalyzeResponse(BaseModel):
    scam_type: str = Field(..., description="Classification output: e.g. Digital Arrest, UPI Fraud")
    confidence_score: float = Field(..., description="Heuristic classification confidence (0.0 to 1.0)")
    risk_score: int = Field(..., description="Threat risk scoring (0 to 100)")
    risk_level: str = Field(..., description="Categorical label: Low, Medium, High, Critical")
    detected_keywords: List[str] = Field(..., description="List of threat indicators detected in source text")
    entities: ScamEntitiesResponse = Field(..., description="Entity objects parsed from source")
    recommendations: List[str] = Field(..., description="Actionable safety items generated")
    fraud_category: str = Field(..., description="Broad sector category e.g. Financial Fraud")
    priority: str = Field(..., description="Assigned priority label")

class ScamAnalysisDBResponse(ScamAnalyzeResponse):
    id: uuid.UUID
    complaint_id: uuid.UUID
    created_at: Any

    class Config:
        from_attributes = True
