import re
from typing import Dict, Any, List

class FeatureExtractor:
    def __init__(self):
        # Text normalization patterns
        self.clean_regex = re.compile(r"[^\w\s@.]")

        # Threat/Fraud indicator phrases
        self.urgency_keywords = [
            "immediately", "urgent", "24 hours", "within 10 minutes", "block", "blocked", 
            "last warning", "expire", "suspended", "action required"
        ]
        self.financial_keywords = [
            "transfer", "pay", "deposit", "money", "penalty", "charge", "refund", 
            "fees", "processing fee", "security deposit", "bank transfer"
        ]
        self.gov_impersonation_keywords = [
            "cbi", "customs", "police department", "officer", "inspector", "arrest warrant", 
            "digital arrest", "supreme court", "court warrant", "telecom authority"
        ]
        self.threat_keywords = [
            "jail", "arrest", "legal action", "court case", "summon", "prosecution", 
            "penalized", "frozen", "deported"
        ]
        self.sensitive_data_keywords = [
            "otp", "cvv", "pin", "password", "aadhaar card", "pan card", "card number", 
            "verification code", "share details"
        ]

    def clean_text(self, text: str) -> str:
        """
        Strips emojis, characters and double spaces. Normalizes characters.
        """
        cleaned = self.clean_regex.sub(" ", text)
        return " ".join(cleaned.split())

    def extract_features(self, text: str) -> Dict[str, Any]:
        """
        Flags matched indicator keywords and returns Boolean flags + frequency weights.
        """
        text_lower = self.clean_text(text).lower()

        urgency_matches = [kw for kw in self.urgency_keywords if kw in text_lower]
        financial_matches = [kw for kw in self.financial_keywords if kw in text_lower]
        gov_matches = [kw for kw in self.gov_impersonation_keywords if kw in text_lower]
        threat_matches = [kw for kw in self.threat_keywords if kw in text_lower]
        sensitive_matches = [kw for kw in self.sensitive_data_keywords if kw in text_lower]

        return {
            "has_urgency": len(urgency_matches) > 0,
            "urgency_count": len(urgency_matches),
            "urgency_keywords": urgency_matches,

            "has_financial_request": len(financial_matches) > 0,
            "financial_count": len(financial_matches),
            "financial_keywords": financial_matches,

            "has_govt_impersonation": len(gov_matches) > 0,
            "govt_count": len(gov_matches),
            "govt_keywords": gov_matches,

            "has_threat_language": len(threat_matches) > 0,
            "threat_count": len(threat_matches),
            "threat_keywords": threat_matches,

            "has_sensitive_request": len(sensitive_matches) > 0,
            "sensitive_count": len(sensitive_matches),
            "sensitive_keywords": sensitive_matches
        }

feature_extractor = FeatureExtractor()
