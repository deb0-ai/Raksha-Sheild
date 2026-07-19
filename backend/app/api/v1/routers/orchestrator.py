from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.orchestrator import WorkflowStatusResponse, WorkflowHistoryResponse
from app.orchestrator.workflow_manager import WorkflowManager
from app.dependencies.auth import get_current_user, RoleChecker
from app.models.user import User
import uuid
from typing import List

router = APIRouter(prefix="/orchestrator", tags=["AI Multi-Agent Orchestrator"])

@router.post(
    "/process/{complaint_id}",
    status_code=status.HTTP_202_ACCEPTED,
    summary="Launch Multi-Agent Investigation Workflow",
    description=(
        "Launches the asynchronous AI multi-agent processing pipeline for the given complaint. "
        "Guarded to Police Officers and Administrators."
    )
)
def process_complaint_workflow(
    complaint_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    workflow_id = WorkflowManager.start_workflow(complaint_id, db)
    return {
        "workflow_id": workflow_id,
        "status": "In Progress",
        "message": "AI Multi-Agent execution pipeline initialized in background."
    }


@router.get(
    "/status/{workflow_id}",
    response_model=WorkflowStatusResponse,
    summary="Fetch Workflow Run Status & Logs",
    description="Returns detailed execution logs, retry counts, execution times, and status for each agent in a workflow."
)
def get_workflow_status(
    workflow_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    status_info = WorkflowManager.get_status(workflow_id, db)
    if not status_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workflow execution not found."
        )
    return status_info


@router.get(
    "/history",
    response_model=WorkflowHistoryResponse,
    summary="List Workflow Executions History",
    description="Returns historical audit list of all multi-agent workflow runs."
)
def get_workflow_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    history_list = WorkflowManager.get_history(db)
    return {"executions": history_list}
