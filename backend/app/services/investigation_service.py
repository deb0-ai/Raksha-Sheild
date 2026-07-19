from sqlalchemy.orm import Session
import uuid
import logging
from app.repositories.investigation_repository import InvestigationRepository
from app.repositories.complaint_repository import ComplaintRepository
from app.repositories.scam_repository import ScamRepository
from app.services.scam_service import ScamService
from app.models.investigation import Investigation
from app.ai.llm.gemini_client import gemini_client
from app.ai.llm.prompt_builder import PromptBuilder
from app.ai.llm.response_parser import ResponseParser
from app.utils.exceptions import NotFoundException, APIException

logger = logging.getLogger("raksha_shield.services.investigation_service")

class InvestigationService:
    def __init__(self, db: Session):
        self.db = db
        self.investigation_repo = InvestigationRepository(db)
        self.complaint_repo = ComplaintRepository(db)
        self.scam_repo = ScamRepository(db)

    def investigate_complaint_case(self, complaint_id: uuid.UUID) -> Investigation:
        """
        Executes Google Gemini AI investigation on a complaint case, parses output,
        and saves/updates structured reports in PostgreSQL.
        """
        complaint = self.complaint_repo.get_by_id(complaint_id)
        if not complaint:
            raise NotFoundException(detail="Complaint case not found")

        # 1. Fetch scam analysis or trigger it if missing
        analysis = self.scam_repo.get_by_complaint_id(complaint_id)
        if not analysis:
            logger.info(f"Triggering missing AI scam analysis for complaint: {complaint_id} before investigation.")
            scam_service = ScamService(self.db)
            analysis = scam_service.analyze_and_store_complaint(complaint_id)

        # 2. Build LLM prompt
        prompt = PromptBuilder.build_investigation_prompt(complaint, analysis)

        # 3. Call Gemini API
        raw_output = gemini_client.generate_investigation(prompt)

        # 4. Parse JSON response
        try:
            parsed = ResponseParser.parse_json_response(raw_output)
        except Exception as e:
            logger.error(f"Response parser validation failed on LLM output: {str(e)}")
            raise APIException(
                status_code=500, 
                detail=f"AI Engine output could not be parsed into structured format: {str(e)}"
            )

        # 5. Format JSON list details into clean PostgreSQL text columns
        summary_block = f"Scam Summary: {parsed.get('scam_summary', '')}\n\nFraud Modus Operandi: {parsed.get('fraud_pattern', '')}"
        
        advice_list = parsed.get('victim_advice', [])
        advice_block = "\n".join([f"- {item}" for item in advice_list]) if isinstance(advice_list, list) else str(advice_list)
        
        police_list = parsed.get('police_recommendation', [])
        evidence_list = parsed.get('suggested_digital_evidence', [])
        police_block = "RECOMMENDED TRACKING OPERATIONS:\n" + "\n".join([f"- {item}" for item in police_list]) + "\n\nSUGGESTED FORENSIC DIGITAL EVIDENCE:\n" + "\n".join([f"- {item}" for item in evidence_list])

        laws_list = parsed.get('potential_laws', [])
        laws_block = "\n".join([f"- {item}" for item in laws_list])

        next_steps_list = parsed.get('immediate_next_steps', [])
        next_steps_block = "\n".join([f"- {item}" for item in next_steps_list])

        # 6. Save or Update in PostgreSQL
        existing = self.investigation_repo.get_by_complaint_id(complaint_id)
        if existing:
            updated = self.investigation_repo.update(existing, {
                "gemini_summary": summary_block,
                "police_recommendation": police_block,
                "citizen_advice": advice_block,
                "possible_laws": laws_block,
                "next_steps": next_steps_block
            })
            logger.info(f"Updated existing AI Investigation report for complaint: {complaint_id}")
            return updated
        else:
            new_report = self.investigation_repo.create_investigation_record(
                complaint_id=complaint_id,
                gemini_summary=summary_block,
                police_recommendation=police_block,
                citizen_advice=advice_block,
                possible_laws=laws_block,
                next_steps=next_steps_block
            )
            logger.info(f"Created new AI Investigation report for complaint: {complaint_id}")
            return new_report

    def get_investigation_by_complaint(self, complaint_id: uuid.UUID) -> Investigation:
        """
        Retrieves the database AI investigation report associated with a case ID.
        """
        report = self.investigation_repo.get_by_complaint_id(complaint_id)
        if not report:
            raise NotFoundException(detail="No AI investigation reports found for this complaint case")
        return report
