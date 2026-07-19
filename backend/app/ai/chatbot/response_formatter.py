import json
import logging
import re
from typing import Dict, Any

logger = logging.getLogger("raksha_shield.ai.chatbot.response_formatter")

class ResponseFormatter:
    def format_response(self, raw_text: str, default_language: str = "English") -> Dict[str, Any]:
        """
        Parses and formats raw JSON output from the Gemini LLM.
        Strips markdown code blocks if present and falls back gracefully to a structured format on failure.
        """
        try:
            # 1. Clean up any markdown code block wrappers (e.g. ```json ... ```)
            cleaned = raw_text.strip()
            # Remove ```json at the start and ``` at the end
            cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
            cleaned = re.sub(r"\s*```$", "", cleaned)
            cleaned = cleaned.strip()

            # 2. Parse JSON
            data = json.loads(cleaned)
            
            # 3. Extract and validate parameters
            answer = data.get("answer", "").strip()
            confidence = data.get("confidence", 0.85)
            suggested_actions = data.get("suggested_actions", [])
            suggested_next_questions = data.get("suggested_next_questions", [])
            reference_category = data.get("reference_category", "Cyber Safety")
            language = data.get("detected_language", default_language).strip()

            # Verify arrays are lists
            if not isinstance(suggested_actions, list):
                suggested_actions = [str(suggested_actions)] if suggested_actions else []
            if not isinstance(suggested_next_questions, list):
                suggested_next_questions = [str(suggested_next_questions)] if suggested_next_questions else []

            # Basic fallback check if answer is empty
            if not answer:
                raise ValueError("JSON response missing 'answer' string.")

            return {
                "answer": answer,
                "confidence": float(confidence),
                "suggested_actions": [str(a) for a in suggested_actions],
                "suggested_next_questions": [str(q) for q in suggested_next_questions],
                "reference_category": str(reference_category),
                "language": language
            }

        except Exception as e:
            logger.error(f"Failed to parse LLM chatbot JSON output: {str(e)}. Raw text: {raw_text}")
            
            # Attempt to extract text directly if it is not valid JSON
            fallback_answer = raw_text
            if "{" in raw_text:
                fallback_answer = "I apologize, but I encountered a processing error while formatting the safety advice. Please rephrase your query."

            return {
                "answer": fallback_answer,
                "confidence": 0.50,
                "suggested_actions": ["Block suspicious sender", "Report to Helpline 1930"],
                "suggested_next_questions": ["What are immediate steps to protect my account?"],
                "reference_category": "System Fallback",
                "language": default_language
            }

response_formatter = ResponseFormatter()
