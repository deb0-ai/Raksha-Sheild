from typing import Dict

class SentimentAnalyzer:
    def analyze_sentiment(self, text: str) -> Dict[str, float]:
        """
        Placeholder analysis measuring distress, urgency and panic indices.
        """
        # Distressed keyword signals
        distress_indicators = ["lost", "stole", "cheated", "scam", "fraud", "panic", "suicide", "ruined"]
        words = text.lower().split()
        matches = sum(1 for w in words if any(ind in w for ind in distress_indicators))
        
        urgency = min(1.0, (matches / (len(words) + 1)) * 5.0)
        return {
            "urgency_score": urgency,
            "distress_score": min(1.0, urgency * 1.2)
        }

sentiment_analyzer = SentimentAnalyzer()
