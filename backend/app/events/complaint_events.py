import uuid
from app.services.event_dispatcher import event_dispatcher

async def dispatch_complaint_created(
    user_id: uuid.UUID,
    complaint_id: uuid.UUID,
    case_number: str,
    scam_category: str,
    transaction_amount: float
):
    """
    Dispatches event indicating a citizen successfully registered a complaint case.
    """
    payload = {
        "user_id": str(user_id),
        "complaint_id": str(complaint_id),
        "case_number": case_number,
        "scam_category": scam_category,
        "transaction_amount": transaction_amount
    }
    await event_dispatcher.dispatch("complaint.created", payload)

async def dispatch_complaint_status_changed(
    user_id: uuid.UUID,
    complaint_id: uuid.UUID,
    case_number: str,
    old_status: str,
    new_status: str
):
    """
    Dispatches event indicating a case status has transitioned (e.g. In Progress -> Resolved).
    """
    payload = {
        "user_id": str(user_id),
        "complaint_id": str(complaint_id),
        "case_number": case_number,
        "old_status": old_status,
        "new_status": new_status
    }
    await event_dispatcher.dispatch("complaint.status_changed", payload)

async def dispatch_complaint_officer_assigned(
    user_id: uuid.UUID,
    complaint_id: uuid.UUID,
    case_number: str,
    officer_name: str
):
    """
    Dispatches event when a police inspector is assigned to investigate a complaint.
    """
    payload = {
        "user_id": str(user_id),
        "complaint_id": str(complaint_id),
        "case_number": case_number,
        "officer_name": officer_name
    }
    await event_dispatcher.dispatch("complaint.officer_assigned", payload)

async def dispatch_critical_risk_flagged(
    user_id: uuid.UUID,
    complaint_id: uuid.UUID,
    case_number: str,
    risk_score: float
):
    """
    Dispatches event when a newly filed complaint triggers a critical threat score index.
    """
    payload = {
        "user_id": str(user_id),
        "complaint_id": str(complaint_id),
        "case_number": case_number,
        "risk_score": risk_score
    }
    await event_dispatcher.dispatch("complaint.critical_risk", payload)
