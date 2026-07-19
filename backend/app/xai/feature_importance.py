import re
import logging
from typing import Dict

logger = logging.getLogger("raksha_shield.xai.feature_importance")

class FeatureImportanceAnalyzer:
    # Pre-defined term weights based on Indian cyber crime indicators
    INDICATOR_WEIGHTS = {
        "arrest": 0.95,
        "customs": 0.92,
        "cbi": 0.88,
        "police": 0.85,
        "upi": 0.78,
        "gpay": 0.72,
        "paytm": 0.72,
        "otp": 0.90,
        "password": 0.88,
        "link": 0.65,
        "verify": 0.50,
        "account": 0.45,
        "money": 0.40,
        "whatsapp": 0.60,
        "courier": 0.85,
        "fedex": 0.82,
        "custom": 0.75,
        "bonus": 0.70,
        "lottery": 0.88,
        "card": 0.55,
        "atm": 0.68,
        "pin": 0.82
    }

    @staticmethod
    def extract_important_features(text: str) -> Dict[str, float]:
        """
        Parses text content to identify suspicious indicators and assigns XAI weights.
        """
        if not text:
            return {}

        normalized = text.lower().strip()
        # Remove special characters
        words = re.findall(r"\b[a-z]{3,}\b", normalized)

        importance_scores = {}
        for word in words:
            if word in FeatureImportanceAnalyzer.INDICATOR_WEIGHTS:
                # Add frequency weight booster
                current_weight = FeatureImportanceAnalyzer.INDICATOR_WEIGHTS[word]
                occurrences = words.count(word)
                # Compute weight scale: weight + log-booster for repeats
                final_score = min(1.0, current_weight + (occurrences - 1) * 0.02)
                importance_scores[word] = round(final_score, 2)

        # Return top 6 features sorted by importance
        sorted_features = sorted(importance_scores.items(), key=lambda x: x[1], reverse=True)[:6]
        return dict(sorted_features)
