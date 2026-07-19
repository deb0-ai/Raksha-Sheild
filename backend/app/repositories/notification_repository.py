import uuid
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy import select, update
from sqlalchemy.orm import Session
from app.repositories.base_repository import BaseRepository
from app.models.notification import Notification

class NotificationRepository(BaseRepository[Notification]):
    def __init__(self, db: Session):
        super().__init__(Notification, db)

    def list_by_user(
        self,
        user_id: uuid.UUID,
        unread_only: bool = False,
        skip: int = 0,
        limit: int = 100
    ) -> List[Notification]:
        """
        Lists notifications for a specific user, optionally filtering only unread ones.
        """
        statement = select(Notification).where(
            Notification.user_id == user_id,
            Notification.deleted_at == None
        )
        if unread_only:
            statement = statement.where(Notification.is_read == False)
        
        statement = statement.order_by(Notification.created_at.desc()).offset(skip).limit(limit)
        return list(self.db.execute(statement).scalars().all())

    def mark_as_read(self, notification_id: uuid.UUID, user_id: uuid.UUID) -> Optional[Notification]:
        """
        Marks a specific user notification as read.
        """
        stmt = select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == user_id,
            Notification.deleted_at == None
        )
        notification = self.db.execute(stmt).scalar_one_or_none()
        
        if notification:
            notification.is_read = True
            self.db.add(notification)
            self.db.commit()
            self.db.refresh(notification)
            return notification
        return None

    def mark_all_as_read(self, user_id: uuid.UUID) -> int:
        """
        Marks all active unread notifications of a user as read. Returns count updated.
        """
        stmt = (
            update(Notification)
            .where(
                Notification.user_id == user_id,
                Notification.is_read == False,
                Notification.deleted_at == None
            )
            .values(is_read=True)
        )
        result = self.db.execute(stmt)
        self.db.commit()
        return result.rowcount

    def delete_notification(self, notification_id: uuid.UUID, user_id: uuid.UUID) -> bool:
        """
        Performs a soft delete on a notification record, verifying ownership.
        """
        stmt = select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == user_id,
            Notification.deleted_at == None
        )
        notification = self.db.execute(stmt).scalar_one_or_none()
        
        if notification:
            notification.deleted_at = datetime.now(timezone.utc)
            self.db.add(notification)
            self.db.commit()
            return True
        return False
