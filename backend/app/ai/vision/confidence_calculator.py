import logging
from typing import Dict, Any, List, Tuple, Optional

logger = logging.getLogger("raksha_shield.ai.vision.confidence_calculator")

class ConfidenceCalculator:
    def __init__(self):
        # Weights totaling 1.0 (100%)
        # Watermark and security thread are highly critical features for counterfeit detection
        self.feature_weights = {
            "watermark": 0.22,
            "security_thread": 0.22,
            "micro_printing": 0.12,
            "latent_image": 0.08,
            "color_consistency": 0.10,
            "portrait_region": 0.10,
            "serial_number": 0.08,
            "optically_variable_ink": 0.08
        }
        self.genuine_threshold = 0.70

    def calculate_confidence(
        self, 
        checker_results: Dict[str, Dict[str, Any]], 
        model_prediction: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Aggregates individual feature results to compute a final prediction.
        Returns prediction status, confidence score, missing features, AI observation, and recommendation.
        """
        weighted_score = 0.0
        missing_features = []
        verified_features = []

        # 1. Compute weighted average score of the OpenCV checks
        for feature, weight in self.feature_weights.items():
            check = checker_results.get(feature, {"status": "Missing", "confidence": 0.0})
            
            if check["status"] == "Verified":
                weighted_score += check["confidence"] * weight
                verified_features.append(feature.replace("_", " ").title())
            else:
                missing_features.append(feature.replace("_", " ").title())

        # 2. Integrate deep learning model predictions if present
        if model_prediction:
            # DL model weighs 50% of the decision if available, balancing the manual OpenCV checks
            model_confidence = model_prediction.get("confidence", 0.0)
            model_class = model_prediction.get("prediction", "Counterfeit")
            
            cv_score = weighted_score
            if model_class == "Genuine":
                weighted_score = (cv_score * 0.5) + (model_confidence * 0.5)
            else:
                weighted_score = (cv_score * 0.5) + ((1.0 - model_confidence) * 0.5)

        # 3. Final classification logic
        # Watermark and Security Thread are MUST-HAVE components.
        # If either is Missing, the bill cannot be classified as Genuine.
        watermark_ok = checker_results.get("watermark", {}).get("status") == "Verified"
        thread_ok = checker_results.get("security_thread", {}).get("status") == "Verified"
        
        is_genuine = (weighted_score >= self.genuine_threshold) and watermark_ok and thread_ok
        
        prediction = "Genuine" if is_genuine else "Counterfeit"
        
        # Scale the confidence score based on the prediction
        # If Counterfeit, confidence indicates the likelihood of it being fake.
        # If Genuine, confidence indicates the likelihood of it being real.
        confidence = float(weighted_score) if is_genuine else float(1.0 - weighted_score)
        
        # Ensure confidence is within bounds
        confidence = max(0.1, min(0.99, confidence))

        # 4. Generate AI Observation narrative
        ai_observation = self._generate_ai_observation(prediction, verified_features, missing_features, checker_results)

        # 5. Generate Recommendation
        recommendation = self._generate_recommendation(prediction, missing_features)

        return {
            "prediction": prediction,
            "confidence": round(confidence, 2),
            "detected_features": checker_results,
            "missing_features": missing_features,
            "ai_observation": ai_observation,
            "recommendation": recommendation
        }

    def _generate_ai_observation(
        self, 
        prediction: str, 
        verified: List[str], 
        missing: List[str], 
        details: Dict[str, Dict[str, Any]]
    ) -> str:
        if prediction == "Genuine":
            return (
                "The scanned note matches authentic design specifications. Key security markings, "
                f"including the Mahatma Gandhi Watermark and Security Thread, were verified with high detail. "
                f"Minor visual features show strong consistency (Overall edge/color uniformity verified)."
            )
        
        # Counterfeit narrative detailing what failed
        failures = []
        if "Watermark" in missing:
            failures.append("the embedded watermarked portrait is missing or replaced by printed lines")
        if "Security Thread" in missing:
            failures.append("the metallic security thread is absent or lacks continuity")
        if "Micro Printing" in missing:
            failures.append("micro-texts around borders are blurry and indicate photocopy replication")
        if "Optically Variable Ink" in missing:
            failures.append("the color-shifting properties of the denomination value are absent")

        if not failures:
            failures.append("minor details and local texture analysis suggest inconsistencies")

        failure_text = ", and ".join(failures)
        return (
            f"The image exhibits counterfeit markers. Specifically, {failure_text}. "
            f"A total of {len(missing)} security check zones failed to meet the verification criteria."
        )

    def _generate_recommendation(self, prediction: str, missing: List[str]) -> str:
        if prediction == "Genuine":
            return "Note appears GENUINE. Safe to accept and circulate."
        
        critical_failed = any(x in ["Watermark", "Security Thread"] for x in missing)
        if critical_failed:
            return (
                "ACTION REQUIRED: Classified as COUNTERFEIT. Secure the physical banknote. "
                "Do not return it to the presenter. File a complaint immediately and index this incident "
                "on the Fraud Intelligence Graph to trace serial clusters."
            )
        
        return (
            "SUSPECT NOTE: Visual inspections yielded mixed metrics. Recommended to manually verify the note "
            "under UV light and check paper texture thickness. If suspicious, log an investigation."
        )

confidence_calculator = ConfidenceCalculator()

