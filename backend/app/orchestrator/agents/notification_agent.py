import logging
import uuid
from sqlalchemy.orm import Session
from app.orchestrator.agent_registry import register_agent, BaseAgent
from app.orchestrator.event_bus import EventBus

logger = logging.getLogger("raksha_shield.orchestrator.agents.notification_agent")

@register_agent
class NotificationAgent(BaseAgent):
    async def execute(self, context: dict, db: Session) -> dict:
        """
        Publishes structured events to the EventBus based on the completed outputs of preceding agents.
        This triggers real-time WebSocket frames to active citizens/officers automatically.
        """
        logger.info("NotificationAgent evaluating triggers to publish events...")

        user_id = context.get("user_id")
        complaint_id = context.get("complaint_id")
        case_no = context.get("case_number", "N/A")
        
        # 1. Base Complaint Filed Event
        if context.get("complaint_validated"):
            await EventBus.publish("complaint.created", {
                "user_id": user_id,
                "complaint_id": complaint_id,
                "case_number": case_no,
                "scam_category": context.get("scam_category", "UPI Fraud"),
                "transaction_amount": context.get("transaction_amount", 0.0)
            })

        # 2. Critical Risk Escalation Alert
        risk = float(context.get("risk_score", 0.0))
        if risk >= 86.0:
            await EventBus.publish("complaint.critical_risk", {
                "user_id": user_id,
                "complaint_id": complaint_id,
                "case_number": case_no,
                "risk_score": risk
            })

        # 3. Counterfeit currency scans
        pred = context.get("banknote_prediction")
        if pred == "Counterfeit":
            await EventBus.publish("counterfeit.detected", {
                "user_id": user_id,
                "scan_id": str(uuid.uuid4()),
                "confidence": context.get("banknote_confidence", 0.94)
            })

        # 4. Graph linkages found
        links = context.get("linked_indicators", [])
        for link in links:
            # If links are highly dense (e.g. linked cases > 1)
            if link["linked_cases"] > 1:
                await EventBus.publish("graph.link_detected", {
                    "user_id": user_id,
                    "complaint_id": complaint_id,
                    "shared_value": link["value"],
                    "linked_cases": link["linked_cases"]
                })

        return {
            "notifications_dispatched": True,
            "notification_agent_completed": True
        }
