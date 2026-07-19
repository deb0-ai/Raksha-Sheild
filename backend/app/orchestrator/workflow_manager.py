import uuid
import asyncio
import logging
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.database.session import SessionLocal
from app.models.complaint import Complaint
from app.orchestrator.execution_engine import execution_engine
from app.orchestrator.execution_history import ExecutionHistoryLogger
from app.utils.exceptions import NotFoundException

logger = logging.getLogger("raksha_shield.orchestrator.workflow_manager")

class WorkflowManager:
    @staticmethod
    def start_workflow(complaint_id: uuid.UUID, db: Session) -> uuid.UUID:
        """
        Retrieves a complaint record, extracts the context variables,
        and launches the async multi-agent execution pipeline.
        """
        # 1. Fetch target complaint
        complaint = db.get(Complaint, complaint_id)
        if not complaint:
            raise NotFoundException(detail=f"Complaint with ID {complaint_id} not found.")

        # 2. Determine initial context payload
        has_note_image = False
        if complaint.attachments:
            # Check if attachments list contains image extensions
            has_note_image = any(
                str(att).lower().endswith((".png", ".jpg", ".jpeg", ".webp"))
                for att in complaint.attachments
            )

        initial_context = {
            "complaint_id": str(complaint.id),
            "user_id": str(complaint.citizen_id),
            "case_number": complaint.case_number or "N/A",
            "title": complaint.title or "",
            "description": complaint.description or "",
            "scam_category": complaint.scam_category or "Other",
            "transaction_amount": float(complaint.transaction_amount or 0.0),
            "city": complaint.city or "Unknown",
            "state": complaint.state or "Unknown",
            "phone_number": complaint.phone_number,
            "upi_id": complaint.upi_id,
            "bank_account": complaint.bank_account,
            "has_note_image": has_note_image
        }

        # 3. Create database workflow run log
        workflow_id = ExecutionHistoryLogger.start_workflow(complaint_id, db)
        logger.info(f"Initialized workflow run {workflow_id} for complaint {complaint_id}")

        # 4. Spawns the async execution loop in the background
        # Opens an isolated DB session specifically for the background process thread
        async def run_in_background():
            background_db = SessionLocal()
            try:
                await execution_engine.run_workflow(
                    workflow_id=workflow_id,
                    complaint_id=complaint_id,
                    db=background_db,
                    initial_context=initial_context
                )
            except Exception as bg_err:
                logger.error(f"Background multi-agent task for workflow {workflow_id} crashed: {str(bg_err)}")
            finally:
                background_db.close()

        asyncio.create_task(run_in_background())
        return workflow_id

    @staticmethod
    def get_status(workflow_id: uuid.UUID, db: Session) -> Optional[dict]:
        """
        Fetches the active execution logs and status of a workflow run.
        """
        from app.models.orchestrator import WorkflowExecution
        workflow = db.get(WorkflowExecution, workflow_id)
        if not workflow:
            return None
            
        return {
            "id": workflow.id,
            "complaint_id": workflow.complaint_id,
            "status": workflow.status,
            "created_at": workflow.created_at,
            "updated_at": workflow.updated_at,
            "agent_logs": [
                {
                    "id": log.id,
                    "agent_name": log.agent_name,
                    "status": log.status,
                    "execution_time_ms": log.execution_time_ms,
                    "failure_reason": log.failure_reason,
                    "retry_count": log.retry_count,
                    "created_at": log.created_at,
                    "completed_at": log.completed_at
                }
                for log in sorted(workflow.agent_logs, key=lambda x: x.created_at)
            ]
        }

    @staticmethod
    def get_history(db: Session) -> list:
        """
        Lists all workflow executions.
        """
        from app.models.orchestrator import WorkflowExecution
        from sqlalchemy import select
        stmt = select(WorkflowExecution).order_by(WorkflowExecution.created_at.desc())
        workflows = db.execute(stmt).scalars().all()
        return [WorkflowManager.get_status(w.id, db) for w in workflows]
