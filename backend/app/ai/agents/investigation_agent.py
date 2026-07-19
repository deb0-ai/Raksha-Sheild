from typing import Dict, Any
from app.ai.llm.gemini import gemini_client
from app.ai.llm.prompts import INVESTIGATION_NOTES_PROMPT

class InvestigationAgent:
    async def build_investigation_blueprint(self, complaint_description: str) -> Dict[str, Any]:
        """
        Builds a case blueprint and action plan for case officers.
        """
        prompt = INVESTIGATION_NOTES_PROMPT.format(description=complaint_description)
        blueprint = await gemini_client.generate_response(prompt)
        
        return {
            "agent_name": "Case Blueprint Agent",
            "actionable_checklist": blueprint,
            "verification_status": "Assigned"
        }

investigation_agent = InvestigationAgent()
