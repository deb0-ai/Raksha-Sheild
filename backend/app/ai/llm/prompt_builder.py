from app.models.complaint import Complaint
from app.models.scam_analysis import ScamAnalysis
from app.ai.llm.investigation_prompt import INVESTIGATION_PROMPT_TEMPLATE, SYSTEM_PROMPT

class PromptBuilder:
    @staticmethod
    def build_investigation_prompt(complaint: Complaint, analysis: ScamAnalysis) -> str:
        """
        Substitutes variables inside prompt template based on DB model states.
        """
        # Convert keywords dict to a clean comma-separated string
        kw_list = analysis.keywords.get("detected", []) if isinstance(analysis.keywords, dict) else []
        keywords_str = ", ".join(kw_list) if kw_list else "None detected"

        # Safe coordinates formats
        lat = complaint.latitude if complaint.latitude is not None else "Unknown"
        lon = complaint.longitude if complaint.longitude is not None else "Unknown"

        # Populate prompt template
        return INVESTIGATION_PROMPT_TEMPLATE.format(
            case_number=complaint.case_number,
            incident_date=complaint.incident_date.isoformat() if complaint.incident_date else "Unknown",
            title=complaint.title,
            description=complaint.description,
            city=complaint.city,
            state=complaint.state,
            latitude=lat,
            longitude=lon,
            phone_number=complaint.phone_number or "Not Provided",
            email=complaint.email or "Not Provided",
            upi_id=complaint.upi_id or "Not Provided",
            bank_account=complaint.bank_account or "Not Provided",
            transaction_amount=complaint.transaction_amount or 0.0,
            scam_type=analysis.scam_type,
            fraud_category=analysis.scam_type,  # Categorical label
            risk_score=int(analysis.risk_score),
            keywords=keywords_str
        )
