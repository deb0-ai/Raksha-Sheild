from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.graph import GraphNetworkResponse, GraphAnalyticsResponse
from app.repositories.graph_repository import GraphRepository
from app.dependencies.auth import get_current_user, RoleChecker
from app.models.user import User

router = APIRouter(prefix="/graph", tags=["Fraud Intelligence Knowledge Graph"])

@router.get(
    "/case/{case_number}", 
    response_model=GraphNetworkResponse,
    summary="Retrieve Case Subgraph Network",
    description="Gets the connected subnetwork (Nodes and Edges) linked to a specific Complaint case number. [Police and Admin only]"
)
def get_case_subgraph(
    case_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    repo = GraphRepository(db)
    return repo.get_case_subgraph(case_number)

@router.get(
    "/entity/{entity_id}", 
    response_model=GraphNetworkResponse,
    summary="Retrieve Entity Connected Complaints",
    description="Gets all complaint nodes linked to a matching suspect identifier (Phone, Email, UPI, or Bank Account). [Police and Admin only]"
)
def get_entity_subgraph(
    entity_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    repo = GraphRepository(db)
    return repo.get_entity_subgraph(entity_id)

@router.get(
    "/network", 
    response_model=GraphNetworkResponse,
    summary="Retrieve Full Fraud Intelligence Network",
    description="Gets the aggregate linked intelligence network of all synchronized cases, suspect vectors and location elements. [Police and Admin only]"
)
def get_complete_network(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    repo = GraphRepository(db)
    return repo.get_network_graph()

@router.get(
    "/analytics", 
    response_model=GraphAnalyticsResponse,
    summary="Retrieve Knowledge Graph Analytics",
    description="Compiles statistics highlighting repeat suspects and linked case fraud clusters. [Police and Admin only]"
)
def get_graph_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Police", "Admin"]))
):
    repo = GraphRepository(db)
    return repo.get_analytics()
