import time
import json
import logging
from typing import Optional, Dict, Any
try:
    from google import genai
    from google.genai import types as genai_types
    _GENAI_NEW = True
except ImportError:
    # Fallback to legacy SDK if new SDK not installed
    try:
        import google.generativeai as genai  # type: ignore
        _GENAI_NEW = False
    except ImportError:
        genai = None  # type: ignore
        _GENAI_NEW = False

from app.core.config import settings
from app.ai.llm.investigation_prompt import SYSTEM_PROMPT

logger = logging.getLogger("raksha_shield.ai.gemini_client")

class GeminiClient:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model = None
        self._client = None

        if not genai:
            logger.warning("No Gemini SDK found. Fallback mock engine will be active.")
            return

        if self.api_key:
            try:
                if _GENAI_NEW:
                    self._client = genai.Client(api_key=self.api_key)
                    self.model = "gemini-1.5-pro"
                else:
                    genai.configure(api_key=self.api_key)  # type: ignore
                    self.model = genai.GenerativeModel(  # type: ignore
                        model_name="gemini-1.5-pro",
                        system_instruction=SYSTEM_PROMPT
                    )
                logger.info("Gemini AI Investigation model configured successfully.")
            except Exception as e:
                logger.error(f"Failed to initialize Gemini AI: {str(e)}")
                self.model = None
        else:
            logger.warning("GEMINI_API_KEY not found in environment. Fallback mock engine will be active.")

    def generate_investigation(self, prompt: str) -> str:
        """
        Queries Gemini API with retry mechanism and fallback safety wrappers.
        """
        if not self.model:
            logger.info("Using mock engine for investigation analysis.")
            return self._generate_mock_investigation(prompt)

        # Retry configuration: 3 attempts
        max_attempts = 3
        delay = 2.0
        
        for attempt in range(1, max_attempts + 1):
            try:
                if _GENAI_NEW and self._client:
                    response = self._client.models.generate_content(
                        model=self.model,
                        contents=[
                            genai_types.Part(text=SYSTEM_PROMPT),
                            genai_types.Part(text=prompt),
                        ],
                        config=genai_types.GenerateContentConfig(
                            temperature=0.2,
                            response_mime_type="application/json"
                        )
                    )
                    text = response.text if hasattr(response, 'text') else None
                else:
                    response = self.model.generate_content(  # type: ignore
                        prompt,
                        generation_config=genai.GenerationConfig(  # type: ignore
                            temperature=0.2,
                            response_mime_type="application/json"
                        )
                    )
                    text = response.text if response else None

                if text:
                    return text
                raise ValueError("Received empty text response from Gemini API")
            except Exception as e:
                logger.warning(f"Gemini API request attempt {attempt} failed: {str(e)}")
                if attempt == max_attempts:
                    logger.error("All Gemini API investigation query attempts exhausted. Invoking fallback mock report.")
                    return self._generate_mock_investigation(prompt)
                time.sleep(delay)
                delay *= 2.0

        return self._generate_mock_investigation(prompt)

    def _generate_mock_investigation(self, prompt: str) -> str:
        """
        Returns a high-fidelity mock investigation JSON if the API key is not present or offline.
        """
        mock_data = {
            "scam_summary": "The incident details point to a structured social engineering trick. The suspect impersonated a courier executive, claiming illegal goods were shipped in the victim's name.",
            "fraud_pattern": "Uses urgency and threats of digital arrest to force panic transactions into money-mule accounts.",
            "suspicious_indicators": [
                "Demanded panic payments via remote phone screening.",
                "Impersonated a customs officer without official paperwork."
            ],
            "victim_advice": [
                "Initiate immediate payment dispute with your bank within the golden hour.",
                "Freeze target UPI IDs and block suspect phone numbers."
            ],
            "police_recommendation": [
                "Track the beneficiary bank account numbers and query associated KYC logs.",
                "Perform cell tower analysis on suspect phone number footprints."
            ],
            "immediate_next_steps": [
                "Report the incident transaction hashes to cybercrime.gov.in immediately.",
                "File a formal written complaint with bank nodal officers."
            ],
            "suggested_digital_evidence": [
                "WhatsApp chat history screenshots.",
                "UPI payment receipt transaction transaction hashes.",
                "Audio recordings of caller voice notes."
            ],
            "potential_laws": [
                "Section 66D of Information Technology Act (Cheating by personation).",
                "Section 318(4) of BNS / Section 420 of IPC (Cheating and dishonestly inducing delivery of property)."
            ],
            "case_severity": "High",
            "confidence_level": 0.85
        }
        return json.dumps(mock_data)

gemini_client = GeminiClient()
