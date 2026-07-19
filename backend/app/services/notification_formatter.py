import logging
from typing import Dict, Any, Optional
import uuid

logger = logging.getLogger("raksha_shield.services.notification_formatter")

class NotificationFormatter:
    @staticmethod
    def format_event(event_type: str, payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Translates raw event payloads into formatted notifications with structured fields:
        user_id, title, message, type, priority, and complaint_id.
        """
        try:
            # Defaults
            title = "Notification Update"
            message = ""
            msg_type = "Info"
            priority = "Medium"
            complaint_id = payload.get("complaint_id")
            # Recipient user: can be the citizen, assigned officer, or None for broadcasts
            recipient_user_id = payload.get("user_id")

            # 1. New Complaint Event
            if event_type == "complaint.created":
                title = "New Complaint Registered"
                case_no = payload.get("case_number", "N/A")
                category = payload.get("scam_category", "General Fraud")
                message = f"Your complaint {case_no} ({category}) has been successfully submitted."
                msg_type = "Info"
                
                # Escalates priority based on transaction amount
                amount = float(payload.get("transaction_amount", 0) or 0)
                if amount > 100000:
                    priority = "High"
                else:
                    priority = "Medium"

            # 2. Critical Risk Alert
            elif event_type == "complaint.critical_risk":
                title = "Critical Fraud Risk Flagged"
                case_no = payload.get("case_number", "N/A")
                score = payload.get("risk_score", 0.0)
                message = f"Critical risk indicators found on case {case_no}. Risk Score: {score:.0f}%. Immediate review required."
                msg_type = "Alert"
                priority = "Critical"

            # 3. AI Investigation Completed
            elif event_type == "investigation.completed":
                title = "AI Investigation Completed"
                case_no = payload.get("case_number", "N/A")
                message = f"AI investigation report compiled for complaint {case_no}. Recommendations are now viewable."
                msg_type = "Update"
                priority = "High"

            # 4. Counterfeit Currency Detected
            elif event_type == "counterfeit.detected":
                title = "Counterfeit Currency Warning"
                conf = float(payload.get("confidence", 0.0) or 0.0)
                message = f"Counterfeit currency detected during scan upload. Verification confidence: {conf * 100:.0f}%."
                msg_type = "Alert"
                priority = "High"

            # 5. Graph Relationship Detected
            elif event_type == "graph.link_detected":
                title = "Fraud Suspect Link Detected"
                val = payload.get("shared_value", "N/A")
                linked_cases = payload.get("linked_cases", 2)
                message = f"Suspect indicator '{val}' is linked to {linked_cases} separate cases in the intelligence graph."
                msg_type = "Alert"
                priority = "Critical"

            # 6. Officer Assignment
            elif event_type == "complaint.officer_assigned":
                title = "Investigating Officer Assigned"
                case_no = payload.get("case_number", "N/A")
                officer = payload.get("officer_name", "Officer")
                message = f"Officer {officer} has been assigned to investigate complaint {case_no}."
                msg_type = "Update"
                priority = "Medium"

            # 7. Complaint Status Changed
            elif event_type == "complaint.status_changed":
                title = "Complaint Status Updated"
                case_no = payload.get("case_number", "N/A")
                old_status = payload.get("old_status", "Pending")
                new_status = payload.get("new_status", "In Progress")
                message = f"Complaint {case_no} status changed from '{old_status}' to '{new_status}'."
                msg_type = "Update"
                priority = "Medium"

            # 8. System Announcement
            elif event_type == "system.announcement":
                title = "System Alert Announcement"
                message = payload.get("message", "Standard system notification update.")
                msg_type = "Info"
                priority = payload.get("priority", "Medium")

            else:
                logger.warning(f"Unrecognized event type: {event_type}")
                return None

            # Verify recipient user_id exists if not system broadcast
            if not recipient_user_id and event_type != "system.announcement":
                logger.debug(f"Event {event_type} lacks recipient user_id. Broadcast default active.")

            return {
                "user_id": uuid.UUID(str(recipient_user_id)) if recipient_user_id else None,
                "title": title,
                "message": message,
                "type": msg_type,
                "priority": priority,
                "complaint_id": uuid.UUID(str(complaint_id)) if complaint_id else None
            }

        except Exception as e:
            logger.error(f"Error formatting event payload for {event_type}: {str(e)}")
            return None
