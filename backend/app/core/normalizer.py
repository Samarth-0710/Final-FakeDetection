"""
Universal Image Normalization Engine.
Standardizes any uploaded image (PNG, WEBP, BMP, TIFF, JPG, etc.) into a consistent,
standard-quality JPEG byte stream before feeding into AI detectors.
Accurately computes size changes and compression metrics.
"""

import io
import hashlib
from typing import Dict, Any, Tuple
from PIL import Image, ImageOps


class ImageNormalizationResult:
    """Container for normalized image bytes and metadata."""
    def __init__(
        self,
        jpeg_bytes: bytes,
        original_format: str,
        normalized_format: str,
        original_size_bytes: int,
        normalized_size_bytes: int,
        width: int,
        height: int,
        compression_ratio: float,
        size_change_percentage: float,
        is_compressed: bool,
        sha256_hash: str
    ):
        self.jpeg_bytes = jpeg_bytes
        self.original_format = original_format
        self.normalized_format = normalized_format
        self.original_size_bytes = original_size_bytes
        self.normalized_size_bytes = normalized_size_bytes
        self.width = width
        self.height = height
        self.compression_ratio = compression_ratio
        self.size_change_percentage = size_change_percentage
        self.is_compressed = is_compressed
        self.sha256_hash = sha256_hash

    def to_dict(self) -> Dict[str, Any]:
        return {
            "original_format": self.original_format,
            "normalized_format": self.normalized_format,
            "original_size_bytes": self.original_size_bytes,
            "normalized_size_bytes": self.normalized_size_bytes,
            "width": self.width,
            "height": self.height,
            "compression_ratio": round(self.compression_ratio, 3),
            "size_change_percentage": round(self.size_change_percentage, 2),
            "is_compressed": self.is_compressed,
            "sha256_hash": self.sha256_hash,
            "is_normalized": True,
        }


def normalize_to_jpeg(
    image_bytes: bytes,
    quality: int = 92,
    max_dimension: int = 2048
) -> ImageNormalizationResult:
    """
    Normalizes any image byte stream into standardized baseline JPEG.
    
    1. Detects original format.
    2. Handles EXIF auto-rotation.
    3. Handles RGBA transparency (flattens onto white background).
    4. Handles CMYK/Grayscale colorspaces -> standard RGB.
    5. Optionally clamps maximum resolution to prevent memory exhaustion.
    6. Encodes to standard baseline JPEG.
    
    Args:
        image_bytes: Raw incoming image bytes.
        quality: JPEG compression quality (default: 92).
        max_dimension: Maximum width or height constraint.
        
    Returns:
        ImageNormalizationResult containing clean JPEG bytes and metrics.
    """
    orig_size = len(image_bytes)
    
    try:
        pil_img = Image.open(io.BytesIO(image_bytes))
        orig_format = (pil_img.format or "UNKNOWN").upper()
    except Exception as e:
        raise ValueError(f"Invalid or corrupted image format: {e}")
        
    # Auto-orient based on EXIF tag
    try:
        pil_img = ImageOps.exif_transpose(pil_img)
    except Exception:
        pass
        
    # Handle alpha channel / transparency
    if pil_img.mode in ("RGBA", "LA") or (pil_img.mode == "P" and "transparency" in pil_img.info):
        pil_img = pil_img.convert("RGBA")
        background = Image.new("RGB", pil_img.size, (255, 255, 255))
        background.paste(pil_img, mask=pil_img.split()[3])  # 3 is alpha channel
        rgb_img = background
    elif pil_img.mode != "RGB":
        rgb_img = pil_img.convert("RGB")
    else:
        rgb_img = pil_img
        
    # Downscale if exceeding max_dimension
    w, h = rgb_img.size
    if max(w, h) > max_dimension:
        ratio = max_dimension / max(w, h)
        new_w, new_h = int(w * ratio), int(h * ratio)
        rgb_img = rgb_img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        w, h = new_w, new_h
        
    # Encode to standard baseline JPEG
    out_buf = io.BytesIO()
    rgb_img.save(
        out_buf,
        format="JPEG",
        quality=quality,
        optimize=True,
        progressive=False
    )
    jpeg_bytes = out_buf.getvalue()
    norm_size = len(jpeg_bytes)
    
    # Accurate size change & compression calculation:
    # compression_ratio = output_size / input_size
    # size_change_percentage = ((output_size - input_size) / input_size) * 100
    compression_ratio = (norm_size / orig_size) if orig_size > 0 else 1.0
    size_change_percentage = (((norm_size - orig_size) / orig_size) * 100.0) if orig_size > 0 else 0.0
    is_compressed = norm_size < orig_size
    
    sha256_hash = hashlib.sha256(jpeg_bytes).hexdigest()
    
    return ImageNormalizationResult(
        jpeg_bytes=jpeg_bytes,
        original_format=orig_format,
        normalized_format="JPEG",
        original_size_bytes=orig_size,
        normalized_size_bytes=norm_size,
        width=w,
        height=h,
        compression_ratio=compression_ratio,
        size_change_percentage=size_change_percentage,
        is_compressed=is_compressed,
        sha256_hash=sha256_hash
    )
