export interface NormalizationMetrics {
  original_format: string;
  normalized_format: string;
  original_size_bytes: number;
  normalized_size_bytes: number;
  width: number;
  height: number;
  compression_ratio: number;
  size_change_percentage?: number;
  is_compressed?: boolean;
  sha256_hash: string;
  is_normalized: boolean;
}

export interface ForensicMetrics {
  ela_anomaly_score: number;
  fft_high_freq_ratio: number;
  laplacian_variance: number;
  color_inconsistency: number;
  metadata_anomalies: string[];
  ela_heatmap?: string;
  fft_spectrum?: string;
}

export interface ImageDetectionResponse {
  id: string;
  prediction: "real" | "fake" | "uncertain";
  confidence: number;
  real_probability: number;
  fake_probability: number;
  synthetic_probability: number;
  media_type: "image";
  file_name: string;
  normalized_format: string;
  normalization: NormalizationMetrics;
  model: string;
  model_type: string;
  is_demo_mode: boolean;
  processing_time_ms: number;
  forensic_metrics?: ForensicMetrics;
  feature_breakdown: Record<string, number>;
  explanation: string;
  created_at: string;
}

export interface VideoFrameDetection {
  frame_index: number;
  timestamp_sec: number;
  prediction: "real" | "fake" | "uncertain";
  confidence: number;
  real_probability: number;
  fake_probability: number;
  synthetic_probability: number;
  sha256_hash: string;
  normalization: Record<string, any>;
  forensic_metrics?: ForensicMetrics;
}

export interface VideoDetectionResponse {
  id: string;
  prediction: "real" | "fake" | "uncertain";
  confidence: number;
  real_probability: number;
  fake_probability: number;
  synthetic_probability: number;
  media_type: "video";
  file_name: string;
  video_sha256: string;
  merkle_root: string;
  sample_frames_count: number;
  total_video_frames: number;
  fps: number;
  duration_sec: number;
  resolution: string;
  codec: string;
  model: string;
  model_type: string;
  is_demo_mode: boolean;
  aggregation_method?: string;
  processing_time_ms: number;
  frames: VideoFrameDetection[];
  suspicious_frames_count: number;
  temporal_variance: number;
  explanation: string;
  created_at: string;
}

export interface MinimumFrameExperimentItem {
  frames_count: number;
  prediction: "real" | "fake" | "uncertain";
  confidence: number;
  real_probability: number;
  fake_probability: number;
  synthetic_probability: number;
  processing_time_ms: number;
  computational_cost_units: number;
  suspicious_frames: number;
  temporal_variance: number;
}

export interface MinimumFrameExperimentResponse {
  file_name: string;
  duration_sec: number;
  total_frames: number;
  resolution: string;
  model_name: string;
  is_demo_mode: boolean;
  disclaimer: string;
  benchmark_results: MinimumFrameExperimentItem[];
  optimal_recommendation: string;
}

export interface DigitalCertificate {
  certificate_id: string;
  title: string;
  creator: string;
  transaction_hash: string;
  block_number: number;
  block_hash: string;
  timestamp: string;
  cryptographic_proof: {
    algorithm: string;
    video_sha256: string;
    merkle_root: string;
  };
  issuer: string;
  blockchain_provider?: string;
  verification_url: string;
}

export interface VideoRegistrationResponse {
  success: boolean;
  tx_hash: string;
  block_number: number;
  block_hash: string;
  timestamp: string;
  video_sha256: string;
  merkle_root: string;
  file_name: string;
  file_size_bytes: number;
  frame_count: number;
  certificate: DigitalCertificate;
  blockchain_provider: string;
  message: string;
}

export interface VideoVerificationResponse {
  is_authentic: boolean;
  status: "AUTHENTIC" | "TAMPERED" | "UNKNOWN";
  computed_sha256: string;
  blockchain_provider: string;
  registered_record?: {
    block_number: number;
    block_hash: string;
    timestamp: string;
    tx_hash: string;
    owner: string;
    title: string;
    merkle_root: string;
    file_name: string;
    file_size_bytes: number;
    video_sha256: string;
  };
  tamper_diff?: {
    original_hash: string;
    candidate_hash: string;
    discrepancy: string;
  };
  message: string;
}

export interface ModelEvaluationMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  roc_auc: number;
  confusion_matrix: number[][];
  test_samples: number;
  dataset_type: string;
  transparency_notice: string;
}

export interface ModelInfo {
  id: string;
  name: string;
  type: string;
  is_active: boolean;
  is_demo_mode: boolean;
  description: string;
  accuracy?: number;
  evaluation_metrics?: ModelEvaluationMetrics;
  supported_formats: string[];
}

export interface ModelsListResponse {
  active_detector: string;
  available_models: ModelInfo[];
  ensemble_enabled: boolean;
  weights_available: boolean;
  evaluation_metrics?: ModelEvaluationMetrics;
}

export interface SystemHealth {
  status: string;
  version: string;
  environment: string;
  active_model: string;
  is_demo_mode: boolean;
  blockchain_status: {
    block_height: number;
    total_registrations: number;
    is_chain_valid: boolean;
    latest_block_hash: string;
    network: string;
  };
  database_connected: boolean;
  device: string;
}

export interface HistoryItem {
  id: string;
  media_type: "image" | "video";
  file_name: string;
  original_format: string;
  normalized_format: string;
  file_size_bytes: number;
  prediction: "real" | "fake" | "uncertain";
  confidence: number;
  real_probability?: number;
  fake_probability?: number;
  synthetic_probability: number;
  model_name: string;
  model_type: string;
  is_demo_mode: boolean;
  processing_time_ms: number;
  sample_frames_count?: number;
  media_sha256?: string;
  merkle_root?: string;
  blockchain_tx_hash?: string;
  created_at: string;
  forensic_metrics?: ForensicMetrics;
  feature_breakdown?: Record<string, number>;
  video_frames?: VideoFrameDetection[];
}

export interface HistorySummary {
  total_scans: number;
  synthetic_detected: number;
  real_verified: number;
  tampered_files: number;
  synthetic_rate: number;
  image_scans: number;
  video_scans: number;
  blockchain_registrations: number;
  avg_frames_analyzed: number;
  avg_processing_time_ms: number;
}
