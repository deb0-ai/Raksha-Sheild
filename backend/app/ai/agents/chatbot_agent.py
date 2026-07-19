from app.ai.llm.gemini import gemini_client

class ChatbotAgent:
    async def chat_interaction(self, user_message: str, chat_history: list = None) -> str:
        """
        Public interaction chat assistant. Returns fraud mitigation instructions.
        """
        system_context = (
            "You are Raksha Shield safety bot, an AI assistant dedicated to cyber safety public help. "
            "Suggest immediate steps if they are reporting a financial fraud (e.g. block bank account, dial 1930 portal). "
            "Keep advice precise, calming, and action-oriented. User message: "
        )
        
        prompt = f"{system_context}\n{user_message}"
        response = await gemini_client.generate_response(prompt)
        return response

chatbot_agent = ChatbotAgent()
