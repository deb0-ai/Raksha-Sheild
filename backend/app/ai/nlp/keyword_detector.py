from typing import List

class KeywordDetector:
    def __init__(self):
        # Threat flags
        self.fraud_keywords = [
            "otp", "kyc", "lottery", "win", "blocked", "urgent", 
            "customer care", "refund", "password", "aadhar", "pan card"
        ]

    def detect_keywords(self, text: str) -> List[str]:
        """
        Flags malicious keywords.
        """
        text_lower = text.lower()
        return [kw for kw in self.fraud_keywords if kw in text_lower]

keyword_detector = KeywordDetector()
