import logging
from typing import Dict, Any, Callable
from app.services.event_dispatcher import event_dispatcher

logger = logging.getLogger("raksha_shield.orchestrator.event_bus")

class EventBus:
    """
    Message bus enabling communications between agents.
    It integrates directly with the app's global event dispatcher.
    """
    @staticmethod
    async def publish(event_type: str, payload: Dict[str, Any]):
        """
        Publishes an event to the global event dispatcher bus.
        """
        logger.debug(f"EventBus publishing event '{event_type}'")
        await event_dispatcher.dispatch(event_type, payload)

    @staticmethod
    def subscribe(event_type: str, callback: Callable[[Dict[str, Any]], Any]):
        """
        Subscribes a callback to listen to a specific event type.
        """
        logger.debug(f"EventBus subscribing callback to event '{event_type}'")
        event_dispatcher.subscribe(event_type, callback)
