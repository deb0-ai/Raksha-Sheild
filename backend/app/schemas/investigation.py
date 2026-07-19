from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime

class InvestigationBase(BaseModel):
    gemini_summary: str = Field(..., description="Overview and Modus Operandi of the scam incident")
    police_recommendation: str = Field(..., description="Actionable digital forensic suggestions for tracking suspect rings")
    citizen_advice: str = Field(..., description="Immediate safety protocols and protection keys for the victim")
    possible_laws: str = Field(..., description="Applicable Indian Penal Code (IPC/BNS) and Information Technology Act clauses")
    next_steps: str = Field(..., description="Immediate 24-48 hours investigation checkpoints")

class InvestigationCreate(InvestigationBase):
    complaint_id: uuid.UUID

class InvestigationResponse(InvestigationBase):
    id: uuid.UUID
    complaint_id: uuid.UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class GeminiRawOutput(BaseModel):
    scam_summary: str
    fraud_pattern: str
    suspicious_indicators: List[str]
    victim_advice: List[str]
    police_recommendation: List[str]
    immediate_next_steps: List[str]
    suggested_digital_evidence: List[str]
    potential_laws: List[str]
    case_severity: str
    confidence_level: float
