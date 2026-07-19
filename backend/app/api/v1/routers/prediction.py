from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.prediction import (
    PredictionOverviewResponse,
    TrendPredictionResponse,
    HotspotPredictionResponse,
    ResourcePredictionResponse,
    ThreatIntelResponse
)
from app.services.prediction_service import PredictionService
from app.analytics.prediction.model_manager import ModelManager
from app.dependencies.auth import RoleChecker
from app.models.user import User

router = APIRouter(prefix="/prediction", tags=["Predictive Analytics & Threat Intelligence"])

# Define Police and Admin role gate
admin_police_gate = RoleChecker(["Police", "Admin"])

@router.get(
    "/overview",
    response_model=PredictionOverviewResponse,
    summary="Get Predicted Daily/Weekly/Monthly Case Volumes",
    description="Returns expected complaint quantities over daily, weekly, and monthly offsets. Guarded to Police and Admins."
)
def get_prediction_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_police_gate)
):
    svc = PredictionService(db)
    return svc.get_overview()


@router.get(
    "/trends",
    response_model=TrendPredictionResponse,
    summary="Get Emerging Scam Category Velocities",
    description="Returns growth projections and acceleration rates for emerging cyber safety fraud trends."
)
def get_prediction_trends(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_police_gate)
):
    svc = PredictionService(db)
    return svc.get_trends()


@router.get(
    "/hotspots",
    response_model=HotspotPredictionResponse,
    summary="Get High Risk District and Geo Hotspots",
    description="Returns predicted hotspot coordinates, risk mappings, and geographical threat distributions."
)
def get_prediction_hotspots(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_police_gate)
):
    svc = PredictionService(db)
    return svc.get_hotspots()


@router.get(
    "/resources",
    response_model=ResourcePredictionResponse,
    summary="Get Officer Workload & Resource Projections",
    description="Returns expected case allocations and officer workload metrics to suggest optimal resource reallocation."
)
def get_prediction_resources(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_police_gate)
):
    svc = PredictionService(db)
    return svc.get_resources()


@router.get(
    "/threats",
    response_model=ThreatIntelResponse,
    summary="Get Threat Intelligence Fraud Patterns",
    description="Retrieves live threat pattern reports based on Neo4j clusters and scam categories showing rapid scaling."
)
def get_prediction_threats(
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_police_gate)
):
    svc = PredictionService(db)
    return svc.get_threats()


@router.post(
    "/retrain",
    status_code=status.HTTP_200_OK,
    summary="Trigger Retraining Sequence for ML Models",
    description="Performs model weight recalculation and refreshes historical cache metrics. Administrator credentials required."
)
def trigger_retraining(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["Admin"]))
):
    result = ModelManager.retrain_all_models(db)
    if not result.get("success"):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Retraining run failed: {result.get('error')}"
        )
    return {
        "status": "Success",
        "message": "Model retraining pipeline completed successfully.",
        "retrained_models": result.get("retrained_models"),
        "metrics": result.get("metrics")
    }
