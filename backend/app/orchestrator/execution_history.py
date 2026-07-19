import uuid
import logging
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.orchestrator import WorkflowExecution, AgentExecutionLog

logger = logging.getLogger("raksha_shield.orchestrator.execution_history")

class ExecutionHistoryLogger:
    @staticmethod
    def start_workflow(complaint_id: uuid.UUID, db: Session) -> uuid.UUID:
        """
        Initializes a WorkflowExecution record in PostgreSQL.
        """
        workflow_id = uuid.uuid4()
        try:
            workflow = WorkflowExecution(
                id=workflow_id,
                complaint_id=complaint_id,
                status="In Progress"
            )
            db.add(workflow)
            db.commit()
            db.refresh(workflow)
            return workflow_id
        except Exception as e:
            db.rollback()
            logger.warning(f"PostgreSQL offline. Simulated workflow start for ID {workflow_id}. Error: {str(e)}")
            return workflow_id

    @staticmethod
    def update_workflow_status(workflow_id: uuid.UUID, status: str, db: Session):
        """
        Updates the general status of a workflow run.
        """
        try:
            workflow = db.get(WorkflowExecution, workflow_id)
            if workflow:
                workflow.status = status
                workflow.updated_at = datetime.now(timezone.utc)
                db.add(workflow)
                db.commit()
        except Exception as e:
            db.rollback()
            logger.warning(f"PostgreSQL offline. Cannot update workflow status of {workflow_id} to '{status}'. Error: {str(e)}")

    @staticmethod
    def start_agent_log(workflow_id: uuid.UUID, agent_name: str, db: Session) -> uuid.UUID:
        """
        Logs that an agent has commenced execution.
        """
        log_id = uuid.uuid4()
        try:
            log_entry = AgentExecutionLog(
                id=log_id,
                workflow_id=workflow_id,
                agent_name=agent_name,
                status="Running"
            )
            db.add(log_entry)
            db.commit()
            db.refresh(log_entry)
            return log_id
        except Exception as e:
            db.rollback()
            logger.warning(f"PostgreSQL offline. Simulated agent start log for '{agent_name}'. Error: {str(e)}")
            return log_id

    @staticmethod
    def update_agent_retry(log_id: uuid.UUID, retry_count: int, db: Session):
        """
        Updates the retry count for an agent execution log.
        """
        try:
            log_entry = db.get(AgentExecutionLog, log_id)
            if log_entry:
                log_entry.retry_count = retry_count
                db.add(log_entry)
                db.commit()
        except Exception as e:
            db.rollback()
            logger.warning(f"PostgreSQL offline. Cannot update retry count for log {log_id}. Error: {str(e)}")

    @staticmethod
    def complete_agent_log(log_id: uuid.UUID, execution_time_ms: float, db: Session):
        """
        Concludes an agent execution log as successful.
        """
        try:
            log_entry = db.get(AgentExecutionLog, log_id)
            if log_entry:
                log_entry.status = "Completed"
                log_entry.execution_time_ms = execution_time_ms
                log_entry.completed_at = datetime.now(timezone.utc)
                db.add(log_entry)
                db.commit()
        except Exception as e:
            db.rollback()
            logger.warning(f"PostgreSQL offline. Cannot complete agent log {log_id}. Error: {str(e)}")

    @staticmethod
    def fail_agent_log(log_id: uuid.UUID, reason: str, execution_time_ms: float, db: Session):
        """
        Marks an agent execution log as failed and records the exception cause.
        """
        try:
            log_entry = db.get(AgentExecutionLog, log_id)
            if log_entry:
                log_entry.status = "Failed"
                log_entry.failure_reason = reason[:500] if reason else "Unknown Error"
                log_entry.execution_time_ms = execution_time_ms
                log_entry.completed_at = datetime.now(timezone.utc)
                db.add(log_entry)
                db.commit()
        except Exception as e:
            db.rollback()
            logger.warning(f"PostgreSQL offline. Cannot mark agent log {log_id} as failed. Error: {str(e)}")
