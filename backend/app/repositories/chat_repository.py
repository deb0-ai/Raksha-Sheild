import uuid
from datetime import datetime, timezone
from typing import List, Optional
from sqlalchemy import select, update
from sqlalchemy.orm import Session, selectinload
from app.repositories.base_repository import BaseRepository
from app.models.chat import ChatConversation, ChatMessage

class ChatRepository(BaseRepository[ChatConversation]):
    def __init__(self, db: Session):
        super().__init__(ChatConversation, db)

    def create_conversation(self, user_id: uuid.UUID, title: str) -> ChatConversation:
        """
        Creates a new conversation thread session.
        """
        conversation_data = {
            "user_id": user_id,
            "title": title
        }
        return self.create(conversation_data)

    def get_conversation_with_messages(
        self,
        conversation_id: uuid.UUID,
        include_deleted: bool = False
    ) -> Optional[ChatConversation]:
        """
        Retrieves a conversation along with its chronological messages list.
        """
        statement = (
            select(ChatConversation)
            .options(
                selectinload(
                    ChatConversation.messages.and_(ChatMessage.deleted_at == None)
                )
            )
            .where(ChatConversation.id == conversation_id)
        )
        
        if not include_deleted:
            statement = statement.where(ChatConversation.deleted_at == None)
            
        return self.db.execute(statement).scalar_one_or_none()

    def add_message_entry(
        self,
        conversation_id: uuid.UUID,
        prompt: str,
        response: str,
        language: str,
        confidence: float,
        suggested_actions: list,
        next_questions: list,
        reference_category: Optional[str] = None
    ) -> ChatMessage:
        """
        Appends a message entry to an active conversation session.
        """
        message_record = ChatMessage(
            conversation_id=conversation_id,
            prompt=prompt,
            response=response,
            language=language,
            confidence=confidence,
            suggested_actions=suggested_actions,
            next_questions=next_questions,
            reference_category=reference_category
        )
        self.db.add(message_record)
        
        # Touch parent conversation's updated_at timestamp
        conversation = self.get_by_id(conversation_id)
        if conversation:
            conversation.updated_at = datetime.now(timezone.utc)
            self.db.add(conversation)

        self.db.commit()
        self.db.refresh(message_record)
        return message_record

    def list_active_conversations(
        self,
        user_id: uuid.UUID,
        skip: int = 0,
        limit: int = 100
    ) -> List[ChatConversation]:
        """
        Retrieves user's active (non-deleted) conversation sessions.
        """
        statement = (
            select(ChatConversation)
            .where(ChatConversation.user_id == user_id, ChatConversation.deleted_at == None)
            .order_by(ChatConversation.updated_at.desc())
            .offset(skip)
            .limit(limit)
        )
        return list(self.db.execute(statement).scalars().all())

    def soft_delete_conversation(self, conversation_id: uuid.UUID, user_id: uuid.UUID) -> bool:
        """
        Performs a soft delete on a conversation and all its child messages.
        Returns True if successful, False if conversation does not exist or unauthorized.
        """
        conversation = self.get_by_id(conversation_id)
        if not conversation or conversation.user_id != user_id:
            return False

        now = datetime.now(timezone.utc)
        
        # 1. Soft delete the conversation record
        conversation.deleted_at = now
        self.db.add(conversation)

        # 2. Cascading soft delete child messages
        msg_statement = (
            update(ChatMessage)
            .where(ChatMessage.conversation_id == conversation_id, ChatMessage.deleted_at == None)
            .values(deleted_at=now)
        )
        self.db.execute(msg_statement)
        
        self.db.commit()
        return True
