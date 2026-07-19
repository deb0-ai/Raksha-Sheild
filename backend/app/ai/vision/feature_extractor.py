import cv2
import numpy as np
import logging
from typing import Dict, Any, Tuple

logger = logging.getLogger("raksha_shield.ai.vision.feature_extractor")

class FeatureExtractor:
    def __init__(self):
        # ORB (Oriented FAST and Rotated BRIEF) is license-free and highly efficient
        self.orb = cv2.ORB_create(nfeatures=1500, scaleFactor=1.2, nlevels=8, edgeThreshold=31)
        # SIFT is also available in opencv-python as a fallback for high-precision
        self.sift = cv2.SIFT_create(nfeatures=1000)

    def extract_features(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Extracts global features from the preprocessed currency note:
        - Keypoint count and descriptor stats using ORB/SIFT
        - Color histograms (HSV and BGR profiles)
        - Placeholder deep learning feature maps
        """
        # Ensure image is color for BGR/HSV operations
        if len(image.shape) == 2:
            color_img = cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)
            gray_img = image
        else:
            color_img = image
            gray_img = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

        # 1. Aligned Keypoint extraction (ORB)
        kp_orb, desc_orb = self.orb.detectAndCompute(gray_img, None)
        desc_orb_list = desc_orb.tolist() if desc_orb is not None else []
        
        # 2. High-precision Keypoint extraction (SIFT)
        kp_sift, desc_sift = self.sift.detectAndCompute(gray_img, None)
        desc_sift_list = desc_sift.tolist() if desc_sift is not None else []

        # 3. Color profile histograms
        hsv_hist = self._compute_hsv_histogram(color_img)
        bgr_hist = self._compute_bgr_histogram(color_img)

        # 4. Deep feature vector representation (Placeholder for ResNet/VGG vectors)
        deep_features = self._extract_deep_features_stub(color_img)

        return {
            "orb": {
                "keypoint_count": len(kp_orb),
                "descriptor_shape": desc_orb.shape if desc_orb is not None else (0, 0),
                "descriptors": desc_orb_list[:100]  # Cap list representation size for DB/API payload efficiency
            },
            "sift": {
                "keypoint_count": len(kp_sift),
                "descriptor_shape": desc_sift.shape if desc_sift is not None else (0, 0)
            },
            "color_consistency": {
                "hsv_peaks": hsv_hist["peaks"],
                "bgr_peaks": bgr_hist["peaks"]
            },
            "deep_feature_vector": deep_features.tolist()
        }

    def _compute_hsv_histogram(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Computes normalized HSV histograms to check color distribution.
        """
        hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)
        
        # Hue, Saturation, Value bins
        h_hist = cv2.calcHist([hsv], [0], None, [180], [0, 180])
        s_hist = cv2.calcHist([hsv], [1], None, [256], [0, 256])
        v_hist = cv2.calcHist([hsv], [2], None, [256], [0, 256])
        
        # Normalize
        cv2.normalize(h_hist, h_hist, 0, 1, cv2.NORM_MINMAX)
        cv2.normalize(s_hist, s_hist, 0, 1, cv2.NORM_MINMAX)
        cv2.normalize(v_hist, v_hist, 0, 1, cv2.NORM_MINMAX)

        # Identify dominant color peaks
        h_peak = int(np.argmax(h_hist))
        s_peak = int(np.argmax(s_hist))
        v_peak = int(np.argmax(v_hist))

        return {
            "peaks": {"hue": h_peak, "saturation": s_peak, "value": v_peak},
            "h_hist": h_hist.flatten(),
            "s_hist": s_hist.flatten(),
            "v_hist": v_hist.flatten()
        }

    def _compute_bgr_histogram(self, image: np.ndarray) -> Dict[str, Any]:
        """
        Computes normalized BGR histograms.
        """
        b_hist = cv2.calcHist([image], [0], None, [256], [0, 256])
        g_hist = cv2.calcHist([image], [1], None, [256], [0, 256])
        r_hist = cv2.calcHist([image], [2], None, [256], [0, 256])

        cv2.normalize(b_hist, b_hist, 0, 1, cv2.NORM_MINMAX)
        cv2.normalize(g_hist, g_hist, 0, 1, cv2.NORM_MINMAX)
        cv2.normalize(r_hist, r_hist, 0, 1, cv2.NORM_MINMAX)

        return {
            "peaks": {
                "blue": int(np.argmax(b_hist)),
                "green": int(np.argmax(g_hist)),
                "red": int(np.argmax(r_hist))
            },
            "b_hist": b_hist.flatten(),
            "g_hist": g_hist.flatten(),
            "r_hist": r_hist.flatten()
        }

    def _extract_deep_features_stub(self, image: np.ndarray) -> np.ndarray:
        """
        Simulates deep feature maps (e.g. VGG16/ResNet50 final pooling layer).
        Returns a standardized 128-dimensional embedding vector.
        """
        # Seed a pseudo-random generator with the image hash to return stable stubs per image
        img_hash = int(hash(image.tobytes()) % 10**8)
        rng = np.random.default_rng(img_hash)
        
        # Simulated feature mapping matching [0.0, 1.0] bounds
        features = rng.random(128)
        norm = np.linalg.norm(features)
        if norm > 0:
            features = features / norm
        return features

feature_extractor = FeatureExtractor()
