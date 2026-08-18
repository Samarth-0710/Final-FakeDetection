"""
Video Frame Extraction & Minimum-Frame Sampler.
Extracts representative keyframes from raw video files, standardizes each frame
into a normalized JPEG, and preserves raw video file integrity for cryptographic hashing.
"""

import os
import cv2
import tempfile
import numpy as np
from typing import List, Dict, Any, Tuple, Literal
from PIL import Image

from backend.app.core.normalizer import normalize_to_jpeg, ImageNormalizationResult
from blockchain.hasher import compute_sha256


class ExtractedFrame:
    """Represents a single normalized JPEG frame extracted from a video."""
    def __init__(
        self,
        frame_index: int,
        timestamp_sec: float,
        jpeg_bytes: bytes,
        sha256_hash: str,
        normalization_info: Dict[str, Any]
    ):
        self.frame_index = frame_index
        self.timestamp_sec = timestamp_sec
        self.jpeg_bytes = jpeg_bytes
        self.sha256_hash = sha256_hash
        self.normalization_info = normalization_info

    def to_dict(self) -> Dict[str, Any]:
        return {
            "frame_index": self.frame_index,
            "timestamp_sec": round(self.timestamp_sec, 3),
            "sha256_hash": self.sha256_hash,
            "normalization": self.normalization_info
        }


class VideoMetadata:
    """Metadata extracted from video container."""
    def __init__(
        self,
        total_frames: int,
        fps: float,
        duration_sec: float,
        width: int,
        height: int,
        codec: str
    ):
        self.total_frames = total_frames
        self.fps = fps
        self.duration_sec = duration_sec
        self.width = width
        self.height = height
        self.codec = codec

    def to_dict(self) -> Dict[str, Any]:
        return {
            "total_frames": self.total_frames,
            "fps": round(self.fps, 2),
            "duration_sec": round(self.duration_sec, 2),
            "width": self.width,
            "height": self.height,
            "codec": self.codec
        }


def sample_video_frames(
    video_path: str,
    num_frames: int = 5,
    jpeg_quality: int = 92
) -> Tuple[VideoMetadata, List[ExtractedFrame]]:
    """
    Reusable function: Samples num_frames evenly distributed across the entire video file
    at video_path, normalizes each extracted frame into standard JPEG bytes, and returns metadata.
    
    For example:
      Video has 300 frames:
      num_frames = 1  -> [frame 150] (center)
      num_frames = 3  -> [frame 0, 149, 299]
      num_frames = 5  -> [frame 0, 74, 149, 224, 299]
      num_frames = 10 -> [frame 0, 33, 66, ..., 299]
    """
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video file not found at path: {video_path}")

    cap = cv2.VideoCapture(video_path)
    if not cap.isOpened():
        raise ValueError("Unable to decode video stream. Format may be unsupported or corrupted.")

    try:
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = float(cap.get(cv2.CAP_PROP_FPS)) or 24.0
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        duration_sec = total_frames / fps if fps > 0 else 0.0

        fourcc_int = int(cap.get(cv2.CAP_PROP_FOURCC))
        codec = "".join([chr((fourcc_int >> 8 * i) & 0xFF) for i in range(4)]).strip() or "H264"

        metadata = VideoMetadata(
            total_frames=total_frames,
            fps=fps,
            duration_sec=duration_sec,
            width=width,
            height=height,
            codec=codec
        )

        if total_frames <= 0:
            frame_indices = [0]
        elif num_frames <= 1:
            frame_indices = [total_frames // 2]
        else:
            effective_n = min(num_frames, total_frames)
            frame_indices = np.linspace(0, total_frames - 1, effective_n, dtype=int).tolist()

        extracted_frames: List[ExtractedFrame] = []

        for idx in frame_indices:
            cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
            ret, frame_bgr = cap.read()
            if not ret or frame_bgr is None:
                continue

            frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
            pil_img = Image.fromarray(frame_rgb)

            import io
            buf = io.BytesIO()
            pil_img.save(buf, format="PNG")
            raw_png_bytes = buf.getvalue()

            # Universal JPEG Normalization
            norm_res = normalize_to_jpeg(raw_png_bytes, quality=jpeg_quality)
            timestamp_sec = idx / fps if fps > 0 else 0.0
            frame_hash = compute_sha256(norm_res.jpeg_bytes)

            extracted_frames.append(
                ExtractedFrame(
                    frame_index=idx,
                    timestamp_sec=timestamp_sec,
                    jpeg_bytes=norm_res.jpeg_bytes,
                    sha256_hash=frame_hash,
                    normalization_info=norm_res.to_dict()
                )
            )

        return metadata, extracted_frames
    finally:
        cap.release()


def extract_minimum_frames(
    video_bytes: bytes,
    sample_count: int = 10,
    sampling_strategy: str = "uniform",
    jpeg_quality: int = 92
) -> Tuple[VideoMetadata, List[ExtractedFrame]]:
    """
    Extracts a minimum set of frames from raw video bytes by writing to a secure
    temporary file, executing sample_video_frames, and ensuring strict cleanup.
    """
    with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as tmp:
        tmp.write(video_bytes)
        tmp_path = tmp.name

    try:
        return sample_video_frames(tmp_path, num_frames=sample_count, jpeg_quality=jpeg_quality)
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except Exception:
                pass


def aggregate_frame_scores(
    fake_probabilities: List[float],
    method: str = "mean",
    threshold: float = 0.50,
    uncertainty_threshold: float = 0.60
) -> Tuple[str, float, float, float, int, float]:
    """
    Aggregates frame-level fake probabilities into an overall video classification.
    
    Methods:
      - 'mean': Arithmetic average of all frame probabilities.
      - 'maximum': Peak synthetic anomaly score across all frames.
      - 'majority_vote': Binary vote on each frame (>0.50) with consensus threshold.
      
    Returns:
        Tuple of:
          - prediction ('real', 'fake', or 'uncertain')
          - confidence (0.0 to 1.0)
          - real_probability (0.0 to 1.0)
          - fake_probability (0.0 to 1.0)
          - suspicious_frames_count (int)
          - temporal_variance (float)
    """
    if not fake_probabilities:
        return "uncertain", 0.50, 0.50, 0.50, 0, 0.0

    probs = np.array(fake_probabilities, dtype=np.float32)
    temporal_variance = float(np.var(probs))
    suspicious_count = int(np.sum(probs >= threshold))
    n = len(probs)

    method_lower = method.lower()
    if method_lower in ("maximum", "max"):
        agg_fake = float(np.max(probs))
    elif method_lower in ("majority_vote", "majority", "voting"):
        agg_fake = float(suspicious_count / n)
    else:  # default: 'mean'
        agg_fake = float(np.mean(probs))

    agg_real = float(1.0 - agg_fake)
    max_prob = max(agg_real, agg_fake)

    if max_prob < uncertainty_threshold or abs(agg_fake - agg_real) < 0.15:
        prediction = "uncertain"
        confidence = max_prob
    elif agg_fake >= threshold:
        prediction = "fake"
        confidence = agg_fake
    else:
        prediction = "real"
        confidence = agg_real

    return (
        prediction,
        round(float(confidence), 4),
        round(float(agg_real), 4),
        round(float(agg_fake), 4),
        suspicious_count,
        round(temporal_variance, 4)
    )
