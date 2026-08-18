"""
Base detector interface and data structures for synthetic media & deepfake detection.
Defines REAL / FAKE / UNCERTAIN classification contracts and supporting forensic indicators.
"""

from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional, Literal
from pydantic import BaseModel, Field


class ForensicMetrics(BaseModel):
    """Supporting forensic indicators for explainability."""
    ela_anomaly_score: float = Field(default=0.0, description="Error Level Analysis discrepancy score (0 to 1)")
    fft_high_freq_ratio: float = Field(default=0.0, description="High-frequency spectral energy ratio")
    laplacian_variance: float = Field(default=0.0, description="Edge/blur variance metric")
    color_inconsistency: float = Field(default=0.0, description="Chromatic gradient inconsistency")
    metadata_anomalies: List[str] = Field(default_factory=list, description="Suspicious metadata indicators")


class DetectionResult(BaseModel):
    """Structured result returned by all deep learning & forensic detectors."""
    prediction: Literal["real", "fake", "uncertain"] = Field(
        ..., description="'real' (genuine), 'fake' (synthetic/manipulated), or 'uncertain'"
    )
    confidence: float = Field(..., description="Confidence score of prediction (0.0 to 1.0)")
    real_probability: float = Field(..., description="Model probability that media is genuine (0.0 to 1.0)")
    fake_probability: float = Field(..., description="Model probability that media is synthetic/manipulated (0.0 to 1.0)")
    synthetic_probability: float = Field(..., description="Alias for fake_probability (0.0 to 1.0)")
    model_name: str = Field(..., description="Identifier of the model used")
    model_type: str = Field(..., description="'mobilenet_v3', 'efficientnet', 'prototype_demo', 'ensemble'")
    is_demo_mode: bool = Field(default=False, description="True if using prototype/development inference")
    processing_time_ms: float = Field(..., description="Inference latency in milliseconds")
    forensic_metrics: Optional[ForensicMetrics] = None
    feature_breakdown: Dict[str, float] = Field(default_factory=dict)
    explanation: str = Field(default="", description="Forensic reasoning and interpretability text")


class BaseDetector(ABC):
    """Abstract base class for all synthetic media detectors."""

    def __init__(self, name: str, model_type: str, is_demo_mode: bool = False, uncertainty_threshold: float = 0.60):
        self.name = name
        self.model_type = model_type
        self.is_demo_mode = is_demo_mode
        self.uncertainty_threshold = uncertainty_threshold

    @abstractmethod
    def predict(self, image_bytes: bytes) -> DetectionResult:
        """
        Analyze a normalized JPEG image for synthetic media manipulation.
        
        Args:
            image_bytes: Standard JPEG image byte stream.
            
        Returns:
            DetectionResult with classification, probabilities, and forensic indicators.
        """
        pass

    def predict_batch(self, images_bytes: List[bytes]) -> List[DetectionResult]:
        """
        Batch prediction over a list of normalized JPEG images.
        """
        return [self.predict(img) for img in images_bytes]
