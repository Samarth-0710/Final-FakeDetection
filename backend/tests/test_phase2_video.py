"""
Tests for Phase 2: Video Processing, Frame Sampling (N=1,3,5,10), Aggregation, Blockchain Provider & Minimum-Frame Experiment.
"""

import os
import io
import tempfile
import pytest
import numpy as np
import cv2
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.core.frame_extractor import (
    sample_video_frames,
    aggregate_frame_scores,
    extract_minimum_frames
)
from blockchain.providers.local_provider import LocalBlockchainProvider

client = TestClient(app)


def create_synthetic_mp4(num_frames: int = 30, width: int = 128, height: int = 128, fps: int = 10) -> str:
    """Helper creating a temporary MP4 video with changing geometric pattern."""
    tmp = tempfile.NamedTemporaryFile(suffix=".mp4", delete=False)
    tmp_path = tmp.name
    tmp.close()

    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(tmp_path, fourcc, fps, (width, height))

    for i in range(num_frames):
        # Draw frame with dynamic circle position
        frame = np.zeros((height, width, 3), dtype=np.uint8)
        frame[:, :] = (i * 5 % 255, 100, 150)
        cx = int((i / num_frames) * (width - 40)) + 20
        cv2.circle(frame, (cx, height // 2), 15, (255, 255, 255), -1)
        out.write(frame)

    out.release()
    return tmp_path


def test_sample_video_frames_n_counts():
    video_path = create_synthetic_mp4(num_frames=60)
    try:
        # Test N=1
        meta1, frames1 = sample_video_frames(video_path, num_frames=1)
        assert len(frames1) == 1
        assert frames1[0].normalization_info["normalized_format"] == "JPEG"

        # Test N=3
        meta3, frames3 = sample_video_frames(video_path, num_frames=3)
        assert len(frames3) == 3

        # Test N=5
        meta5, frames5 = sample_video_frames(video_path, num_frames=5)
        assert len(frames5) == 5

        # Test N=10
        meta10, frames10 = sample_video_frames(video_path, num_frames=10)
        assert len(frames10) == 10
        assert meta10.total_frames == 60
    finally:
        if os.path.exists(video_path):
            os.remove(video_path)


def test_aggregate_frame_scores_methods():
    # Synthetic/Fake heavy scores: [0.90, 0.85, 0.20, 0.88, 0.95]
    probs = [0.90, 0.85, 0.20, 0.88, 0.95]

    # Mean aggregation
    pred_mean, conf_mean, real_mean, fake_mean, susp_mean, var_mean = aggregate_frame_scores(probs, method="mean")
    assert pred_mean == "fake"
    assert fake_mean == pytest.approx(np.mean(probs), 0.01)
    assert real_mean == pytest.approx(1.0 - np.mean(probs), 0.01)
    assert susp_mean == 4

    # Maximum aggregation
    pred_max, conf_max, real_max, fake_max, _, _ = aggregate_frame_scores(probs, method="maximum")
    assert pred_max == "fake"
    assert fake_max == 0.95

    # Majority vote aggregation (4 out of 5 are >= 0.50 -> 80%)
    pred_maj, conf_maj, real_maj, fake_maj, _, _ = aggregate_frame_scores(probs, method="majority_vote")
    assert pred_maj == "fake"
    assert fake_maj == 0.80


def test_local_blockchain_provider_statuses():
    with tempfile.NamedTemporaryFile(suffix=".json", delete=False) as tmp:
        ledger_file = tmp.name

    try:
        provider = LocalBlockchainProvider(storage_path=ledger_file)
        
        # 1. Register original asset
        orig_hash = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
        receipt = provider.register_hash(
            video_sha256=orig_hash,
            merkle_root="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
            title="Press Briefing Master",
            file_name="briefing.mp4",
            file_size_bytes=1024000,
            frame_count=10
        )
        assert receipt["tx_hash"].startswith("0x")

        # 2. Test AUTHENTIC
        auth_res = provider.verify_hash(orig_hash, file_name="briefing.mp4")
        assert auth_res["status"] == "AUTHENTIC"
        assert auth_res["is_authentic"] is True

        # 3. Test TAMPERED (same filename, modified hash)
        tampered_hash = "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc"
        tampered_res = provider.verify_hash(tampered_hash, file_name="briefing.mp4")
        assert tampered_res["status"] == "TAMPERED"
        assert tampered_res["is_authentic"] is False
        assert "original_hash" in tampered_res["tamper_diff"]

        # 4. Test UNKNOWN (unregistered file and hash)
        unknown_hash = "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd"
        unknown_res = provider.verify_hash(unknown_hash, file_name="unknown_video.mp4")
        assert unknown_res["status"] == "UNKNOWN"
        assert unknown_res["is_authentic"] is False
    finally:
        if os.path.exists(ledger_file):
            os.remove(ledger_file)


def test_api_video_experiment_endpoint():
    video_path = create_synthetic_mp4(num_frames=20)
    try:
        with open(video_path, "rb") as f:
            video_bytes = f.read()

        response = client.post(
            "/api/detect/video/experiment",
            files={"file": ("benchmark.mp4", video_bytes, "video/mp4")},
            data={"frame_counts": "1,3,5"}
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data["benchmark_results"]) == 3
        assert data["benchmark_results"][0]["frames_count"] == 1
        assert data["benchmark_results"][1]["frames_count"] == 3
        assert data["benchmark_results"][2]["frames_count"] == 5
        assert "optimal_recommendation" in data
    finally:
        if os.path.exists(video_path):
            os.remove(video_path)
