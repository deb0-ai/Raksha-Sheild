import logging
import uuid
import json
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from app.repositories.notification_repository import NotificationRepository
from app.services.websocket_manager import websocket_manager
from app.services.notification_formatter import NotificationFormatter
from app.models.notification import Notification

logger = logging.getLogger("raksha_shield.services.notification_service")

class NotificationService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = NotificationRepository(db)

    def list_user_notifications(
        self,
        user_id: uuid.UUID,
        unread_only: bool = False,
        skip: int = 0,
        limit: int = 100
    ) -> List[Notification]:
        return self.repo.list_by_user(user_id, unread_only=unread_only, skip=skip, limit=limit)

    def mark_as_read(self, notification_id: uuid.UUID, user_id: uuid.UUID) -> Optional[Notification]:
        return self.repo.mark_as_read(notification_id, user_id)

    def mark_all_read(self, user_id: uuid.UUID) -> int:
        return self.repo.mark_all_as_read(user_id)

    def delete_notification(self, notification_id: uuid.UUID, user_id: uuid.UUID) -> bool:
        return self.repo.delete_notification(notification_id, user_id)

    def create_and_push(
        self,
        user_id: uuid.UUID,
        title: str,
        message: str,
        msg_type: str,
        priority: str,
        complaint_id: Optional[uuid.UUID] = None
    ) -> Optional[Notification]:
        """
        Creates a notification entry in PostgreSQL and pushes it real-time over WebSocket.
        """
        try:
            # 1. Save to Database
            notification_data = {
                "user_id": user_id,
                "title": title,
                "message": message,
                "type": msg_type,
                "is_read": False,
                "priority": priority,
                "complaint_id": complaint_id
            }
            notification = self.repo.create(notification_data)
            logger.debug(f"Saved notification {notification.id} for User {user_id} in PostgreSQL.")

            # 2. Serialize for WebSocket
            from app.schemas.notification import NotificationResponse
            serialized = NotificationResponse.from_attributes(notification).model_dump()
            ws_message = {
                "event": "notification",
                "data": serialized
            }

            # 3. Push Unicast over WebSocket
            # Run in asyncio task to prevent blocking caller transaction
            import asyncio
            asyncio.create_task(websocket_manager.send_personal_message(ws_message, user_id))
            
            return notification
        except Exception as e:
            logger.error(f"Error creating/pushing notification: {str(e)}")
            return None

    # --- Async Event Observers Connection ---
    @staticmethod
    def handle_event_wrapper(db_session_factory):
        """
        Factory method to generate the event-handler callback with dynamic DB sessions.
        """
        async def handle_incoming_event(payload: Dict[str, Any]):
            event_type = payload.get("__event_type__", "generic")
            logger.info(f"Notification Service observer received event: {event_type}")

            # Extract event data
            formatted = NotificationFormatter.format_event(event_type, payload)
            if not formatted:
                return

            db = db_session_factory()
            try:
                service = NotificationService(db)
                recipient_id = formatted.get("user_id")

                # A. Private Recipient case
                if recipient_id:
                    # Save and unicast notification
                    service.create_and_push(
                        user_id=recipient_id,
                        title=formatted["title"],
                        message=formatted["message"],
                        msg_type=formatted["type"],
                        priority=formatted["priority"],
                        complaint_id=formatted["complaint_id"]
                    )

                # B. Role Multicasting for Officers (when complaint / risk / counterfeit occurs)
                ws_payload = {
                    "event": "notification",
                    "data": {
                        "id": str(uuid.uuid4()),
                        "user_id": str(recipient_id) if recipient_id else None,
                        "title": formatted["title"],
                        "message": formatted["message"],
                        "type": formatted["type"],
                        "priority": formatted["priority"],
                        "complaint_id": str(formatted["complaint_id"]) if formatted["complaint_id"] else None,
                        "is_read": False,
                        "created_at": datetime.now().isoformat()
                    }
                }

                if event_type in ["complaint.created", "complaint.critical_risk", "counterfeit.detected", "graph.link_detected"]:
                    # Multicast to all connected Police Officers and Administrators
                    import asyncio
                    asyncio.create_task(websocket_manager.send_role_message(ws_payload, "Police"))
                    asyncio.create_task(websocket_manager.send_role_message(ws_payload, "Admin"))

                # C. System-wide Broadcast
                elif event_type == "system.announcement":
                    import asyncio
                    asyncio.create_task(websocket_manager.broadcast(ws_payload))

            except Exception as e:
                logger.error(f"Error handling event callback: {str(e)}")
            finally:
                db.close()

        return handle_incoming_event

    @staticmethod
    def register_listeners(db_session_factory):
        """
        Subscribes the service observer wrapper to the global event dispatcher.
        """
        from app.services.event_dispatcher import event_dispatcher
        handler = NotificationService.handle_event_wrapper(db_session_factory)
        
        # Subscribe to all key fraud platform events
        event_types = [
            "complaint.created",
            "complaint.status_changed",
            "complaint.officer_assigned",
            "complaint.critical_risk",
            "investigation.completed",
            "counterfeit.detected",
            "graph.link_detected",
            "system.announcement"
        ]
        
        for et in event_types:
            # Inject event type into payload so formatter knows what to parse
            async def make_closure(et_name):
                async def wrapper(payload):
                    payload_copy = dict(payload)
                    payload_copy["__event_type__"] = et_name
                    await handler(payload_copy)
                return wrapper

            event_dispatcher.subscribe(et, make_closure(et))
            logger.info(f"Subscribed notification handler to event '{et}'")
