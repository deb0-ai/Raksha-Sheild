import cv2
import numpy as np
import logging
from typing import Tuple, Dict, Any, Optional

logger = logging.getLogger("raksha_shield.ai.vision.image_preprocessor")

class ImagePreprocessor:
    def __init__(self, target_width: int = 1200, target_height: int = 500):
        self.target_width = target_width
        self.target_height = target_height

    def preprocess(self, image_path: str) -> Dict[str, Any]:
        """
        Executes the computer vision preprocessing pipeline:
        1. Read Image
        2. Bilateral noise reduction
        3. Perspective Correction (aligning bill boundaries)
        4. Resize & Gray conversion
        5. Contrast enhancement (CLAHE)
        6. Intensity normalization
        """
        # 1. Read Image
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError(f"Failed to load image from path: {image_path}")

        original_shape = img.shape
        
        # 2. Noise Reduction (Bilateral keeps edges sharp, unlike standard Gaussian)
        denoised = cv2.bilateralFilter(img, d=9, sigmaColor=75, sigmaSpace=75)

        # 3. Perspective Correction
        warped = self._correct_perspective(denoised)
        if warped is None:
            # Fallback to standard resize if contour matching fails
            logger.warning("Perspective correction failed. Falling back to standard resize.")
            warped = cv2.resize(img, (self.target_width, self.target_height))
        else:
            warped = cv2.resize(warped, (self.target_width, self.target_height))

        # 4. Gray Conversion
        gray = cv2.cvtColor(warped, cv2.COLOR_BGR2GRAY)

        # 5. Contrast Enhancement using CLAHE (Contrast Limited Adaptive Histogram Equalization)
        # Standard equalization over-amplifies noise in flat areas (like watermarks)
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        enhanced_gray = clahe.apply(gray)

        # 6. Normalize to [0, 1]
        normalized = enhanced_gray.astype(np.float32) / 255.0

        return {
            "original": img,
            "warped": warped,  # Color image aligned to target size
            "gray": gray,
            "enhanced": enhanced_gray,  # High-contrast gray for OCR and textures
            "normalized": normalized,
            "original_shape": original_shape,
            "perspective_corrected": warped is not None
        }

    def _correct_perspective(self, image: np.ndarray) -> Optional[np.ndarray]:
        """
        Attempts to identify the four corners of a currency note, warping it
        into a flat, orthographic top-down rectangular view.
        """
        try:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            # Blur to remove fine noise before edge detection
            blurred = cv2.GaussianBlur(gray, (5, 5), 0)
            
            # Canny edge detection
            edged = cv2.Canny(blurred, 50, 150)
            
            # Find contours
            contours, _ = cv2.findContours(edged.copy(), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            if not contours:
                return None

            # Sort contours by area in descending order and select the largest
            contours = sorted(contours, key=cv2.contourArea, reverse=True)[:5]
            
            for c in contours:
                # Approximate the contour
                peri = cv2.arcLength(c, True)
                approx = cv2.approxPolyDP(c, 0.02 * peri, True)
                
                # A currency bill will approximate to a 4-point polygon
                if len(approx) == 4:
                    pts = approx.reshape(4, 2)
                    ordered_pts = self._order_points(pts)
                    
                    # Target dimensions for warped image
                    dst = np.array([
                        [0, 0],
                        [self.target_width - 1, 0],
                        [self.target_width - 1, self.target_height - 1],
                        [0, self.target_height - 1]
                    ], dtype="float32")
                    
                    # Compute perspective transform matrix and warp image
                    M = cv2.getPerspectiveTransform(ordered_pts, dst)
                    warped = cv2.warpPerspective(image, M, (self.target_width, self.target_height))
                    return warped
                    
            return None
        except Exception as e:
            logger.error(f"Error during perspective warp calculation: {str(e)}")
            return None

    def _order_points(self, pts: np.ndarray) -> np.ndarray:
        """
        Orders coordinates as: top-left, top-right, bottom-right, bottom-left.
        """
        rect = np.zeros((4, 2), dtype="float32")
        
        # Top-left has the smallest sum, bottom-right has the largest sum
        s = pts.sum(axis=1)
        rect[0] = pts[np.argmin(s)]
        rect[2] = pts[np.argmax(s)]
        
        # Top-right has the smallest difference, bottom-left has the largest difference
        diff = np.diff(pts, axis=1)
        rect[1] = pts[np.argmin(diff)]
        rect[3] = pts[np.argmax(diff)]
        
        return rect

image_preprocessor = ImagePreprocessor()
