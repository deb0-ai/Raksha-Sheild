from datetime import datetime
from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional
import uuid

class SecurityFeatureDetail(BaseModel):
    status: str = Field(..., description="Status of the feature (Verified or Missing/Failed)")
    confidence: float = Field(..., description="Confidence score for this specific feature check [0.0, 1.0]")
    details: Optional[str] = Field(None, description="Diagnostic message or technical analysis details")

class CurrencyScanDetails(BaseModel):
    watermark: SecurityFeatureDetail = Field(..., description="Mahatma Gandhi watermark area verification")
    security_thread: SecurityFeatureDetail = Field(..., description="Continuous vertical security thread check")
    micro_printing: SecurityFeatureDetail = Field(..., description="Crisp micro-text border analysis")
    latent_image: SecurityFeatureDetail = Field(..., description="Latent denomination image verification")
    color_consistency: SecurityFeatureDetail = Field(..., description="HSV color gamut check")
    portrait_region: SecurityFeatureDetail = Field(..., description="Mahatma Gandhi portrait template alignment check")
    serial_number: SecurityFeatureDetail = Field(..., description="Serial number fonts and placement integrity")
    optically_variable_ink: SecurityFeatureDetail = Field(..., description="OVI color-shifting ink check")

class CounterfeitScanResponse(BaseModel):
    id: uuid.UUID = Field(..., description="Unique scan identifier")
    complaint_id: Optional[uuid.UUID] = Field(None, description="Linked complaint UUID, if any")
    image_path: str = Field(..., description="Relative web path of the scanned note image")
    prediction: str = Field(..., description="Scan classification: Genuine or Counterfeit")
    confidence: float = Field(..., description="Overall confidence level of the prediction [0.0, 1.0]")
    detected_features: Dict[str, Any] = Field(..., description="Key-value details of all checked security features")
    missing_features: List[str] = Field(..., description="List of missing or compromised security features")
    ai_observation: str = Field(..., description="Natural language observation from the computer vision engine")
    recommendation: str = Field(..., description="Officer recommendation or next steps")
    created_at: datetime = Field(..., description="Time of currency scan execution")

    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "e2f1837c-fba1-4c12-9c12-32a225381aa9",
                "complaint_id": "f83b123d-c12e-4b2a-89aa-5526df615cb0",
                "image_path": "/uploads/currency/550e8400-e29b-41d4-a716-446655440000.jpg",
                "prediction": "Counterfeit",
                "confidence": 0.89,
                "detected_features": {
                    "watermark": {
                        "status": "Missing",
                        "confidence": 0.15,
                        "details": "Watermark area texture lacks necessary Gandhi portrait watermark lines."
                    },
                    "security_thread": {
                        "status": "Verified",
                        "confidence": 0.95,
                        "details": "Continuous magnetic thread detected with correct color transition."
                    },
                    "micro_printing": {
                        "status": "Missing",
                        "confidence": 0.22,
                        "details": "Blurred edges detected in border micro-texts; indicates high-resolution photocopying."
                    },
                    "latent_image": {
                        "status": "Verified",
                        "confidence": 0.81,
                        "details": "Latent denomination text of 500 verified at correct angle."
                    },
                    "color_consistency": {
                        "status": "Verified",
                        "confidence": 0.88,
                        "details": "HSV histogram within 8% tolerance threshold."
                    },
                    "portrait_region": {
                        "status": "Verified",
                        "confidence": 0.92,
                        "details": "Portrait template matches original bill keypoint mapping."
                    },
                    "serial_number": {
                        "status": "Verified",
                        "confidence": 0.94,
                        "details": "Serial number font and spacing match RBI guidelines."
                    },
                    "optically_variable_ink": {
                        "status": "Missing",
                        "confidence": 0.10,
                        "details": "Color shift properties absent under simulated light angles."
                    }
                },
                "missing_features": [
                    "Watermark Area",
                    "Micro Printing",
                    "Optically Variable Ink Region"
                ],
                "ai_observation": "The note exhibits high counterfeit markers. The Mahatma Gandhi watermark is absent, and the border micro-printing is highly blurred, indicating a replica print. Furthermore, the denomination value does not exhibit the green-to-blue color shift when angle-projected.",
                "recommendation": "Classified as COUNTERFEIT. Please secure the physical note, log a formal complaint, and flag the origin address on the Fraud Intelligence Graph.",
                "created_at": "2026-07-17T19:15:00Z"
            }
        }

class CounterfeitResponse(BaseModel):
    # Backward compatibility wrapper for main.py imports, if needed
    id: uuid.UUID
    image_path: str
    prediction: str
    confidence: float
    created_at: datetime

    class Config:
        from_attributes = True
