from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.schemas.chatbot import ChatRequest, ChatResponse, ConversationResponse
from app.services.chatbot_service import ChatbotService
from app.dependencies.auth import get_current_user
from app.models.user import User
import uuid
from typing import List

router = APIRouter(prefix="/chatbot", tags=["AI Safety Bot"])

@router.post(
    "/chat",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
    summary="Chat with Citizen AI Safety Assistant",
    description=(
        "Interact with the multilingual cyber safety assistant. "
        "Allows attachments of suspicious message text, optional linking to complaints, "
        "and tracks conversation history using `conversation_id`."
    )
)
def chat_interaction(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = ChatbotService(db)
    return service.process_chat(
        current_user=current_user,
        message=payload.message,
        uploaded_text=payload.uploaded_text,
        complaint_id=payload.complaint_id,
        conversation_id=payload.conversation_id
    )


@router.get(
    "/history",
    response_model=List[ConversationResponse],
    summary="List User Conversation Sessions",
    description="Retrieve a list of all active (non-deleted) chatbot conversation sessions for the current user."
)
def get_user_conversations(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = ChatbotService(db)
    return service.list_user_conversations(current_user=current_user, skip=skip, limit=limit)


@router.get(
    "/history/{conversation_id}",
    response_model=ConversationResponse,
    summary="Get Conversation Transcript Details",
    description="Retrieve a single conversation thread including all its messages."
)
def get_conversation_transcript(
    conversation_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = ChatbotService(db)
    return service.get_conversation_transcript(conversation_id=conversation_id, current_user=current_user)


@router.delete(
    "/history/{conversation_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete Conversation Thread",
    description="Soft-deletes a specific conversation thread and all its child dialogue exchanges."
)
def delete_conversation(
    conversation_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = ChatbotService(db)
    service.delete_conversation_session(conversation_id=conversation_id, current_user=current_user)
    return status.HTTP_204_NO_CONTENT
