import uuid
from app.services.event_dispatcher import event_dispatcher

async def dispatch_investigation_completed(
    user_id: uuid.UUID,
    complaint_id: uuid.UUID,
    case_number: str
):
    """
    Dispatches event when a Gemini AI investigation report has successfully finished compiling.
    """
    payload = {
        "user_id": str(user_id),
        "complaint_id": str(complaint_id),
        "case_number": case_number
    }
    await event_dispatcher.dispatch("investigation.completed", payload)
