import uuid
from sqlalchemy import String, ForeignKey, Integer, Float, Text, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import Optional, List, TYPE_CHECKING
from datetime import datetime
from app.database.database import BaseModel

if TYPE_CHECKING:
    from app.models.complaint import Complaint

class WorkflowExecution(BaseModel):
    __tablename__ = "workflow_executions"

    complaint_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("complaints.id"), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="Pending", nullable=False)  # Pending, In Progress, Completed, Failed, Cancelled

    # Relationships
    complaint: Mapped["Complaint"] = relationship("Complaint")
    agent_logs: Mapped[List["AgentExecutionLog"]] = relationship(
        "AgentExecutionLog",
        back_populates="workflow",
        cascade="all, delete-orphan"
    )

class AgentExecutionLog(BaseModel):
    __tablename__ = "agent_execution_logs"

    workflow_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("workflow_executions.id"), nullable=False)
    agent_name: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="Pending", nullable=False)  # Pending, Running, Completed, Failed
    execution_time_ms: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
    failure_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    retry_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    # Relationships
    workflow: Mapped["WorkflowExecution"] = relationship("WorkflowExecution", back_populates="agent_logs")
