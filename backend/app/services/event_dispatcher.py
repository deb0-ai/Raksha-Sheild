import logging
import asyncio
from typing import Dict, List, Callable, Any

logger = logging.getLogger("raksha_shield.services.event_dispatcher")

class EventDispatcher:
    def __init__(self):
        # Maps event_type (str) -> List of async callback functions
        self._listeners: Dict[str, List[Callable[[Dict[str, Any]], Any]]] = {}

    def subscribe(self, event_type: str, callback: Callable[[Dict[str, Any]], Any]):
        """
        Registers an asynchronous callback listener to a specific event type.
        """
        if event_type not in self._listeners:
            self._listeners[event_type] = []
        self._listeners[event_type].append(callback)
        logger.debug(f"Registered observer callback for event: '{event_type}'")

    async def dispatch(self, event_type: str, payload: Dict[str, Any]):
        """
        Dispatches an event payload asynchronously to all subscribed listeners.
        Includes hook placeholders for future Redis Pub/Sub multi-node scaling.
        """
        logger.info(f"Dispatching event: '{event_type}'")
        
        # --- FUTURE HORIZONTAL SCALING (REDIS PUB/SUB) HOOK ---
        # settings.REDIS_URL config checks could publish event payload string
        # to Redis channels, which are subscribed to by other server nodes.
        # Example:
        # if redis_publisher:
        #     redis_publisher.publish("raksha_events", json.dumps({"event": event_type, "payload": payload}))
        
        callbacks = self._listeners.get(event_type, [])
        # Also support wildcard '*' subscriptions
        all_callbacks = list(callbacks) + list(self._listeners.get("*", []))

        if not all_callbacks:
            logger.debug(f"No observers registered for event: '{event_type}'")
            return

        tasks = []
        for cb in all_callbacks:
            try:
                if asyncio.iscoroutinefunction(cb):
                    tasks.append(asyncio.create_task(cb(payload)))
                else:
                    # Run synchronous callbacks in separate thread pool if needed
                    cb(payload)
            except Exception as e:
                logger.error(f"Failed to execute callback on event '{event_type}': {str(e)}")

        if tasks:
            # Gather tasks and run concurrently. Return exceptions rather than crashing main thread
            await asyncio.gather(*tasks, return_exceptions=True)

# Global Instance
event_dispatcher = EventDispatcher()
