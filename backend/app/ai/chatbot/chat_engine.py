import logging
try:
    from google import genai
    from google.genai import types as genai_types
    _GENAI_NEW = True
except ImportError:
    try:
        import google.generativeai as genai  # type: ignore
        _GENAI_NEW = False
    except ImportError:
        genai = None  # type: ignore
        _GENAI_NEW = False

import json
import time
from typing import Dict, Any, List, Optional
import uuid
from sqlalchemy.orm import Session

from app.core.config import settings
from app.ai.chatbot.safety_guard import safety_guard
from app.ai.chatbot.prompt_builder import prompt_builder, CHATBOT_SYSTEM_PROMPT
from app.ai.chatbot.conversation_manager import conversation_manager
from app.ai.chatbot.response_formatter import response_formatter
from app.repositories.complaint_repository import ComplaintRepository

logger = logging.getLogger("raksha_shield.ai.chatbot.chat_engine")

class ChatEngine:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model = None
        self._client = None

        if not genai:
            logger.warning("No Gemini SDK found. Fallback mock chatbot engine will be active.")
            return

        if self.api_key:
            try:
                if _GENAI_NEW:
                    self._client = genai.Client(api_key=self.api_key)
                    self.model = "gemini-1.5-flash"
                else:
                    genai.configure(api_key=self.api_key)  # type: ignore
                    self.model = genai.GenerativeModel(  # type: ignore
                        model_name="gemini-1.5-flash",
                        system_instruction=CHATBOT_SYSTEM_PROMPT
                    )
                logger.info("Gemini AI Chatbot model configured successfully using gemini-1.5-flash.")
            except Exception as e:
                logger.error(f"Failed to initialize Gemini AI model for Chatbot: {str(e)}")
                self.model = None
        else:
            logger.warning("GEMINI_API_KEY not found in config settings. Fallback mock chatbot engine is active.")

    def interact(
        self,
        db: Session,
        message: str,
        uploaded_text: Optional[str] = None,
        complaint_id: Optional[uuid.UUID] = None,
        conversation_id: Optional[uuid.UUID] = None
    ) -> Dict[str, Any]:
        """
        Main interface executing safety filter check, context gathering, LLM prompt execution, and format parsing.
        """
        # 1. Safety Guard input validation
        is_safe, safety_reason, fallback_payload = safety_guard.validate_message(message)
        if not is_safe and fallback_payload:
            logger.info(f"Safety guard triggered. Refusing query. Reason: {safety_reason}")
            # Format language key mapping since schemas look for 'language'
            return {
                "answer": fallback_payload["answer"],
                "confidence": fallback_payload["confidence"],
                "suggested_actions": fallback_payload["suggested_actions"],
                "suggested_next_questions": fallback_payload["suggested_next_questions"],
                "reference_category": fallback_payload["reference_category"],
                "language": "English"
            }

        # 2. Retrieve Multi-Turn Conversational Memory Context
        history = []
        if conversation_id:
            history = conversation_manager.get_formatted_history(db, conversation_id, limit_turns=5)

        # 3. Retrieve Complaint Context Details if linked
        complaint_context = None
        if complaint_id:
            try:
                complaint_repo = ComplaintRepository(db)
                complaint = complaint_repo.get_by_id(complaint_id)
                if complaint:
                    complaint_context = {
                        "case_number": complaint.case_number,
                        "scam_category": complaint.scam_category,
                        "status": complaint.status,
                        "risk_score": complaint.risk_score,
                        "city": complaint.city,
                        "state": complaint.state
                    }
            except Exception as e:
                logger.warning(f"Could not load complaint details for chatbot context: {str(e)}")

        # 4. Assemble the prompt payload
        prompt = prompt_builder.build_prompt(
            user_message=message,
            chat_history=history,
            uploaded_text=uploaded_text,
            complaint_context=complaint_context
        )

        # 5. Query the Gemini LLM
        raw_output = self._query_gemini(prompt)

        # 6. Parse and format JSON output
        formatted_report = response_formatter.format_response(raw_output)
        return formatted_report

    def _query_gemini(self, prompt: str) -> str:
        """
        Sends prompt to Gemini API with a retry protocol, or falls back to mock reports.
        """
        if not self.model:
            return self._get_mock_response(prompt)

        max_attempts = 3
        delay = 1.5
        for attempt in range(1, max_attempts + 1):
            try:
                if _GENAI_NEW and self._client:
                    response = self._client.models.generate_content(
                        model=self.model,
                        contents=[
                            genai_types.Part(text=CHATBOT_SYSTEM_PROMPT),
                            genai_types.Part(text=prompt),
                        ],
                        config=genai_types.GenerateContentConfig(
                            temperature=0.3,
                            response_mime_type="application/json"
                        )
                    )
                    text = response.text if hasattr(response, 'text') else None
                else:
                    response = self.model.generate_content(  # type: ignore
                        prompt,
                        generation_config=genai.GenerationConfig(  # type: ignore
                            temperature=0.3,
                            response_mime_type="application/json"
                        )
                    )
                    text = response.text if response else None

                if text:
                    return text
                raise ValueError("LLM returned empty generation response.")
            except Exception as e:
                logger.warning(f"Chatbot LLM API query attempt {attempt} failed: {str(e)}")
                if attempt == max_attempts:
                    logger.error("All chatbot LLM query attempts failed. Invoking mock response fallback.")
                    return self._get_mock_response(prompt)
                time.sleep(delay)
                delay *= 2.0

        return self._get_mock_response(prompt)

    def _get_mock_response(self, prompt: str) -> str:
        """
        Produces a high-fidelity fallback mock response if the Google LLM is offline or unlicensed.
        It detects the query category offline and responds accordingly.
        """
        prompt_lower = prompt.lower()
        
        # Heuristics to mock suitable categories
        if "arrest" in prompt_lower or "police" in prompt_lower or "customs" in prompt_lower:
            mock = {
                "answer": (
                    "This is a suspicious scam query. Note that police officers, customs officials, "
                    "or government departments will never call you on WhatsApp, threaten you with 'digital arrest', "
                    "or demand money to settle cases. Do not share your Aadhaar, bank credentials, or install tracking apps."
                ),
                "confidence": 0.88,
                "suggested_actions": [
                    "Disconnect the call immediately.",
                    "Do NOT pay any money or share OTPs.",
                    "Report this caller to 1930 or National Cyber Crime Portal."
                ],
                "suggested_next_questions": [
                    "What is a Digital Arrest Scam?",
                    "How do I file a police report for WhatsApp threats?"
                ],
                "reference_category": "Digital Arrest Scam",
                "detected_language": "English"
            }
        elif "upi" in prompt_lower or "payment" in prompt_lower or "bank" in prompt_lower:
            mock = {
                "answer": (
                    "If you have lost money to a fraudulent UPI transaction, notify your bank immediately "
                    "within the 'golden hour' (first 2 hours) to increase the chances of freezing the funds. "
                    "Raise a dispute on your UPI app and file a complaint on cybercrime.gov.in."
                ),
                "confidence": 0.90,
                "suggested_actions": [
                    "Call your bank nodal officer immediately to freeze transaction channels.",
                    "Report the transaction hash on cybercrime.gov.in.",
                    "Block the recipient UPI ID on your payment app."
                ],
                "suggested_next_questions": [
                    "How do I trace my lost money?",
                    "What is the golden hour in UPI fraud?"
                ],
                "reference_category": "UPI Fraud",
                "detected_language": "English"
            }
        else:
            mock = {
                "answer": (
                    "For your cyber safety, never click on unsolicited web links, download unverified APK files, "
                    "or share bank account passwords or OTPs with anyone claiming to represent support teams. "
                    "Always verify details directly from bank official websites."
                ),
                "confidence": 0.85,
                "suggested_actions": [
                    "Do NOT click on unsolicited SMS/Email links.",
                    "Enable two-factor authentication on all social media and banking accounts."
                ],
                "suggested_next_questions": [
                    "How can I check if a web link is safe?",
                    "Where do I register online scam complaints?"
                ],
                "reference_category": "Cyber Safety Advice",
                "detected_language": "English"
            }

        return json.dumps(mock)

chat_engine = ChatEngine()
