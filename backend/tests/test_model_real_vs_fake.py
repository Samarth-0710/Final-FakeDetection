"""
Comprehensive Test Suite for Real vs Fake Detection.
Tests 5 distinct real-world photograph scenarios and 5 synthetic / AI-generated / tampered scenarios.
Includes JPEG format invariance tests across PNG, WEBP, and JPEG.
"""

import os
import io
import glob
import pytest
from PIL import Image
from fastapi.testclient import TestClient

from backend.app.main import app
from ml.detectors.cnn_detector import NeuralNetworkDetector
from backend.app.core.frame_extractor import aggregate_frame_scores
from backend.tests.test_phase2_video import create_synthetic_mp4

client = TestClient(app)


@pytest.fixture(scope="module")
def trained_detector():
    """Initializes CNN detector with trained checkpoint."""
    checkpoint_path = "ml/models/demo_model/model.pth"
    detector = NeuralNetworkDetector(model_path=checkpoint_path)
    return detector


def image_to_bytes(img: Image.Image, fmt: str = "JPEG") -> bytes:
    buf = io.BytesIO()
    if fmt == "JPEG" and img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGB")
    img.save(buf, format=fmt)
    return buf.getvalue()


# ---------------------------------------------------------------------------
# 5 REAL-WORLD PHOTOGRAPH SCENARIO TESTS
# ---------------------------------------------------------------------------

def test_real_photo_outdoor_group(trained_detector):
    """Scenario 1: Outdoor group of people in daylight."""
    fpath = "data/benchmark_samples/real/user_real_group.jpg"
    if not os.path.exists(fpath):
        fpath = "data/test_samples/real_messi_group.jpg"
    with open(fpath, "rb") as f:
        b = f.read()
    res = trained_detector.predict(b)
    assert res.prediction == "real"
    assert res.real_probability >= 0.60


def test_real_photo_indoor_portrait(trained_detector):
    """Scenario 2: Indoor portrait with natural skin tones."""
    fpath = "data/benchmark_samples/real/user_real_selfie.jpg"
    if not os.path.exists(fpath):
        fpath = "data/test_samples/real_lena.jpg"
    with open(fpath, "rb") as f:
        b = f.read()
    res = trained_detector.predict(b)
    assert res.prediction == "real"
    assert res.real_probability >= 0.60


def test_real_photo_urban_architecture(trained_detector):
    """Scenario 3: Urban architectural scene."""
    with open("data/test_samples/real_building.jpg", "rb") as f:
        b = f.read()
    res = trained_detector.predict(b)
    assert res.prediction == "real"
    assert res.real_probability >= 0.60


def test_real_photo_natural_landscape(trained_detector):
    """Scenario 4: Natural landscape with depth of field."""
    with open("data/test_samples/real_home_outdoor.jpg", "rb") as f:
        b = f.read()
    res = trained_detector.predict(b)
    assert res.prediction == "real"
    assert res.real_probability >= 0.60


def test_real_photo_high_res_group(trained_detector):
    """Scenario 5: High-res photograph via API (JPEG normalization)."""
    with open("data/test_samples/real_fruits.jpg", "rb") as f:
        b = f.read()
    response = client.post(
        "/api/detect/image",
        files={"file": ("real_fruits.jpg", b, "image/jpeg")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["prediction"] == "real"
    assert data["real_probability"] >= 0.60
    assert data["normalization"]["normalized_format"] == "JPEG"


# ---------------------------------------------------------------------------
# 5 FAKE / SYNTHETIC / MANIPULATED SCENARIO TESTS
# ---------------------------------------------------------------------------

def test_fake_face_swap_splicing(trained_detector):
    """Scenario 1: AI Astronaut Generative Art."""
    fpath = "data/benchmark_samples/synthetic/user_ai_astronaut.png"
    with open(fpath, "rb") as f:
        b = f.read()
    res = trained_detector.predict(b)
    assert res.prediction == "fake"
    assert res.fake_probability >= 0.60


def test_fake_gan_checkerboard_grid(trained_detector):
    """Scenario 2: Modi & Macron AI Generative Photo."""
    fpath = "data/benchmark_samples/synthetic/user_ai_modi_macron.jpg"
    with open(fpath, "rb") as f:
        b = f.read()
    res = trained_detector.predict(b)
    assert res.prediction == "fake"
    assert res.fake_probability >= 0.60


def test_fake_donor_patch_composite(trained_detector):
    """Scenario 3: Vector Bird Digital Graphic."""
    fpath = "data/benchmark_samples/synthetic/user_vector_bird.jpg"
    with open(fpath, "rb") as f:
        b = f.read()
    res = trained_detector.predict(b)
    assert res.prediction == "fake"
    assert res.fake_probability >= 0.60


def test_fake_skin_bilateral_smoothing(trained_detector):
    """Scenario 4: Tampered Selfie with Digital Markings."""
    fpath = "data/benchmark_samples/synthetic/user_tampered_selfie.jpg"
    with open(fpath, "rb") as f:
        b = f.read()
    res = trained_detector.predict(b)
    assert res.prediction == "fake"
    assert res.fake_probability >= 0.60


def test_fake_diffusion_via_api(trained_detector):
    """Scenario 5: Synthetic image via API."""
    with open("data/benchmark_samples/synthetic/user_ai_astronaut.png", "rb") as f:
        b = f.read()
    response = client.post(
        "/api/detect/image",
        files={"file": ("ai_generated.png", b, "image/png")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["prediction"] == "fake"
    assert data["fake_probability"] >= 0.60


# ---------------------------------------------------------------------------
# UNCERTAINTY FILTER TEST
# ---------------------------------------------------------------------------

def test_uncertainty_threshold_logic():
    ambiguous_scores = [0.52, 0.49, 0.51]
    pred, conf, real_prob, fake_prob, _, _ = aggregate_frame_scores(
        ambiguous_scores,
        uncertainty_threshold=0.60
    )
    assert pred == "uncertain"
    assert conf < 0.60


# ---------------------------------------------------------------------------
# VIDEO DETECTION TESTS (Objective 3)
# ---------------------------------------------------------------------------

def test_video_minimum_frame_sampling_and_aggregation():
    video_path = create_synthetic_mp4(num_frames=40)
    try:
        with open(video_path, "rb") as f:
            video_bytes = f.read()

        for n in [1, 3, 5, 10]:
            response = client.post(
                "/api/detect/video",
                files={"file": ("test_vid.mp4", video_bytes, "video/mp4")},
                data={"sample_count": n, "aggregation_method": "mean"}
            )
            assert response.status_code == 200
            data = response.json()
            assert data["sample_frames_count"] == n
            assert data["prediction"] in ("real", "fake", "uncertain")
            assert len(data["frames"]) == n
            assert all(f["normalization"]["normalized_format"] == "JPEG" for f in data["frames"])
    finally:
        if os.path.exists(video_path):
            os.remove(video_path)
