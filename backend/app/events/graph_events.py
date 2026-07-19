import uuid
from app.services.event_dispatcher import event_dispatcher

async def dispatch_graph_link_detected(
    user_id: uuid.UUID,
    complaint_id: uuid.UUID,
    shared_value: str,
    linked_cases: int
):
    """
    Dispatches event when the Neo4j loader finds linked phone, bank account,
    or UPI records connecting multiple active fraud cases.
    """
    payload = {
        "user_id": str(user_id) if user_id else None,
        "complaint_id": str(complaint_id) if complaint_id else None,
        "shared_value": shared_value,
        "linked_cases": linked_cases
    }
    await event_dispatcher.dispatch("graph.link_detected", payload)
