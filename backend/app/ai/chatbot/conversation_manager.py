import logging
import uuid
from typing import List, Dict
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.chat import ChatMessage

logger = logging.getLogger("raksha_shield.ai.chatbot.conversation_manager")

class ConversationManager:
    def get_formatted_history(
        self,
        db: Session,
        conversation_id: uuid.UUID,
        limit_turns: int = 5
    ) -> List[Dict[str, str]]:
        """
        Retrieves the last N messages of a conversation thread and formats them
        for LLM conversational context (alternating user and model roles).
        """
        try:
            # Query messages sorted by created_at in ascending order (chronological)
            # Limit is limit_turns * 2 since 1 turn = 1 user prompt + 1 model response
            limit_messages = limit_turns * 2
            
            statement = (
                select(ChatMessage)
                .where(ChatMessage.conversation_id == conversation_id, ChatMessage.deleted_at == None)
                .order_by(ChatMessage.created_at.desc())
                .limit(limit_messages)
            )
            
            messages = list(db.execute(statement).scalars().all())
            
            # Since we fetched with DESC order (last first), reverse it to get chronological order
            messages.reverse()
            
            formatted_history = []
            for msg in messages:
                formatted_history.append({"role": "user", "content": msg.prompt})
                formatted_history.append({"role": "model", "content": msg.response})
                
            return formatted_history
            
        except Exception as e:
            logger.error(f"Failed to fetch conversation history for ID {conversation_id}: {str(e)}")
            return []

conversation_manager = ConversationManager()
