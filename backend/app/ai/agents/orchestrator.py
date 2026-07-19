from typing import Dict, Any
from app.ai.nlp.entity_extractor import entity_extractor
from app.ai.agents.risk_agent import risk_agent
from app.ai.agents.graph_agent import graph_agent
from app.ai.agents.scam_agent import scam_agent
from app.ai.agents.investigation_agent import investigation_agent
import logging

logger = logging.getLogger("raksha_shield.ai.orchestrator")

class AgentOrchestrator:
    async def process_new_complaint(self, complaint_id: int, title: str, description: str, suspect_details: dict) -> Dict[str, Any]:
        """
        Orchestrates multi-agent analysis for newly received complaints:
        1. Entity Extraction
        2. Threat Risk Profiling
        3. Neo4j Knowledge Graph Mapping
        4. Gemini LLM Case Deep Analysis
        5. Police Investigation Plan Blueprinting
        """
        logger.info(f"Orchestrating AI Pipeline analysis for complaint {complaint_id}")
        
        # 1. NLP Entity Extraction
        extracted_entities = entity_extractor.extract_entities(description)
        
        # 2. Risk Estimation
        risk_results = risk_agent.calculate_risk(description)
        
        # 3. Graph Mapping
        graph_status = await graph_agent.construct_relationship_map(complaint_id, extracted_entities)
        
        # 4. Deep Scam Analysis
        scam_findings = await scam_agent.analyze_incident(title, description, suspect_details)
        
        # 5. Investigation Blueprinting
        investigation_blueprint = await investigation_agent.build_investigation_blueprint(description)
        
        return {
            "complaint_id": complaint_id,
            "entities": extracted_entities,
            "risk": risk_results,
            "graph": graph_status,
            "scam_analysis": scam_findings,
            "investigation_blueprint": investigation_blueprint
        }

orchestrator = AgentOrchestrator()
