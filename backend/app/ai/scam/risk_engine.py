from typing import Dict, List, Tuple, Any

class RiskEngine:
    def calculate_risk_score(
        self, 
        features: Dict[str, Any], 
        entities: Dict[str, List[str]], 
        confidence: float
    ) -> Tuple[int, str, List[str], str]:
        """
        Calculates a 0-100 risk score and returns a tuple:
        (Risk Score, Risk Level, Safety Recommendations, Priority).
        """
        score = 10  # Base risk level
        
        # 1. semantic feature weight triggers
        if features.get("has_urgency"):
            score += 15 + min(10, features.get("urgency_count", 0) * 2)
            
        if features.get("has_financial_request"):
            score += 20
            
        if features.get("has_govt_impersonation"):
            score += 25
            
        if features.get("has_threat_language"):
            score += 20 + min(10, features.get("threat_count", 0) * 2)
            
        if features.get("has_sensitive_request"):
            score += 15

        # 2. Entity presence triggers
        phone_count = len(entities.get("phone_numbers", []))
        score += min(15, phone_count * 5)

        upi_count = len(entities.get("upi_ids", []))
        score += min(15, upi_count * 8)

        account_count = len(entities.get("bank_accounts", []))
        score += min(20, account_count * 10)

        url_count = len(entities.get("urls", []))
        score += min(10, url_count * 5)

        # 3. Add classification confidence multiplier
        score += int(confidence * 10)

        # Cap score between 0 and 100
        final_score = max(0, min(100, score))

        # 4. Map risk level
        if final_score >= 76:
            risk_level = "Critical"
            priority = "Critical"
        elif final_score >= 51:
            risk_level = "High"
            priority = "High"
        elif final_score >= 26:
            risk_level = "Medium"
            priority = "Medium"
        else:
            risk_level = "Low"
            priority = "Low"

        # 5. Compile customized actionable suggestions
        recommendations = [
            "Report the details to national cyber crime portal (NCRP at cybercrime.gov.in)",
            "Visit the nearest local Cyber Police Station"
        ]

        if features.get("has_financial_request") or upi_count > 0 or account_count > 0:
            recommendations.insert(0, "Do not transfer money or make security payments")
            recommendations.insert(1, "Notify your bank manager to block outgoing transactions immediately")

        if phone_count > 0 or "call" in str(features.get("threat_keywords", [])):
            recommendations.insert(0, "Disconnect calls from unknown entities immediately")
            recommendations.insert(1, "Block the suspect sender numbers on WhatsApp and SIM profiles")

        if url_count > 0:
            recommendations.insert(0, "Do not click on links embedded in messages")

        if features.get("has_sensitive_request"):
            recommendations.insert(0, "Never share OTP values, account passwords or credit card CVVs")
            recommendations.insert(1, "Change netbanking passwords immediately")

        return final_score, risk_level, recommendations, priority

# Workaround for typing import
from typing import Any
risk_engine = RiskEngine()
