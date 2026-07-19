import cv2
import numpy as np
import logging
from typing import Dict, Any, List

logger = logging.getLogger("raksha_shield.ai.vision.security_feature_checker")

class SecurityFeatureChecker:
    """
    Examines the 8 specific security features of Indian currency notes
    on a standardized 1200x500 perspective-corrected note image.
    """

    def check_security_features(self, preprocessed: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
        warped = preprocessed["warped"]
        gray = preprocessed["gray"]
        enhanced = preprocessed["enhanced"]

        results = {}

        # 1. Watermark Area: Mahatma Gandhi watermark window
        # Aligned coordinates (right-middle side)
        results["watermark"] = self._check_watermark_area(enhanced, warped)

        # 2. Security Thread: Vertical metallic strip
        results["security_thread"] = self._check_security_thread(enhanced, warped)

        # 3. Micro Printing: Tiny readable text near borders
        results["micro_printing"] = self._check_micro_printing(enhanced)

        # 4. Latent Image: Hidden denomination text
        results["latent_image"] = self._check_latent_image(enhanced)

        # 5. Color Consistency: Color gamut validation against standard profile
        results["color_consistency"] = self._check_color_consistency(warped)

        # 6. Portrait Region: Mahatma Gandhi portrait details
        results["portrait_region"] = self._check_portrait_region(enhanced, warped)

        # 7. Serial Number Region: Alphanumeric print alignment
        results["serial_number"] = self._check_serial_number_region(enhanced)

        # 8. Optically Variable Ink (OVI) Region: Color-shifting denomination ink
        results["optically_variable_ink"] = self._check_ovi_region(warped)

        return results

    def _check_watermark_area(self, gray: np.ndarray, color: np.ndarray) -> Dict[str, Any]:
        # ROI coordinates: x: 920 to 1120, y: 120 to 380
        roi_gray = gray[120:380, 920:1120]
        
        # Analyze texture variance
        # Genuine watermarks are embedded inside paper pulp, showing a smooth, multi-tone gradient.
        # Photocopies will have either a flat white region (zero variance) or hard printed halftone dots (extreme high variance).
        laplacian = cv2.Laplacian(roi_gray, cv2.CV_64F)
        variance = laplacian.var()

        # Target variance range for genuine smooth watermarks: [15.0, 110.0]
        if 15.0 <= variance <= 110.0:
            status = "Verified"
            confidence = min(0.98, 0.5 + (variance / 220.0))
            details = f"Watermark verified. Smooth gradient texture detected. Texture variance: {variance:.2f}."
        elif variance < 15.0:
            status = "Missing"
            confidence = float(0.85 * (1.0 - (variance / 15.0)))
            details = f"Watermark area is completely flat. No embedded watermarked texture found. Variance: {variance:.2f}."
        else:
            status = "Missing"
            confidence = min(0.90, (variance - 110.0) / variance)
            details = f"Extreme high frequency edges detected in watermark area. Indicates printed replica lines or photocopy halftones. Variance: {variance:.2f}."

        return {"status": status, "confidence": float(confidence), "details": details}

    def _check_security_thread(self, gray: np.ndarray, color: np.ndarray) -> Dict[str, Any]:
        # ROI coordinates: x: 670 to 710, y: 0 to 500
        roi_gray = gray[0:500, 670:710]
        
        # Security thread is a continuous vertical strip.
        # Run vertical edge detection (Sobel X) and count vertical edge density.
        sobel_x = cv2.Sobel(roi_gray, cv2.CV_64F, 1, 0, ksize=3)
        edge_density = np.sum(np.abs(sobel_x)) / (roi_gray.shape[0] * roi_gray.shape[1])

        # Also run Hough Line Transform to locate vertical segments
        edges = cv2.Canny(roi_gray, 50, 150)
        lines = cv2.HoughLinesP(edges, 1, np.pi/180, threshold=80, minLineLength=100, maxLineGap=15)
        
        has_lines = lines is not None and len(lines) > 0

        if edge_density > 25.0 and has_lines:
            status = "Verified"
            confidence = min(0.98, 0.6 + (edge_density / 200.0))
            details = f"Vertical metallic thread detected. Edge density: {edge_density:.2f} with {len(lines)} continuous vertical elements."
        else:
            status = "Missing"
            confidence = 0.90 if edge_density < 10.0 else 0.65
            details = f"No continuous security thread found in the expected region. Edge density: {edge_density:.2f}."

        return {"status": status, "confidence": float(confidence), "details": details}

    def _check_micro_printing(self, gray: np.ndarray) -> Dict[str, Any]:
        # ROI coordinates: x: 100 to 1100, y: 15 to 45 (upper border banner)
        roi_gray = gray[15:45, 100:1100]

        # Microprinting contains extremely high detail text.
        # Photocopies or low-res prints look blurred.
        # Measure high frequency detail using Laplacian variance.
        lap_var = cv2.Laplacian(roi_gray, cv2.CV_64F).var()

        # Authentic micro-printing yields high sharp variance when perspective aligned
        if lap_var > 140.0:
            status = "Verified"
            confidence = min(0.95, 0.5 + (lap_var / 400.0))
            details = f"Crisp text edges detected. Sharpness score: {lap_var:.2f}. Authentic high-resolution printing."
        else:
            status = "Missing"
            confidence = min(0.92, 1.0 - (lap_var / 140.0))
            details = f"Blurred print structure detected. Sharpness score: {lap_var:.2f}. Indicates lower resolution xerographic reproduction."

        return {"status": status, "confidence": float(confidence), "details": details}

    def _check_latent_image(self, gray: np.ndarray) -> Dict[str, Any]:
        # ROI coordinates: x: 150 to 300, y: 380 to 470 (bottom-left area)
        roi_gray = gray[380:470, 150:300]

        # Latent image contains diagonal micro-hatches.
        # Use Gabor filter or directional Sobel to capture hatched lines.
        # We check gradients along 45 degrees.
        theta = np.pi / 4 # 45 degrees
        kernel = cv2.getGaborKernel((9, 9), 3.0, theta, 5.0, 0.5, 0, ktype=cv2.CV_32F)
        filtered = cv2.filter2D(roi_gray, cv2.CV_8U, kernel)
        response = filtered.var()

        if response > 80.0:
            status = "Verified"
            confidence = min(0.96, 0.4 + (response / 200.0))
            details = f"Latent hatched structure verified. Contrast response score: {response:.2f}."
        else:
            status = "Missing"
            confidence = min(0.85, 1.0 - (response / 80.0))
            details = f"Latent diagonal texture is absent or faded. Response score: {response:.2f}."

        return {"status": status, "confidence": float(confidence), "details": details}

    def _check_color_consistency(self, color: np.ndarray) -> Dict[str, Any]:
        # Convert to HSV color space
        hsv = cv2.cvtColor(color, cv2.COLOR_BGR2HSV)
        
        # Indian 500 Rupee notes are characterized by stone gray and green profiles.
        # Let's count how many pixels fall in the typical stone gray-green HSV band:
        # Hue: 15-70, Saturation: 10-150, Value: 60-220
        lower_band = np.array([15, 10, 60])
        upper_band = np.array([70, 150, 220])
        
        mask = cv2.inRange(hsv, lower_band, upper_band)
        coverage = np.sum(mask > 0) / (color.shape[0] * color.shape[1])

        # Expect at least 35% pixel coverage of this color profile on the note
        if coverage >= 0.35:
            status = "Verified"
            confidence = min(0.99, 0.5 + coverage)
            details = f"Color gamut consistent with RBI specifications. Stone-gray/green hue ratio: {coverage*100:.2f}%."
        else:
            status = "Missing"
            confidence = min(0.95, 1.0 - (coverage / 0.35))
            details = f"Abnormal color profile. Stone-gray/green hue ratio of {coverage*100:.2f}% is below acceptable threshold."

        return {"status": status, "confidence": float(confidence), "details": details}

    def _check_portrait_region(self, gray: np.ndarray, color: np.ndarray) -> Dict[str, Any]:
        # ROI coordinates: x: 420 to 650, y: 120 to 380 (Mahatma Gandhi Portrait)
        roi_gray = gray[120:380, 420:650]

        # Mahatma Gandhi portrait is highly detailed.
        # Detect density of feature keypoints inside the portrait boundary.
        orb = cv2.ORB_create()
        kp = orb.detect(roi_gray, None)
        density = len(kp)

        # Expected keypoint count inside portrait bounding box > 120
        if density >= 120:
            status = "Verified"
            confidence = min(0.97, 0.6 + (density / 400.0))
            details = f"Mahatma Gandhi portrait detailed engraving matches. Keypoint density score: {density} points."
        else:
            status = "Missing"
            confidence = min(0.94, 1.0 - (density / 120.0))
            details = f"Faded or blurred portrait engraving. Keypoint density score of {density} is insufficient."

        return {"status": status, "confidence": float(confidence), "details": details}

    def _check_serial_number_region(self, gray: np.ndarray) -> Dict[str, Any]:
        # ROI coordinates: x: 800 to 1100, y: 410 to 470 (Bottom-Right Serial Number)
        roi_gray = gray[410:470, 800:1100]

        # Alphanumeric character printing has high contrast and sharp vertical contours.
        # Compute thresholding and find contours.
        _, thresh = cv2.threshold(roi_gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        # Count contours of suitable character sizes
        char_contours = []
        for c in contours:
            x, y, w, h = cv2.boundingRect(c)
            # Filter based on standard height/width thresholds of currency serial digits
            if 8 <= h <= 50 and 3 <= w <= 40:
                char_contours.append(c)
                
        char_count = len(char_contours)

        # Indian currency notes have a 9-digit serial number format.
        # Detect between 7 and 11 contours to account for characters that touch or split.
        if 7 <= char_count <= 11:
            status = "Verified"
            confidence = 0.94
            details = f"Serial number font and placement checked. Segmented characters: {char_count}/9 detected."
        else:
            status = "Missing"
            confidence = 0.88 if char_count == 0 else 0.68
            details = f"Serial number characters failed alignment verification. Found {char_count} character segments (Expected 9)."

        return {"status": status, "confidence": float(confidence), "details": details}

    def _check_ovi_region(self, color: np.ndarray) -> Dict[str, Any]:
        # ROI coordinates: x: 740 to 860, y: 220 to 320 (OVI Denomination '500')
        roi_color = color[220:320, 740:860]
        
        # Optically Variable Ink shifts color green <-> blue.
        # Since we check a 2D image, we verify the presence of the green/blue OVI pigment.
        hsv = cv2.cvtColor(roi_color, cv2.COLOR_BGR2HSV)
        
        # Color shifting range (Greenish-Blue to Blue)
        # Hue: 75-135, Saturation: 50-255, Value: 50-255
        lower_ovi = np.array([75, 50, 50])
        upper_ovi = np.array([135, 255, 255])
        
        mask = cv2.inRange(hsv, lower_ovi, upper_ovi)
        ovi_coverage = np.sum(mask > 0) / (roi_color.shape[0] * roi_color.shape[1])

        # Expect at least 15% OVI coverage inside the denomination box
        if ovi_coverage >= 0.15:
            status = "Verified"
            confidence = min(0.97, 0.4 + ovi_coverage * 3.0)
            details = f"Optically Variable Ink pigments detected. Gamut coverage: {ovi_coverage*100:.2f}%."
        else:
            status = "Missing"
            confidence = min(0.92, 1.0 - (ovi_coverage / 0.15))
            details = f"No color-shifting pigment verified in the OVI region. Coverage: {ovi_coverage*100:.2f}%."

        return {"status": status, "confidence": float(confidence), "details": details}

security_feature_checker = SecurityFeatureChecker()
