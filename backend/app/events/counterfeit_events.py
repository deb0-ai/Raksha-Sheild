import uuid
from app.services.event_dispatcher import event_dispatcher

async def dispatch_counterfeit_detected(
    user_id: uuid.UUID,
    scan_id: uuid.UUID,
    confidence: float
):
    """
    Dispatches event indicating a scanned banknote has been classified as counterfeit.
    """
    payload = {
        "user_id": str(user_id),
        "complaint_id": None,
        "scan_id": str(scan_id),
        "confidence": confidence
    }
    await event_dispatcher.dispatch("counterfeit.detected", payload)
