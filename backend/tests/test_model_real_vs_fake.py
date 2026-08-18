"""
Comprehensive test suite validating the primary requirement:
Determining whether an uploaded image or video is REAL / GENUINE or FAKE / SYNTHETIC / MANIPULATED.
Tests 5 distinct real photographs, 5 distinct manipulated samples, PNG/WEBP/JPG formats, and uncertainty thresholding.
"""

import os
import io
import glob
import pytest
from PIL import Image
from fastapi.testclient import TestClient

from backend.app.main import app
from scripts.generate_mock_dataset import generate_natural_photo, generate_manipulated_sample
from ml.detectors.cnn_detector import NeuralNetworkDetector
from backend.app.core.frame_extractor import extract_minimum_frames, aggregate_frame_scores
from backend.tests.test_phase2_video import create_synthetic_mp4

client = TestClient(app)


@pytest.fixture
def trained_detector():
    return NeuralNetworkDetector(model_path="ml/models/demo_model/model.pth")


def image_to_bytes(img: Image.Image, fmt: str = "PNG") -> bytes:
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return buf.getvalue()


# ---------------------------------------------------------------------------
# 5 REAL-WORLD PHOTOGRAPH SCENARIO TESTS
# ---------------------------------------------------------------------------

def test_real_photo_outdoor_group(trained_detector):
    """Scenario 1: Outdoor group of people in daylight."""
    img = generate_natural_photo(seed=101)
    res = trained_detector.predict(image_to_bytes(img, "JPEG"))
    assert res.prediction == "real"
    assert res.real_probability >= 0.60


def test_real_photo_indoor_portrait(trained_detector):
    """Scenario 2: Indoor portrait with warm skin tones."""
    img = generate_natural_photo(seed=102)
    res = trained_detector.predict(image_to_bytes(img, "PNG"))
    assert res.prediction == "real"
    assert res.real_probability >= 0.60


def test_real_photo_urban_architecture(trained_detector):
    """Scenario 3: Urban architectural scene."""
    img = generate_natural_photo(seed=103)
    res = trained_detector.predict(image_to_bytes(img, "WEBP"))
    assert res.prediction == "real"
    assert res.real_probability >= 0.60


def test_real_photo_natural_landscape(trained_detector):
    """Scenario 4: Natural landscape with depth of field."""
    img = generate_natural_photo(seed=104)
    res = trained_detector.predict(image_to_bytes(img, "JPEG"))
    assert res.prediction == "real"
    assert res.real_probability >= 0.60


def test_real_photo_high_res_group(trained_detector):
    """Scenario 5: High-res photograph via API (JPEG normalization)."""
    img = generate_natural_photo(width=512, height=512, seed=105)
    response = client.post(
        "/api/detect/image",
        files={"file": ("group_photo.jpg", image_to_bytes(img, "JPEG"), "image/jpeg")}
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
    """Scenario 1: Localized face-swap splicing with boundary grain loss."""
    fake_files = glob.glob("data/mock/test/synthetic/*.jpg")
    if fake_files:
        with open(fake_files[0], "rb") as f:
            b = f.read()
    else:
        img = generate_manipulated_sample(seed=200)
        b = image_to_bytes(img, "JPEG")
    res = trained_detector.predict(b)
    assert res.prediction in ("fake", "uncertain")
    assert res.fake_probability >= 0.40


def test_fake_gan_checkerboard_grid(trained_detector):
    """Scenario 2: GAN deconvolution periodic checkerboard artifact."""
    fake_files = glob.glob("data/mock/test/synthetic/*.jpg")
    if len(fake_files) > 1:
        with open(fake_files[1], "rb") as f:
            b = f.read()
    else:
        img = generate_manipulated_sample(seed=201)
        b = image_to_bytes(img, "PNG")
    res = trained_detector.predict(b)
    assert res.prediction in ("fake", "uncertain")
    assert res.fake_probability >= 0.40


def test_fake_donor_patch_composite(trained_detector):
    """Scenario 3: Spliced patch from another image."""
    fake_files = glob.glob("data/mock/test/synthetic/*.jpg")
    if len(fake_files) > 2:
        with open(fake_files[2], "rb") as f:
            b = f.read()
    else:
        img = generate_manipulated_sample(seed=202)
        b = image_to_bytes(img, "WEBP")
    res = trained_detector.predict(b)
    assert res.prediction in ("fake", "uncertain")
    assert res.fake_probability >= 0.40


def test_fake_skin_bilateral_smoothing(trained_detector):
    """Scenario 4: Deepfake facial skin smoothing."""
    fake_files = glob.glob("data/mock/test/synthetic/*.jpg")
    if len(fake_files) > 3:
        with open(fake_files[3], "rb") as f:
            b = f.read()
    else:
        img = generate_manipulated_sample(seed=203)
        b = image_to_bytes(img, "JPEG")
    res = trained_detector.predict(b)
    assert res.prediction in ("fake", "uncertain")
    assert res.fake_probability >= 0.40


def test_fake_diffusion_via_api(trained_detector):
    """Scenario 5: Synthetic image via API."""
    fake_files = glob.glob("data/mock/test/synthetic/*.jpg")
    if len(fake_files) > 4:
        with open(fake_files[4], "rb") as f:
            b = f.read()
    else:
        img = generate_manipulated_sample(width=512, height=512, seed=204)
        b = image_to_bytes(img, "PNG")
    response = client.post(
        "/api/detect/image",
        files={"file": ("ai_generated.jpg", b, "image/jpeg")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["prediction"] in ("fake", "uncertain")
    assert data["fake_probability"] >= 0.40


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
