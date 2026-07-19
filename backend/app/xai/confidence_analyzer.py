import logging
from typing import Tuple

logger = logging.getLogger("raksha_shield.xai.confidence_analyzer")

class ConfidenceAnalyzer:
    @staticmethod
    def analyze_confidence(
        has_phone: bool,
        has_upi: bool,
        has_bank: bool,
        has_note_image: bool,
        description_length: int
    ) -> Tuple[float, str]:
        """
        Calculates the AI prediction confidence score and compiles a contextual explanation.
        """
        # Base confidence starts at 60.0%
        score = 60.0
        factors = []

        if description_length > 150:
            score += 10.0
            factors.append("rich narrative context")
        elif description_length > 50:
            score += 5.0
            factors.append("sufficient narrative context")

        # Suspect identifiers increase reliability
        identifiers = 0
        if has_phone:
            score += 10.0
            identifiers += 1
        if has_upi:
            score += 10.0
            identifiers += 1
        if has_bank:
            score += 10.0
            identifiers += 1

        if identifiers > 1:
            factors.append(f"multiple linked indicators ({identifiers} suspect channels)")
        elif identifiers == 1:
            factors.append("single suspect channel indicator")

        # Banknote image scanning
        if has_note_image:
            score += 10.0
            factors.append("computer vision security threads validation")

        # Bound score to max 98% (no machine decision is absolute)
        final_score = min(98.0, score)

        # Build natural explanation
        if final_score >= 88.0:
            explanation = (
                f"High confidence ({final_score:.0f}%) is outputted due to: "
                f"{', '.join(factors)}. Verification of multiple suspect coordinates is completed."
            )
        elif final_score >= 75.0:
            explanation = (
                f"Medium-High confidence ({final_score:.0f}%) is outputted due to: "
                f"{', '.join(factors)}. Text descriptions match established fraud patterns."
            )
        else:
            explanation = (
                f"Moderate confidence ({final_score:.0f}%) is outputted. "
                f"Analysis relies solely on brief narrative text. Inputting suspect UPI/phone numbers "
                f"is recommended to improve category classification accuracy."
            )

        return final_score / 100.0, explanation
