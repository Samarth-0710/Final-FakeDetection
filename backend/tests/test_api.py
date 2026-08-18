"""
End-to-End API Integration Tests with FastAPI TestClient.
"""

import io
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from backend.app.main import app

client = TestClient(app)


def create_test_image_bytes(fmt="PNG"):
    img = Image.new("RGB", (100, 100), color=(200, 50, 150))
    buf = io.BytesIO()
    img.save(buf, format=fmt)
    return buf.getvalue()


def test_api_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "blockchain_status" in data


def test_api_models():
    response = client.get("/api/models")
    assert response.status_code == 200
    data = response.json()
    assert len(data["available_models"]) >= 3


def test_api_media_normalize():
    img_bytes = create_test_image_bytes("PNG")
    response = client.post(
        "/api/media/normalize",
        files={"file": ("test.png", img_bytes, "image/png")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert data["normalization"]["original_format"] == "PNG"
    assert data["normalization"]["normalized_format"] == "JPEG"


def test_api_detect_image():
    img_bytes = create_test_image_bytes("PNG")
    response = client.post(
        "/api/detect/image",
        files={"file": ("sample.png", img_bytes, "image/png")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["prediction"] in ("real", "fake", "uncertain")
    assert 0.0 <= data["confidence"] <= 1.0
    assert 0.0 <= data["real_probability"] <= 1.0
    assert 0.0 <= data["fake_probability"] <= 1.0
    assert data["media_type"] == "image"
    assert data["normalized_format"] == "jpeg"
    assert "forensic_metrics" in data


def test_api_auth_register_and_verify():
    video_bytes = b"mock_video_mp4_bytes_for_auth_testing_2026"
    
    # 1. Register video
    reg_response = client.post(
        "/api/auth/register-video",
        files={"file": ("evidence.mp4", video_bytes, "video/mp4")},
        data={"title": "Courtroom Evidence Master", "creator": "Police Dept Forensic Lab"}
    )
    assert reg_response.status_code == 200
    reg_data = reg_response.json()
    assert reg_data["success"] is True
    assert reg_data["tx_hash"].startswith("0x")
    assert "certificate" in reg_data
    
    # 2. Verify authentic video
    verify_response = client.post(
        "/api/auth/verify-video",
        files={"file": ("evidence.mp4", video_bytes, "video/mp4")}
    )
    assert verify_response.status_code == 200
    verify_data = verify_response.json()
    assert verify_data["is_authentic"] is True
    assert verify_data["status"] == "AUTHENTIC"

    # 3. Verify tampered video
    tampered_bytes = b"mock_video_mp4_bytes_TAMPERED_MODIFIED_2026"
    tampered_response = client.post(
        "/api/auth/verify-video",
        files={"file": ("evidence.mp4", tampered_bytes, "video/mp4")}
    )
    assert tampered_response.status_code == 200
    tampered_data = tampered_response.json()
    assert tampered_data["is_authentic"] is False
    assert tampered_data["status"] == "TAMPERED"
