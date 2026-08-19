"""
Demo / Prototype Heuristic Detector.
Provides transparent, explainable forensic inference calibrated against baseline natural photographs.
Clearly tags predictions as prototype demo results.
"""

import time
import io
import numpy as np
from PIL import Image
from typing import Dict, Any

from ml.detectors.base import BaseDetector, DetectionResult, ForensicMetrics
from ml.utils.forensics import (
    compute_error_level_analysis,
    compute_fft_spectrum_analysis,
    compute_laplacian_edge_variance
)


class DemoImageDetector(BaseDetector):
    """
    Forensic heuristic detector for prototype demonstration.
    Calibrated against baseline photographic properties.
    """

    def __init__(self, name: str = "Prototype Forensic Analyzer (Demo)", uncertainty_threshold: float = 0.60):
        super().__init__(name=name, model_type="prototype_demo", is_demo_mode=True, uncertainty_threshold=uncertainty_threshold)

    def predict(self, image_bytes: bytes) -> DetectionResult:
        start_time = time.perf_counter()
        
        # Compute forensic components
        ela_score, _ = compute_error_level_analysis(image_bytes, quality=90)
        fft_ratio, _ = compute_fft_spectrum_analysis(image_bytes)
        lap_var = compute_laplacian_edge_variance(image_bytes)
        
        # Analyze color channel gradient standard deviations
        try:
            img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
            arr = np.asarray(img, dtype=np.float32)
            r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
            rg_diff = np.std(r - g)
            gb_diff = np.std(g - b)
            color_inconsistency = float(min(1.0, (rg_diff + gb_diff) / 100.0))
        except Exception:
            color_inconsistency = 0.2
        
        # Calibrated relative to natural photo baseline (ELA ~0.35, FFT ~0.50)
        ela_anomaly = max(0.0, (ela_score - 0.45) / 0.55)
        fft_anomaly = max(0.0, (fft_ratio - 0.60) / 0.40)
        
        manip_score = (0.50 * ela_anomaly) + (0.35 * fft_anomaly) + (0.15 * color_inconsistency)
        fake_prob = float(np.clip(manip_score, 0.05, 0.95))
        real_prob = float(1.0 - fake_prob)
        
        max_prob = max(fake_prob, real_prob)
        if max_prob < self.uncertainty_threshold or abs(fake_prob - real_prob) < 0.12:
            prediction = "uncertain"
            confidence = max_prob
            explanation = f"Prototype Demo: Inconclusive forensic signals (Real: {real_prob*100:.1f}%, Fake: {fake_prob*100:.1f}%)."
        elif fake_prob >= 0.50:
            prediction = "fake"
            confidence = fake_prob
            explanation = f"Prototype Demo: Heuristic indicators flag potential synthetic manipulation (Fake prob: {fake_prob*100:.1f}%)."
        else:
            prediction = "real"
            confidence = real_prob
            explanation = f"Prototype Demo: Heuristic indicators consistent with genuine photographic imagery (Real prob: {real_prob*100:.1f}%)."
            
        processing_time = (time.perf_counter() - start_time) * 1000.0
        
        forensic_metrics = ForensicMetrics(
            ela_anomaly_score=round(ela_score, 4),
            fft_high_freq_ratio=round(fft_ratio, 4),
            laplacian_variance=round(lap_var, 2),
            color_inconsistency=round(color_inconsistency, 4),
            metadata_anomalies=["JPEG compression anomaly detected"] if ela_score > 0.6 else []
        )
        
        feature_breakdown = {
            "error_level_analysis": round(ela_score, 4),
            "spectral_anomaly": round(fft_ratio, 4),
            "color_channel_gradient": round(color_inconsistency, 4),
            "edge_sharpness_variance": round(lap_var, 2),
        }
        
        return DetectionResult(
            prediction=prediction,
            confidence=round(confidence, 4),
            real_probability=round(real_prob, 4),
            fake_probability=round(fake_prob, 4),
            synthetic_probability=round(fake_prob, 4),
            model_name=self.name,
            model_type=self.model_type,
            is_demo_mode=True,
            processing_time_ms=round(processing_time, 2),
            forensic_metrics=forensic_metrics,
            feature_breakdown=feature_breakdown,
            explanation=explanation,
        )
