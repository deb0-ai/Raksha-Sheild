from app.services.event_dispatcher import event_dispatcher

async def dispatch_system_announcement(
    message: str,
    priority: str = "Medium"
):
    """
    Dispatches general broadcast notification to all active logged in platform sessions.
    """
    payload = {
        "user_id": None,
        "complaint_id": None,
        "message": message,
        "priority": priority
    }
    await event_dispatcher.dispatch("system.announcement", payload)
