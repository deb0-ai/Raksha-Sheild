from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
import uuid

class ChatRequest(BaseModel):
    message: str = Field(..., description="The user's query or message to the chatbot")
    uploaded_text: Optional[str] = Field(None, description="Optional text content parsed from files (e.g. suspicious SMS, email, etc.)")
    complaint_id: Optional[uuid.UUID] = Field(None, description="Optional complaint UUID to provide context-aware safety advice")
    conversation_id: Optional[uuid.UUID] = Field(None, description="UUID of existing conversation thread for multi-turn chat memory")

    class Config:
        json_schema_extra = {
            "example": {
                "message": "I received an urgent message saying my bank account will be blocked if I don't click this link. What should I do?",
                "uploaded_text": "URgent alert: YOur SBI account is block. Please update KYC immediately at http://sbi-secure-update.net/login.php",
                "complaint_id": None,
                "conversation_id": None
            }
        }

class ChatResponse(BaseModel):
    answer: str = Field(..., description="The AI safety bot's reply in the user's language")
    confidence: float = Field(..., description="Engine confidence level [0.0, 1.0]")
    suggested_actions: List[str] = Field(default_list=[], description="List of immediate recommended mitigation steps")
    suggested_next_questions: List[str] = Field(default_list=[], description="Suggested next questions the user can ask")
    reference_category: Optional[str] = Field(None, description="Scam category reference (e.g. UPI Fraud, Phishing)")
    conversation_id: uuid.UUID = Field(..., description="Conversation UUID thread identifier")

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "answer": "This is a phishing attempt. Banks never ask for sensitive updates via links or SMS. Please do not click the link.",
                "confidence": 0.95,
                "suggested_actions": [
                    "Do NOT click the link http://sbi-secure-update.net/login.php.",
                    "Block the sender's phone number immediately.",
                    "Report this SMS to the National Cyber Crime Portal (1930) or cybercrime.gov.in."
                ],
                "suggested_next_questions": [
                    "How can I report a phishing website?",
                    "What should I do if I already clicked the link?"
                ],
                "reference_category": "Phishing",
                "conversation_id": "893c5da2-f41e-450a-81a1-90a2a4b8df22"
            }
        }

class MessageResponse(BaseModel):
    id: uuid.UUID
    prompt: str
    response: str
    language: str
    confidence: float
    suggested_actions: List[str]
    next_questions: List[str] = Field(alias="suggested_next_questions")
    reference_category: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
        populate_by_name = True

    # Custom serializer to map next_questions to suggested_next_questions if stored differently
    @classmethod
    def from_orm(cls, obj: Any) -> "MessageResponse":
        # Handle field alias mappings manually if using ORM from_attributes
        data = {
            "id": obj.id,
            "prompt": obj.prompt,
            "response": obj.response,
            "language": obj.language,
            "confidence": obj.confidence,
            "suggested_actions": obj.suggested_actions,
            "suggested_next_questions": obj.next_questions,
            "reference_category": obj.reference_category,
            "created_at": obj.created_at
        }
        return cls(**data)

class ConversationResponse(BaseModel):
    id: uuid.UUID
    title: str
    created_at: datetime
    updated_at: datetime
    messages: Optional[List[MessageResponse]] = None

    class Config:
        from_attributes = True
