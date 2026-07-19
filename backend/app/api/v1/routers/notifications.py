from fastapi import APIRouter, Depends, status, Response
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.database.session import get_db
from app.schemas.notification import NotificationResponse, NotificationReadUpdate
from app.services.notification_service import NotificationService
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.models.notification import Notification
from app.utils.exceptions import NotFoundException

import uuid
from typing import List

router = APIRouter(prefix="/notifications", tags=["Notifications Alert Panel"])

@router.get(
    "",
    response_model=List[NotificationResponse],
    summary="Get User Notifications History",
    description="Returns a paginated list of all active (non-deleted) notifications for the authenticated user, sorted by date descending."
)
def get_notifications(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = NotificationService(db)
    return service.list_user_notifications(user_id=current_user.id, unread_only=False, skip=skip, limit=limit)


@router.get(
    "/unread",
    response_model=List[NotificationResponse],
    summary="Get Unread Notifications List",
    description="Retrieve only the unread notifications list for the logged-in citizen/officer."
)
def get_unread_notifications(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = NotificationService(db)
    return service.list_user_notifications(user_id=current_user.id, unread_only=True, skip=skip, limit=limit)


@router.patch(
    "/{notification_id}/read",
    response_model=NotificationResponse,
    summary="Mark Notification as Read",
    description="Updates the is_read status of the given notification to true. Enforces recipient ownership."
)
def mark_notification_as_read(
    notification_id: uuid.UUID,
    payload: NotificationReadUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = NotificationService(db)
    if payload.is_read:
        notification = service.mark_as_read(notification_id, current_user.id)
    else:
        # Revert to unread if requested
        stmt = select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == current_user.id,
            Notification.deleted_at == None
        )
        notification = db.execute(stmt).scalar_one_or_none()
        if notification:
            notification.is_read = False
            db.add(notification)
            db.commit()
            db.refresh(notification)
            
    if not notification:
        raise NotFoundException(detail="Notification not found or access denied.")
    return notification


@router.delete(
    "/{notification_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete Notification Entry",
    description="Soft-deletes a single notification. Enforces recipient ownership."
)
def delete_notification(
    notification_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = NotificationService(db)
    success = service.delete_notification(notification_id, current_user.id)
    if not success:
        raise NotFoundException(detail="Notification not found or access denied.")
    return Response(status_code=status.HTTP_204_NO_CONTENT)
