"""
Ensemble Detector: Aggregates probabilities across multiple forensic models.
Supports weighted probability averaging, anomaly voting, and cross-model agreement metrics.
"""

import time
import numpy as np
from typing import List, Dict, Tuple

from ml.detectors.base import BaseDetector, DetectionResult, ForensicMetrics


class EnsembleDetector(BaseDetector):
    """
    Combines predictions from multiple BaseDetector instances using weighted soft voting.
    """

    def __init__(
        self,
        detectors: List[Tuple[BaseDetector, float]],  # List of (detector_instance, weight)
        name: str = "Forensic Multi-Model Ensemble",
        uncertainty_threshold: float = 0.60
    ):
        super().__init__(
            name=name,
            model_type="ensemble",
            is_demo_mode=any(d.is_demo_mode for d, _ in detectors),
            uncertainty_threshold=uncertainty_threshold
        )
        self.detectors = detectors
        
        total_weight = sum(w for _, w in self.detectors)
        if total_weight > 0:
            self.normalized_weights = [w / total_weight for _, w in self.detectors]
        else:
            self.normalized_weights = [1.0 / len(self.detectors)] * len(self.detectors)

    def predict(self, image_bytes: bytes) -> DetectionResult:
        start_time = time.perf_counter()
        
        individual_results: List[DetectionResult] = []
        weighted_fake_prob = 0.0
        
        for (detector, _), weight in zip(self.detectors, self.normalized_weights):
            res = detector.predict(image_bytes)
            individual_results.append(res)
            weighted_fake_prob += weight * res.fake_probability
            
        weighted_fake_prob = float(np.clip(weighted_fake_prob, 0.01, 0.99))
        weighted_real_prob = float(1.0 - weighted_fake_prob)
        
        max_prob = max(weighted_real_prob, weighted_fake_prob)
        if max_prob < self.uncertainty_threshold or abs(weighted_fake_prob - weighted_real_prob) < 0.15:
            prediction = "uncertain"
            confidence = max_prob
            explanation = (
                f"Ensemble soft voting inconclusive across {len(self.detectors)} models "
                f"(Real: {weighted_real_prob*100:.1f}%, Fake: {weighted_fake_prob*100:.1f}%)."
            )
        elif weighted_fake_prob >= 0.50:
            prediction = "fake"
            confidence = weighted_fake_prob
            explanation = (
                f"Ensemble soft voting classified media as FAKE with {confidence*100:.1f}% confidence "
                f"(Real probability: {weighted_real_prob*100:.1f}%)."
            )
        else:
            prediction = "real"
            confidence = weighted_real_prob
            explanation = (
                f"Ensemble soft voting classified media as REAL with {confidence*100:.1f}% confidence "
                f"(Fake probability: {weighted_fake_prob*100:.1f}%)."
            )
        
        processing_time = (time.perf_counter() - start_time) * 1000.0
        
        feature_breakdown = {}
        for res in individual_results:
            feature_breakdown[f"{res.model_name}_fake_prob"] = round(res.fake_probability, 4)
            feature_breakdown[f"{res.model_name}_real_prob"] = round(res.real_probability, 4)
            feature_breakdown[f"{res.model_name}_conf"] = round(res.confidence, 4)
        
        best_metrics = None
        for res in individual_results:
            if res.forensic_metrics:
                best_metrics = res.forensic_metrics
                break
                
        return DetectionResult(
            prediction=prediction,
            confidence=round(confidence, 4),
            real_probability=round(weighted_real_prob, 4),
            fake_probability=round(weighted_fake_prob, 4),
            synthetic_probability=round(weighted_fake_prob, 4),
            model_name=self.name,
            model_type=self.model_type,
            is_demo_mode=self.is_demo_mode,
            processing_time_ms=round(processing_time, 2),
            forensic_metrics=best_metrics,
            feature_breakdown=feature_breakdown,
            explanation=explanation,
        )
