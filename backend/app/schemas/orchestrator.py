from pydantic import BaseModel, Field
import uuid
from datetime import datetime
from typing import List, Optional

class AgentLogResponse(BaseModel):
    id: uuid.UUID = Field(..., description="Unique log identifier")
    agent_name: str = Field(..., description="Name of the executing agent")
    status: str = Field(..., description="Execution status: Pending, Running, Completed, Failed")
    execution_time_ms: float = Field(..., description="Total execution time of the agent in milliseconds")
    failure_reason: Optional[str] = Field(None, description="Detailed failure exception message if any")
    retry_count: int = Field(..., description="Retry counts attempted")
    created_at: datetime = Field(..., description="Log creation timestamp")
    completed_at: Optional[datetime] = Field(None, description="Log completion timestamp")

    class Config:
        from_attributes = True

class WorkflowStatusResponse(BaseModel):
    workflow_id: uuid.UUID = Field(..., alias="id", description="Unique workflow execution ID")
    complaint_id: uuid.UUID = Field(..., description="Complaint ID processed by the workflow")
    status: str = Field("Pending", alias="status", description="General workflow status: Pending, In Progress, Completed, Failed, Cancelled")
    created_at: datetime = Field(..., description="Workflow creation timestamp")
    updated_at: datetime = Field(..., description="Workflow last update timestamp")
    agent_logs: List[AgentLogResponse] = Field([], description="Chronological log details of each executing agent")

    class Config:
        from_attributes = True
        populate_by_name = True
        json_schema_extra = {
            "example": {
                "id": "e2f1837c-fba1-4c12-9c12-32a225381aa9",
                "complaint_id": "b1b2b3b4-bfa1-4c12-9c12-32a225381cc9",
                "status": "In Progress",
                "created_at": "2026-07-17T19:55:00Z",
                "updated_at": "2026-07-17T19:56:10Z",
                "agent_logs": [
                    {
                        "id": "a4d5d31e-bfa4-4c12-9c12-32a225381aa1",
                        "agent_name": "ComplaintAgent",
                        "status": "Completed",
                        "execution_time_ms": 120.5,
                        "failure_reason": None,
                        "retry_count": 0,
                        "created_at": "2026-07-17T19:55:00Z",
                        "completed_at": "2026-07-17T19:55:00.120Z"
                    },
                    {
                        "id": "a4d5d31e-bfa4-4c12-9c12-32a225381aa2",
                        "agent_name": "ScamDetectionAgent",
                        "status": "Running",
                        "execution_time_ms": 0.0,
                        "failure_reason": None,
                        "retry_count": 0,
                        "created_at": "2026-07-17T19:55:00.125Z",
                        "completed_at": None
                    }
                ]
            }
        }

class WorkflowHistoryResponse(BaseModel):
    executions: List[WorkflowStatusResponse] = Field(..., description="List of all workflow executions")

    class Config:
        json_schema_extra = {
            "example": {
                "executions": [
                    {
                        "id": "e2f1837c-fba1-4c12-9c12-32a225381aa9",
                        "complaint_id": "b1b2b3b4-bfa1-4c12-9c12-32a225381cc9",
                        "status": "Completed",
                        "created_at": "2026-07-17T19:55:00Z",
                        "updated_at": "2026-07-17T19:56:45Z",
                        "agent_logs": []
                    }
                ]
            }
        }
