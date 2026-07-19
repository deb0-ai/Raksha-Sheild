import logging
from typing import Dict, Any
from app.ai.vision.image_preprocessor import image_preprocessor
from app.ai.vision.feature_extractor import feature_extractor
from app.ai.vision.security_feature_checker import security_feature_checker
from app.ai.vision.model_loader import model_loader
from app.ai.vision.confidence_calculator import confidence_calculator

logger = logging.getLogger("raksha_shield.ai.vision.currency_detector")

class CurrencyDetector:
    """
    Main entry point for the Counterfeit Currency Detection Engine.
    Orchestrates pre-processing, feature extraction, security feature checks,
    optional deep learning inference, and final confidence score compilation.
    """

    def verify_currency(self, image_path: str) -> Dict[str, Any]:
        try:
            logger.info(f"Initiating counterfeit scan for image: {image_path}")

            # 1. Preprocess the image (Resize, Denoise, Warp Perspective, CLAHE Enhance, Normalize)
            preprocessed = image_preprocessor.preprocess(image_path)

            # 2. Extract global features (Keypoint details, HSV/BGR color profiles)
            global_features = feature_extractor.extract_features(preprocessed["warped"])

            # 3. Check the 8 visual security features (Watermark, Thread, Micro-printing, OVI, etc.)
            security_checks = security_feature_checker.check_security_features(preprocessed)

            # 4. Attempt deep learning model prediction (graceful fallback if weights not present)
            model_prediction = model_loader.predict(preprocessed["normalized"])

            # 5. Compile final results and confidence scores
            final_report = confidence_calculator.calculate_confidence(
                checker_results=security_checks,
                model_prediction=model_prediction
            )

            logger.info(
                f"Scan Completed. Prediction: {final_report['prediction']} "
                f"with Confidence: {final_report['confidence']}"
            )
            return final_report

        except Exception as e:
            logger.error(f"Failed to execute currency detector pipeline: {str(e)}", exc_info=True)
            return {
                "prediction": "Counterfeit",
                "confidence": 0.0,
                "detected_features": {},
                "missing_features": ["All Features (Pipeline processing error)"],
                "ai_observation": f"The CV pipeline crashed while analyzing the image. Details: {str(e)}",
                "recommendation": "CRITICAL ERROR: Processing failed. Ensure the uploaded file is a high-resolution, uncorrupted image."
            }

currency_detector = CurrencyDetector()
