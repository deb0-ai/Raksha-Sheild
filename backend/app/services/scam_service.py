from sqlalchemy.orm import Session
import uuid
import logging
from app.repositories.scam_repository import ScamRepository
from app.repositories.complaint_repository import ComplaintRepository
from app.schemas.scam import ScamAnalyzeResponse, ScamEntitiesResponse
from app.models.scam_analysis import ScamAnalysis

# Import AI pipeline wrappers
from app.ai.scam.entity_pipeline import entity_pipeline
from app.ai.scam.feature_extractor import feature_extractor
from app.ai.scam.classifier import scam_classifier
from app.ai.scam.risk_engine import risk_engine
from app.utils.exceptions import NotFoundException

logger = logging.getLogger("raksha_shield.services.scam_service")

class ScamService:
    def __init__(self, db: Session):
        self.db = db
        self.scam_repo = ScamRepository(db)
        self.complaint_repo = ComplaintRepository(db)

    def analyze_scam_text(self, text: str) -> ScamAnalyzeResponse:
        """
        Runs the local AI analysis pipeline on a raw text script.
        """
        # 1. Clean input
        cleaned_text = feature_extractor.clean_text(text)

        # 2. Extract features
        features = feature_extractor.extract_features(cleaned_text)

        # 3. Extract entities
        entities = entity_pipeline.extract_entities(cleaned_text)

        # 4. Classify Scam
        scam_type, confidence, category = scam_classifier.classify_scam(cleaned_text)

        # 5. Risk Scoring & Recommendations
        score, risk_lvl, recommendations, priority = risk_engine.calculate_risk_score(
            features=features,
            entities=entities,
            confidence=confidence
        )

        # Extract keywords list from features
        detected_keywords = (
            features.get("urgency_keywords", []) +
            features.get("financial_keywords", []) +
            features.get("govt_keywords", []) +
            features.get("threat_keywords", []) +
            features.get("sensitive_keywords", [])
        )

        entity_resp = ScamEntitiesResponse(
            phone_numbers=entities.get("phone_numbers", []),
            emails=entities.get("emails", []),
            upi_ids=entities.get("upi_ids", []),
            bank_accounts=entities.get("bank_accounts", []),
            ifsc_codes=entities.get("ifsc_codes", []),
            urls=entities.get("urls", []),
            ip_addresses=entities.get("ip_addresses", []),
            money_amounts=entities.get("money_amounts", []),
            dates=entities.get("dates", []),
            government_agencies=entities.get("government_agencies", []),
            organizations=entities.get("organizations", []),
            cities=entities.get("cities", []),
            states=entities.get("states", [])
        )

        return ScamAnalyzeResponse(
            scam_type=scam_type,
            confidence_score=confidence,
            risk_score=score,
            risk_level=risk_lvl,
            detected_keywords=list(set(detected_keywords)),
            entities=entity_resp,
            recommendations=recommendations,
            fraud_category=category,
            priority=priority
        )

    def analyze_and_store_complaint(self, complaint_id: uuid.UUID) -> ScamAnalysis:
        """
        Processes complaint details, runs AI analysis, updates the Complaint threat parameters,
        and saves a ScamAnalysis record in PostgreSQL.
        """
        complaint = self.complaint_repo.get_by_id(complaint_id)
        if not complaint:
            raise NotFoundException(detail="Complaint case not found")

        # Compile text variables for analysis: Title + Description
        source_text = f"{complaint.title}. {complaint.description}"
        analysis_res = self.analyze_scam_text(source_text)

        # Save record
        analysis = self.scam_repo.create_analysis_record(
            complaint_id=complaint_id,
            scam_type=analysis_res.scam_type,
            confidence=analysis_res.confidence_score,
            risk_score=float(analysis_res.risk_score),
            keywords={"detected": analysis_res.detected_keywords},
            entities=analysis_res.entities.model_dump(),
            recommendation="; ".join(analysis_res.recommendations)
        )

        # Update parent Complaint parameters
        # Normalize 0-100 risk score to float range (0.0 to 1.0)
        risk_float = round(analysis_res.risk_score / 100.0, 2)
        
        self.complaint_repo.update(complaint, {
            "risk_score": risk_float,
            "priority": analysis_res.priority,
            "status": "AI Analysis",
            "ai_status": "Completed"
        })

        logger.info(f"AI Scam Analysis processed and stored for Complaint: {complaint_id} with Risk: {analysis_res.risk_score}")
        return analysis

    def get_analysis_by_complaint(self, complaint_id: uuid.UUID) -> ScamAnalysis:
        """
        Retrieves the PostgreSQL analysis record associated with a complaint.
        """
        analysis = self.scam_repo.get_by_complaint_id(complaint_id)
        if not analysis:
            raise NotFoundException(detail="No AI analysis reports found for this complaint")
        return analysis
