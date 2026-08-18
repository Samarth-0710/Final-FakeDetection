"""
Tests for ML Detection Engine: BaseDetector, DemoImageDetector, NeuralNetworkDetector, and EnsembleDetector.
Validates REAL / FAKE / UNCERTAIN classification contracts and dual probability outputs.
"""

import io
import pytest
from PIL import Image
from ml.detectors.base import DetectionResult
from ml.detectors.demo_detector import DemoImageDetector
from ml.detectors.cnn_detector import NeuralNetworkDetector
from ml.detectors.ensemble_detector import EnsembleDetector
from backend.app.core.normalizer import normalize_to_jpeg


@pytest.fixture
def sample_jpeg_bytes() -> bytes:
    img = Image.new("RGB", (128, 128), color=(200, 100, 50))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=90)
    return buf.getvalue()


def test_demo_detector(sample_jpeg_bytes):
    detector = DemoImageDetector()
    res = detector.predict(sample_jpeg_bytes)
    
    assert isinstance(res, DetectionResult)
    assert res.prediction in ("real", "fake", "uncertain")
    assert 0.0 <= res.confidence <= 1.0
    assert 0.0 <= res.real_probability <= 1.0
    assert 0.0 <= res.fake_probability <= 1.0
    assert res.is_demo_mode is True
    assert res.model_type == "prototype_demo"
    assert res.processing_time_ms > 0
    assert res.forensic_metrics is not None
    assert "error_level_analysis" in res.feature_breakdown


def test_cnn_detector(sample_jpeg_bytes):
    detector = NeuralNetworkDetector(model_path="ml/models/demo_model/model.pth")
    res = detector.predict(sample_jpeg_bytes)
    
    assert isinstance(res, DetectionResult)
    assert res.prediction in ("real", "fake", "uncertain")
    assert 0.0 <= res.confidence <= 1.0
    assert 0.0 <= res.real_probability <= 1.0
    assert 0.0 <= res.fake_probability <= 1.0
    assert res.processing_time_ms > 0


def test_ensemble_detector(sample_jpeg_bytes):
    d1 = DemoImageDetector()
    d2 = NeuralNetworkDetector(model_path="ml/models/demo_model/model.pth")
    ensemble = EnsembleDetector([(d1, 0.5), (d2, 0.5)])
    
    res = ensemble.predict(sample_jpeg_bytes)
    assert isinstance(res, DetectionResult)
    assert res.model_type == "ensemble"
    assert len(res.feature_breakdown) > 0


def test_detector_batch_prediction(sample_jpeg_bytes):
    detector = DemoImageDetector()
    batch = [sample_jpeg_bytes, sample_jpeg_bytes]
    results = detector.predict_batch(batch)
    
    assert len(results) == 2
    assert all(isinstance(r, DetectionResult) for r in results)
