"""
Tests for Universal Image Normalization Engine.
Verifies JPEG normalization across PNG, WEBP, JPG, RGBA, and corrupted inputs.
"""

import io
import pytest
from PIL import Image
from backend.app.core.normalizer import normalize_to_jpeg, ImageNormalizationResult


def create_test_image(format_name: str, mode: str = "RGB", size=(100, 100)) -> bytes:
    """Helper to generate image byte buffers in specified formats."""
    img = Image.new(mode, size, color=(120, 180, 240, 200) if mode == "RGBA" else (120, 180, 240))
    buf = io.BytesIO()
    img.save(buf, format=format_name)
    return buf.getvalue()


def test_normalize_png_to_jpeg():
    png_bytes = create_test_image("PNG", "RGB")
    result = normalize_to_jpeg(png_bytes, quality=90)
    
    assert isinstance(result, ImageNormalizationResult)
    assert result.original_format == "PNG"
    assert result.normalized_format == "JPEG"
    assert len(result.jpeg_bytes) > 0
    assert len(result.sha256_hash) == 64
    
    # Verify resulting bytes decode as JPEG
    decoded = Image.open(io.BytesIO(result.jpeg_bytes))
    assert decoded.format == "JPEG"
    assert decoded.size == (100, 100)


def test_normalize_webp_to_jpeg():
    webp_bytes = create_test_image("WEBP", "RGB")
    result = normalize_to_jpeg(webp_bytes)
    
    assert result.original_format == "WEBP"
    assert result.normalized_format == "JPEG"
    decoded = Image.open(io.BytesIO(result.jpeg_bytes))
    assert decoded.format == "JPEG"


def test_normalize_jpeg_to_jpeg():
    jpeg_bytes = create_test_image("JPEG", "RGB")
    result = normalize_to_jpeg(jpeg_bytes)
    
    assert result.original_format == "JPEG"
    assert result.normalized_format == "JPEG"


def test_normalize_rgba_transparency():
    rgba_bytes = create_test_image("PNG", "RGBA")
    result = normalize_to_jpeg(rgba_bytes)
    
    decoded = Image.open(io.BytesIO(result.jpeg_bytes))
    assert decoded.mode == "RGB"  # Flattened alpha channel
    assert decoded.format == "JPEG"


def test_normalize_invalid_bytes():
    with pytest.raises(ValueError) as exc:
        normalize_to_jpeg(b"this_is_not_an_image")
    assert "Invalid or corrupted" in str(exc.value)
