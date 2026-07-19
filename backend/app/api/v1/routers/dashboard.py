from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.dashboard import (
    DashboardOverviewResponse,
    ScamAnalyticsResponse,
    RiskAnalyticsResponse,
    LocationAnalyticsResponse,
    CounterfeitAnalyticsResponse,
    GraphAnalyticsResponse,
    OfficerAnalyticsResponse,
    AlertsResponse
)
from app.services.dashboard_service import DashboardService
from app.dependencies.auth import get_current_user, RoleChecker
from app.models.user import User

allowed_roles = ["Police", "Admin", "Cyber Crime Officer", "Bank Officer"]

router = APIRouter(prefix="/dashboard", tags=["Command Center Dashboard"])

@router.get(
    "/overview",
    response_model=DashboardOverviewResponse,
    summary="Get Aggregated Dashboard Overview Counts",
    description="Returns general metrics on total complaints, open/closed cases, pending investigations, and today's new logs."
)
def get_dashboard_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    service = DashboardService(db)
    return service.get_overview()


@router.get(
    "/scams",
    response_model=ScamAnalyticsResponse,
    summary="Get Scam Categories Distribution and Trends",
    description="Returns top scam categories, ratio splits, and chronological trend groupings (weekly, monthly, yearly)."
)
def get_scams_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    service = DashboardService(db)
    return service.get_scams()


@router.get(
    "/risk",
    response_model=RiskAnalyticsResponse,
    summary="Get Risk Profile Distributions",
    description="Categorizes complaints by risk tiers (Low, Medium, High, Critical) and returns the average risk index."
)
def get_risk_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    service = DashboardService(db)
    return service.get_risk()


@router.get(
    "/location",
    response_model=LocationAnalyticsResponse,
    summary="Get Geographical Hotspots and Density Stats",
    description="Compiles state-wise and city-wise density metrics and identifies top critical threat locations."
)
def get_location_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    service = DashboardService(db)
    return service.get_location()


@router.get(
    "/counterfeit",
    response_model=CounterfeitAnalyticsResponse,
    summary="Get Counterfeit Note Scan Metrics",
    description="Compiles total currency scans, classification ratios (Genuine/Counterfeit), and confidence score spreads."
)
def get_counterfeit_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    service = DashboardService(db)
    return service.get_counterfeit()


@router.get(
    "/graph",
    response_model=GraphAnalyticsResponse,
    summary="Get Fraud Intelligence Graph Metrics",
    description="Queries Neo4j to compile suspect entity linkages, relationship distributions, and large fraud clusters."
)
def get_graph_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    service = DashboardService(db)
    return service.get_graph_analytics()


@router.get(
    "/officers",
    response_model=OfficerAnalyticsResponse,
    summary="Get Investigator and Workload Statistics",
    description="Details case assignments, resolution rates, average resolution times, and active workloads per officer."
)
def get_officer_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    service = DashboardService(db)
    return service.get_officers()


@router.get(
    "/alerts",
    response_model=AlertsResponse,
    summary="Get Real-Time Command Center Fraud Alerts",
    description="Aggregates and filters critical alerts (critical cases, repeat phone/UPI suspects, clusters, counterfeit detections)."
)
def get_dashboard_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(allowed_roles))
):
    service = DashboardService(db)
    alerts_list = service.get_alerts()
    return {"alerts": alerts_list}
