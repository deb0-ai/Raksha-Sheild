import logging
from sqlalchemy.orm import Session
from app.orchestrator.agent_registry import register_agent, BaseAgent

logger = logging.getLogger("raksha_shield.orchestrator.agents.complaint_agent")

@register_agent
class ComplaintAgent(BaseAgent):
    async def execute(self, context: dict, db: Session) -> dict:
        """
        Validates complaint parameters and returns confirmation tags.
        """
        complaint_id = context.get("complaint_id")
        case_no = context.get("case_number")
        
        logger.info(f"ComplaintAgent validating case: {case_no}")
        
        if not complaint_id:
            raise ValueError("Complaint validation failed: Missing complaint_id in context.")

        # Perform simple sanity validation on text content
        description = context.get("description", "")
        if len(description) < 10:
            logger.warning(f"Complaint description is unusually short: {len(description)} chars.")

        return {
            "complaint_validated": True,
            "validation_timestamp": str(context.get("workflow_id"))
        }
