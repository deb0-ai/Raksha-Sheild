from typing import Dict, Any
from app.ai.llm.gemini import gemini_client
from app.ai.llm.prompts import SCAM_ANALYSIS_PROMPT

class ScamAgent:
    async def analyze_incident(self, title: str, description: str, suspect_details: dict) -> Dict[str, Any]:
        """
        Uses Gemini to extract structural threat patterns and details of a fraud report.
        """
        prompt = SCAM_ANALYSIS_PROMPT.format(
            title=title,
            description=description,
            suspect_details=str(suspect_details)
        )
        
        analysis = await gemini_client.generate_response(prompt)
        return {
            "agent_name": "Scam Intelligence Agent",
            "findings": analysis,
            "confidence_score": 0.85
        }

scam_agent = ScamAgent()
