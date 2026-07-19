from datetime import datetime
from pydantic import BaseModel

class ReportBase(BaseModel):
    name: str
    type: str  # Analytics, Cyber Threat, Incident, etc.

class ReportCreate(ReportBase):
    file_path: str
    generated_by: int

class ReportResponse(ReportBase):
    id: int
    file_path: str
    generated_by: int
    created_at: datetime

    class Config:
        from_attributes = True
