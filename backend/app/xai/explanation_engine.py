import logging
import uuid
import json
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.complaint import Complaint
from app.models.scam_analysis import ScamAnalysis
from app.models.xai import AIExplanation
from app.xai.feature_importance import FeatureImportanceAnalyzer
from app.xai.confidence_analyzer import ConfidenceAnalyzer
from app.xai.evidence_mapper import EvidenceMapper
from app.utils.exceptions import NotFoundException

logger = logging.getLogger("raksha_shield.xai.explanation_engine")

class ExplanationEngine:
    @staticmethod
    def get_or_generate_explanation(complaint_id: uuid.UUID, db: Session) -> AIExplanation:
        """
        Retrieves an existing explainability report, or constructs one dynamically
        running NLP and indicator checks if not already saved.
        """
        # 1. Check if explanation already exists
        stmt_xai = select(AIExplanation).where(AIExplanation.complaint_id == complaint_id)
        xai_record = db.execute(stmt_xai).scalar_one_or_none()
        if xai_record:
            logger.info(f"Retrieved cached AI explanation report for case: {complaint_id}")
            return xai_record

        # 2. Fetch complaint details
        complaint = db.get(Complaint, complaint_id)
        if not complaint:
            raise NotFoundException(detail=f"Complaint with ID {complaint_id} not found.")

        # 3. Fetch scam analysis variables
        stmt_scam = select(ScamAnalysis).where(ScamAnalysis.complaint_id == complaint_id)
        scam_record = db.execute(stmt_scam).scalar_one_or_none()
        
        scam_cat = scam_record.scam_type if scam_record else complaint.scam_category
        risk_score = scam_record.risk_score if scam_record else complaint.risk_score

        # 4. Run Feature Importance Keyword extraction
        keywords = FeatureImportanceAnalyzer.extract_important_features(complaint.description)

        # 5. Run Confidence Analyzer
        has_note_image = False
        if complaint.attachments:
            has_note_image = any(
                str(a).lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
                for a in complaint.attachments
            )

        confidence_val, confidence_text = ConfidenceAnalyzer.analyze_confidence(
            has_phone=bool(complaint.phone_number),
            has_upi=bool(complaint.upi_id),
            has_bank=bool(complaint.bank_account),
            has_note_image=has_note_image,
            description_length=len(complaint.description or "")
        )

        # 6. Run Evidence Mapper
        evidence_data = EvidenceMapper.map_evidence_and_cases(
            complaint_id=complaint_id,
            category=scam_cat,
            phone=complaint.phone_number,
            upi=complaint.upi_id,
            bank=complaint.bank_account,
            db=db
        )

        # 7. Formulate Risk Score Breakdown
        breakdown = {
            "scam_category_weight": round(risk_score * 0.50, 1),
            "suspect_density_impact": round(15.0 if complaint.phone_number or complaint.upi_id else 5.0, 1),
            "transaction_loss_multiplier": round(min(25.0, (complaint.transaction_amount or 0.0) * 0.0001), 1)
        }

        # 8. Alternative classifications considered
        alternatives = [
            {"category": "General Impersonation", "likelihood": round(max(0.1, confidence_val * 0.70), 2)},
            {"category": "Financial Phishing", "likelihood": round(max(0.1, confidence_val * 0.50), 2)}
        ]

        # 9. Responsible AI Limitations & Guidelines
        text_summary = (
            f"Case was categorized as '{scam_cat}' (Final risk index: {risk_score:.0f}%) "
            f"due to matching language patterns and banking indicators. Text extraction highlights "
            f"indicators: {', '.join(keywords.keys()) or 'none'}."
        )

        limitations = (
            "NLP parsing model accuracy depends on input narrative clarity. "
            "Sarcasm, vernacular code-mixing, or missing transaction details can skew classification indexes."
        )

        human_recommendation = (
            "1. Cross-reference suspect phone and banking nodes in the fraud knowledge graph.\n"
            "2. Contact nodal bank officers within 24 hours to block associated accounts.\n"
            "3. Issue official warning letter under IT Act Section 66D if impersonation verified."
        )

        # 10. Persist explanation in PostgreSQL
        try:
            xai_record = AIExplanation(
                complaint_id=complaint_id,
                explanation_text=text_summary,
                keywords=keywords,
                risk_score_breakdown=breakdown,
                confidence_explanation=confidence_text,
                alternative_classifications=alternatives,
                ai_limitations=limitations,
                human_recommendation=human_recommendation
            )
            db.add(xai_record)
            db.commit()
            db.refresh(xai_record)
            logger.info(f"Successfully saved dynamic XAI report for Complaint {complaint_id}")
        except Exception as e:
            db.rollback()
            logger.warning(f"PostgreSQL offline. Simulated XAI report execution in progress. Error: {str(e)}")
            
            # Formulate local simulated instance if DB commit fails
            xai_record = AIExplanation(
                id=uuid.uuid4(),
                complaint_id=complaint_id,
                explanation_text=text_summary,
                keywords=keywords,
                risk_score_breakdown=breakdown,
                confidence_explanation=confidence_text,
                alternative_classifications=alternatives,
                ai_limitations=limitations,
                human_recommendation=human_recommendation
            )

        return xai_record
