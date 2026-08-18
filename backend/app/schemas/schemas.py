"""
Pydantic Schemas for API Requests, Responses, Forensic Analytics, Minimum-Frame Experiments, and Blockchain Credentials.
Strictly separates AI Detection (REAL / FAKE / UNCERTAIN) from Blockchain Verification (AUTHENTIC / TAMPERED / UNKNOWN).
"""

from typing import List, Dict, Any, Optional, Literal
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Normalization Schemas
# ---------------------------------------------------------------------------

class NormalizationMetrics(BaseModel):
    original_format: str
    normalized_format: str = "JPEG"
    original_size_bytes: int
    normalized_size_bytes: int
    width: int
    height: int
    compression_ratio: float
    size_change_percentage: Optional[float] = 0.0
    is_compressed: Optional[bool] = False
    sha256_hash: str
    is_normalized: bool = True


class NormalizeImageResponse(BaseModel):
    success: bool
    normalization: NormalizationMetrics
    message: str


# ---------------------------------------------------------------------------
# AI Detection Schemas (REAL / FAKE / UNCERTAIN)
# ---------------------------------------------------------------------------

class ForensicMetricsSchema(BaseModel):
    ela_anomaly_score: float = Field(..., description="Error Level Analysis score (0 to 1)")
    fft_high_freq_ratio: float = Field(..., description="Fourier high frequency ratio")
    laplacian_variance: float = Field(..., description="Edge variance")
    color_inconsistency: float = Field(..., description="Color channel inconsistency")
    metadata_anomalies: List[str] = Field(default_factory=list)
    ela_heatmap: Optional[str] = Field(None, description="Base64 ELA heatmap")
    fft_spectrum: Optional[str] = Field(None, description="Base64 FFT spectrum")


class ImageDetectionResponse(BaseModel):
    id: str
    prediction: Literal["real", "fake", "uncertain"] = Field(
        ..., description="'real' (genuine), 'fake' (synthetic/manipulated), or 'uncertain'"
    )
    confidence: float = Field(..., description="Confidence score between 0.0 and 1.0")
    real_probability: float = Field(..., description="Probability media is genuine (0.0 to 1.0)")
    fake_probability: float = Field(..., description="Probability media is synthetic/manipulated (0.0 to 1.0)")
    synthetic_probability: float = Field(..., description="Alias for fake_probability (0.0 to 1.0)")
    media_type: str = "image"
    file_name: str
    normalized_format: str = "jpeg"
    normalization: NormalizationMetrics
    model: str
    model_type: str
    is_demo_mode: bool
    processing_time_ms: float
    forensic_metrics: Optional[ForensicMetricsSchema] = None
    feature_breakdown: Dict[str, float] = Field(default_factory=dict)
    explanation: str
    created_at: str


class VideoFrameDetection(BaseModel):
    frame_index: int
    timestamp_sec: float
    prediction: Literal["real", "fake", "uncertain"]
    confidence: float
    real_probability: float
    fake_probability: float
    synthetic_probability: float
    sha256_hash: str
    normalization: Dict[str, Any]
    forensic_metrics: Optional[ForensicMetricsSchema] = None


class VideoDetectionResponse(BaseModel):
    id: str
    prediction: Literal["real", "fake", "uncertain"] = Field(
        ..., description="'real' (genuine), 'fake' (synthetic/manipulated), or 'uncertain'"
    )
    confidence: float = Field(..., description="Aggregated confidence score")
    real_probability: float = Field(..., description="Aggregated real probability")
    fake_probability: float = Field(..., description="Aggregated fake probability")
    synthetic_probability: float = Field(..., description="Alias for fake_probability")
    media_type: str = "video"
    file_name: str
    video_sha256: str
    merkle_root: str
    sample_frames_count: int
    total_video_frames: int
    fps: float
    duration_sec: float
    resolution: str
    codec: str
    model: str
    model_type: str
    is_demo_mode: bool
    aggregation_method: str = "mean"
    processing_time_ms: float
    frames: List[VideoFrameDetection]
    suspicious_frames_count: int
    temporal_variance: float
    explanation: str
    created_at: str


# ---------------------------------------------------------------------------
# Minimum-Frame Experiment Benchmark Schemas
# ---------------------------------------------------------------------------

class MinimumFrameExperimentItem(BaseModel):
    frames_count: int = Field(..., description="Sample frame count N (e.g. 1, 3, 5, 10)")
    prediction: Literal["real", "fake", "uncertain"] = Field(..., description="'real', 'fake', or 'uncertain'")
    confidence: float = Field(..., description="Aggregated confidence")
    real_probability: float = Field(..., description="Aggregated real score")
    fake_probability: float = Field(..., description="Aggregated fake score")
    synthetic_probability: float = Field(..., description="Alias for fake_probability")
    processing_time_ms: float = Field(..., description="Actual execution latency in milliseconds")
    computational_cost_units: float = Field(..., description="Normalized computational FLOPs/energy index")
    suspicious_frames: int
    temporal_variance: float


class MinimumFrameExperimentResponse(BaseModel):
    file_name: str
    duration_sec: float
    total_frames: int
    resolution: str
    model_name: str
    is_demo_mode: bool
    disclaimer: str
    benchmark_results: List[MinimumFrameExperimentItem]
    optimal_recommendation: str


# ---------------------------------------------------------------------------
# Blockchain Authentication Schemas (AUTHENTIC / TAMPERED / UNKNOWN)
# ---------------------------------------------------------------------------

class VideoRegistrationRequest(BaseModel):
    title: str = Field(default="Original Video Proof", description="Video title or description")
    creator: str = Field(default="Forensic Authority Node", description="Signing authority or creator")


class CertificateProof(BaseModel):
    algorithm: str
    video_sha256: str
    merkle_root: str


class DigitalCertificate(BaseModel):
    certificate_id: str
    title: str
    creator: str
    transaction_hash: str
    block_number: int
    block_hash: str
    timestamp: str
    cryptographic_proof: CertificateProof
    issuer: str
    blockchain_provider: str
    verification_url: str


class VideoRegistrationResponse(BaseModel):
    success: bool
    tx_hash: str
    block_number: int
    block_hash: str
    timestamp: str
    video_sha256: str
    merkle_root: str
    file_name: str
    file_size_bytes: int
    frame_count: int
    certificate: DigitalCertificate
    blockchain_provider: str
    message: str


class VideoVerificationResponse(BaseModel):
    is_authentic: bool
    status: Literal["AUTHENTIC", "TAMPERED", "UNKNOWN"]
    computed_sha256: str
    blockchain_provider: str
    registered_record: Optional[Dict[str, Any]] = None
    tamper_diff: Optional[Dict[str, Any]] = None
    message: str


# ---------------------------------------------------------------------------
# Model Evaluation & Telemetry Schemas
# ---------------------------------------------------------------------------

class ModelEvaluationMetrics(BaseModel):
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    roc_auc: float
    confusion_matrix: List[List[int]]
    test_samples: int
    dataset_type: str
    transparency_notice: str


class ModelInfo(BaseModel):
    id: str
    name: str
    type: str
    is_active: bool
    is_demo_mode: bool
    description: str
    accuracy: Optional[float] = None
    evaluation_metrics: Optional[ModelEvaluationMetrics] = None
    supported_formats: List[str] = ["JPEG", "PNG", "WEBP", "BMP", "TIFF"]


class ModelsListResponse(BaseModel):
    active_detector: str
    available_models: List[ModelInfo]
    ensemble_enabled: bool
    weights_available: bool
    evaluation_metrics: Optional[ModelEvaluationMetrics] = None


class SystemHealthResponse(BaseModel):
    status: str
    version: str
    environment: str
    active_model: str
    is_demo_mode: bool
    blockchain_status: Dict[str, Any]
    database_connected: bool
    device: str
