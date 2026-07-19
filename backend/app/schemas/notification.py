from pydantic import BaseModel, Field
import uuid
from datetime import datetime
from typing import Optional

class NotificationBase(BaseModel):
    title: str = Field(..., max_length=255, description="Notification header title")
    message: str = Field(..., max_length=500, description="Detailed notification message body")
    type: str = Field("Info", max_length=50, description="Notification type category (Info, Warning, Alert, Update)")
    priority: str = Field("Medium", description="Priority level: Low, Medium, High, Critical")
    complaint_id: Optional[uuid.UUID] = Field(None, description="Associated Complaint ID")

class NotificationCreate(NotificationBase):
    user_id: uuid.UUID = Field(..., description="Recipient user identifier")

class NotificationResponse(NotificationBase):
    id: uuid.UUID = Field(..., description="Unique notification ID")
    user_id: uuid.UUID = Field(..., description="Recipient user identifier")
    is_read: bool = Field(..., description="Read/Unread status flag")
    created_at: datetime = Field(..., description="Notification creation timestamp")

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "a4d5d31e-bfa4-4c12-9c12-32a225381aa9",
                "user_id": "e2f1837c-fba1-4c12-9c12-32a225381bb8",
                "title": "Critical Risk UPI Fraud Alert",
                "message": "A new critical risk UPI scam has been detected in your location. Avoid sending money to suspect account: test@ybl.",
                "type": "Alert",
                "priority": "Critical",
                "complaint_id": "b1b2b3b4-bfa1-4c12-9c12-32a225381cc9",
                "is_read": False,
                "created_at": "2026-07-17T19:50:00Z"
            }
        }

class NotificationReadUpdate(BaseModel):
    is_read: bool = Field(..., description="Set true to mark notification read, false for unread")

    class Config:
        json_schema_extra = {
            "example": {
                "is_read": True
            }
        }

class WSNotificationMessage(BaseModel):
    event: str = Field("notification", description="WebSocket event label name")
    data: NotificationResponse = Field(..., description="Inner notification data payload")

    class Config:
        json_schema_extra = {
            "example": {
                "event": "notification",
                "data": {
                    "id": "a4d5d31e-bfa4-4c12-9c12-32a225381aa9",
                    "user_id": "e2f1837c-fba1-4c12-9c12-32a225381bb8",
                    "title": "Officer Assigned",
                    "message": "Inspector R. Deshmukh has been assigned to your complaint RS-2026-00012.",
                    "type": "Update",
                    "priority": "Medium",
                    "complaint_id": "b1b2b3b4-bfa1-4c12-9c12-32a225381cc9",
                    "is_read": False,
                    "created_at": "2026-07-17T19:50:00Z"
                }
            }
        }
