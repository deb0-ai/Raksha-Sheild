import logging
import uuid
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from app.repositories.chat_repository import ChatRepository
from app.ai.chatbot.chat_engine import chat_engine
from app.models.chat import ChatConversation, ChatMessage
from app.models.user import User
from app.utils.exceptions import NotFoundException, ForbiddenException, APIException

logger = logging.getLogger("raksha_shield.services.chatbot_service")

class ChatbotService:
    def __init__(self, db: Session):
        self.db = db
        self.chat_repo = ChatRepository(db)

    def process_chat(
        self,
        current_user: User,
        message: str,
        uploaded_text: Optional[str] = None,
        complaint_id: Optional[uuid.UUID] = None,
        conversation_id: Optional[uuid.UUID] = None
    ) -> Dict[str, Any]:
        """
        Processes a chat interaction. Sets up conversation threads, queries the chat engine,
        records prompts and responses in SQL, and returns schemas format.
        """
        active_conversation_id = conversation_id

        # 1. Resolve or Initialize Conversation Thread
        if active_conversation_id:
            # Continue existing conversation thread
            conversation = self.chat_repo.get_by_id(active_conversation_id)
            if not conversation:
                raise NotFoundException(detail="Conversation thread not found.")
            if conversation.user_id != current_user.id:
                raise ForbiddenException(detail="You do not have access permission to this conversation thread.")
        else:
            # Start new conversation session. Generate summary title from prompt
            title = message.strip()
            if len(title) > 40:
                title = title[:37] + "..."
            title = title.capitalize()

            conversation = self.chat_repo.create_conversation(
                user_id=current_user.id,
                title=title
            )
            active_conversation_id = conversation.id
            logger.info(f"Initialized new chatbot conversation {active_conversation_id} for User {current_user.id}")

        # 2. Query Chat AI Engine
        logger.info(f"Routing query to ChatEngine. Conversation: {active_conversation_id}")
        ai_response = chat_engine.interact(
            db=self.db,
            message=message,
            uploaded_text=uploaded_text,
            complaint_id=complaint_id,
            conversation_id=active_conversation_id
        )

        # 3. Log Prompt & Response to PostgreSQL Chat History
        # Combine user message and uploaded text as user prompt for transparency
        full_prompt = message
        if uploaded_text:
            full_prompt += f"\n[Attached Text]: {uploaded_text}"

        self.chat_repo.add_message_entry(
            conversation_id=active_conversation_id,
            prompt=full_prompt,
            response=ai_response["answer"],
            language=ai_response["language"],
            confidence=ai_response["confidence"],
            suggested_actions=ai_response["suggested_actions"],
            next_questions=ai_response["suggested_next_questions"],
            reference_category=ai_response["reference_category"]
        )

        # 4. Formulate Response Payload
        return {
            "answer": ai_response["answer"],
            "confidence": ai_response["confidence"],
            "suggested_actions": ai_response["suggested_actions"],
            "suggested_next_questions": ai_response["suggested_next_questions"],
            "reference_category": ai_response["reference_category"],
            "conversation_id": active_conversation_id
        }

    def get_conversation_transcript(self, conversation_id: uuid.UUID, current_user: User) -> ChatConversation:
        """
        Retrieves full chat transcript for a single conversation session.
        Enforces user ownership.
        """
        conversation = self.chat_repo.get_conversation_with_messages(conversation_id)
        if not conversation:
            raise NotFoundException(detail="Conversation thread not found.")
        if conversation.user_id != current_user.id:
            raise ForbiddenException(detail="You do not have access permission to this conversation thread.")
        return conversation

    def list_user_conversations(self, current_user: User, skip: int = 0, limit: int = 100) -> List[ChatConversation]:
        """
        Lists all active conversation sessions for the logged-in citizen.
        """
        return self.chat_repo.list_active_conversations(
            user_id=current_user.id,
            skip=skip,
            limit=limit
        )

    def delete_conversation_session(self, conversation_id: uuid.UUID, current_user: User) -> None:
        """
        Soft-deletes a conversation thread and its associated message items.
        """
        success = self.chat_repo.soft_delete_conversation(conversation_id, current_user.id)
        if not success:
            raise NotFoundException(detail="Conversation thread not found or access denied.")
        logger.info(f"Soft deleted chatbot conversation thread {conversation_id} for User {current_user.id}")
