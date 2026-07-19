from typing import Dict, Any
from app.ai.nlp.entity_extractor import entity_extractor
from app.ai.nlp.keyword_detector import keyword_detector

class RiskAgent:
    def calculate_risk(self, description: str) -> Dict[str, Any]:
        """
        Combines NLP entity matches and keyword triggers to output an initial risk scoring.
        """
        entities = entity_extractor.extract_entities(description)
        keywords = keyword_detector.detect_keywords(description)

        # Basic risk scoring algorithm
        base_score = 0.1
        
        # Add risk weights
        base_score += len(entities.get("phone_numbers", [])) * 0.15
        base_score += len(entities.get("upi_handles", [])) * 0.2
        base_score += len(entities.get("websites", [])) * 0.25
        base_score += len(keywords) * 0.08

        # Cap score at 1.0
        final_score = min(1.0, base_score)
        
        risk_level = "Low"
        if final_score > 0.8:
            risk_level = "Critical"
        elif final_score > 0.6:
            risk_level = "High"
        elif final_score > 0.3:
            risk_level = "Medium"

        return {
            "risk_score": round(final_score, 2),
            "risk_level": risk_level,
            "indicators_flagged": len(entities.get("phone_numbers", [])) + len(entities.get("upi_handles", []))
        }

risk_agent = RiskAgent()
