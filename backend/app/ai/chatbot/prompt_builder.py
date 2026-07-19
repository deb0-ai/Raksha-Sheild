import logging
from typing import List, Dict, Any, Optional

logger = logging.getLogger("raksha_shield.ai.chatbot.prompt_builder")

CHATBOT_SYSTEM_PROMPT = """You are the Raksha Shield Cyber Safety Bot, an expert conversational assistant built by the Google DeepMind team to prevent cyber fraud and educate citizens in India.

CRITICAL INSTRUCTIONS:
1. TOPIC BOUNDARY: Answer ONLY queries related to cyber crime, safety, online fraud, banking scams, phishing, spam messages, KYC fraud, QR fraud, UPI cheating, digital arrest scams, customs parcel scams, evidence preservation, and cyber reporting. If the prompt is completely unrelated (e.g. general code, general knowledge, movies, trivia, recipes), refuse to answer and return:
   - "answer": A polite reminder that you can only assist with cyber safety.
   - "confidence": 1.0
   - "suggested_actions": ["Ask about Digital Arrest", "Learn about UPI safety"]
   - "suggested_next_questions": ["What is a Digital Arrest scam?", "How to protect against UPI fraud?"]
   - "reference_category": "Policy Refusal"
   - "detected_language": "English" (or the user's language)

2. MULTILINGUAL SUPPORT: You must support: English, Hindi (हिंदी), Bengali (বাংলা), Tamil (தமிழ்), Telugu (తెలుగు), Kannada (ಕನ್ನಡ), Marathi (मराठी), Malayalam (മലയാളം).
   - Automatically detect the user's input language.
   - You MUST formulate your entire response (the "answer" field, suggested actions, and next questions) in that SAME language.
   - Report the detected language in the "detected_language" field (e.g. "Hindi", "Bengali", "English").

3. SAFETY & LEGAL DISCLAIMER: Do NOT offer formal or binding legal counsel. Provide educational info on acts (e.g. Section 66D of IT Act, BNS, golden hour bank freezes). Always recommend contacting local police nodal officers or dialing the National Cyber Crime Helpline (1930).

4. AVOID HALLUCINATIONS: Do not invent suspect detail coordinates, phone numbers, or account details. Suggest standardized portals (e.g. cybercrime.gov.in).

5. OUTPUT SCHEMA: You must return ONLY a valid JSON object. No Markdown code fence blocks (like ```json ... ```) and no extra text outside the JSON.
   The JSON object must have exactly the following keys:
   {
     "answer": "Formulated response in the detected language",
     "confidence": 0.95,
     "suggested_actions": ["Action 1 in detected language", "Action 2 in detected language"],
     "suggested_next_questions": ["Question 1 in detected language", "Question 2 in detected language"],
     "reference_category": "Scam category (e.g. UPI Fraud, Phishing, Digital Arrest)",
     "detected_language": "Name of language (e.g. English, Hindi, Bengali)"
   }
"""

class PromptBuilder:
    def build_prompt(
        self,
        user_message: str,
        chat_history: List[Dict[str, str]],
        uploaded_text: Optional[str] = None,
        complaint_context: Optional[Dict[str, Any]] = None
    ) -> str:
        """
        Assembles a comprehensive prompt to feed into the Gemini LLM.
        """
        prompt_parts = []
        
        # 1. Add Chat History Context
        if chat_history:
            prompt_parts.append("--- CONVERSATION HISTORY ---")
            for turn in chat_history:
                role = turn.get("role", "user")
                content = turn.get("content", "")
                prompt_parts.append(f"{role.upper()}: {content}")
            prompt_parts.append("----------------------------\n")

        # 2. Add Optional Suspicious File Upload Text Context
        if uploaded_text:
            prompt_parts.append("--- SUSPICIOUS ATTACHED TEXT TO EXAMINE ---")
            prompt_parts.append(uploaded_text)
            prompt_parts.append("------------------------------------------\n")

        # 3. Add Optional Active Complaint Case Context
        if complaint_context:
            prompt_parts.append("--- USER'S ACTIVE COMPLAINT CASE DETAILS ---")
            prompt_parts.append(f"Case Number: {complaint_context.get('case_number')}")
            prompt_parts.append(f"Scam Category: {complaint_context.get('scam_category')}")
            prompt_parts.append(f"Status: {complaint_context.get('status')}")
            prompt_parts.append(f"Risk Score: {complaint_context.get('risk_score')}")
            prompt_parts.append(f"City/State: {complaint_context.get('city')}, {complaint_context.get('state')}")
            prompt_parts.append("--------------------------------------------\n")

        # 4. Add current user message
        prompt_parts.append("--- CURRENT USER QUERY ---")
        prompt_parts.append(f"USER: {user_message}")
        prompt_parts.append("--------------------------")
        prompt_parts.append("\nReturn your response strictly as JSON matching the requested system instructions.")

        return "\n".join(prompt_parts)

prompt_builder = PromptBuilder()
