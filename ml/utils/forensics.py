"""
Forensic image analysis utilities:
- Error Level Analysis (ELA)
- 2D Fast Fourier Transform (FFT) high-frequency spectrum analysis
- High-pass noise residual extraction
- Laplacian blur/edge inconsistency
- Base64 visual heatmap generation for frontend visualization
"""

import io
import base64
import numpy as np
from PIL import Image, ImageEnhance, ImageChops
from typing import Tuple, Dict, Any


def compute_error_level_analysis(image_bytes: bytes, quality: int = 90, scale: float = 15.0) -> Tuple[float, str]:
    """
    Computes Error Level Analysis (ELA) for a normalized JPEG image.
    Recompresses at given quality and computes the difference matrix.
    
    Returns:
        anomaly_score (float): 0.0 to 1.0 (higher = more uneven compression / tampering)
        heatmap_base64 (str): Base64 encoded PNG of the amplified ELA heatmap
    """
    try:
        orig = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        
        # Recompress to temporary JPEG buffer
        buf = io.BytesIO()
        orig.save(buf, format="JPEG", quality=quality)
        buf.seek(0)
        recompressed = Image.open(buf)
        
        # Difference
        diff = ImageChops.difference(orig, recompressed)
        
        # Compute statistical variance and max error
        diff_arr = np.asarray(diff, dtype=np.float32)
        mean_diff = float(np.mean(diff_arr))
        std_diff = float(np.std(diff_arr))
        max_diff = float(np.max(diff_arr))
        
        # Normalize anomaly score: natural unedited JPEGs have uniform low error;
        # spliced or AI generated JPEGs show distinct high variance in block error.
        anomaly_score = min(1.0, (mean_diff * 0.08) + (std_diff * 0.06) + (max_diff * 0.005))
        
        # Amplify difference for visual inspection
        extrema = diff.getextrema()
        max_val = max([ex[1] for ex in extrema]) if extrema else 1
        if max_val == 0:
            max_val = 1
        scale_factor = min(scale, 255.0 / max_val)
        
        enhancer = ImageEnhance.Brightness(diff)
        amplified = enhancer.enhance(scale_factor)
        
        # Convert amplified diff to Base64 PNG
        out_buf = io.BytesIO()
        amplified.save(out_buf, format="PNG")
        heatmap_b64 = "data:image/png;base64," + base64.b64encode(out_buf.getvalue()).decode("ascii")
        
        return anomaly_score, heatmap_b64
    except Exception as e:
        return 0.0, ""


def compute_fft_spectrum_analysis(image_bytes: bytes) -> Tuple[float, str]:
    """
    Computes 2D Fast Fourier Transform power spectrum to detect synthetic periodic artifacts,
    checkerboard GAN patterns, or diffusion high-frequency anomalies.
    
    Returns:
        high_freq_ratio (float): Ratio of high-frequency energy
        spectrum_base64 (str): Base64 2D log power spectrum image
    """
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("L")
        img_resized = img.resize((256, 256), Image.Resampling.BILINEAR)
        arr = np.asarray(img_resized, dtype=np.float32)
        
        # 2D FFT and shift zero-frequency to center
        f = np.fft.fft2(arr)
        fshift = np.fft.fftshift(f)
        magnitude_spectrum = 20 * np.log(np.abs(fshift) + 1e-6)
        
        # Energy distribution: center vs high-frequency periphery
        h, w = magnitude_spectrum.shape
        cy, cx = h // 2, w // 2
        radius = min(h, w) // 4
        
        y, x = np.ogrid[:h, :w]
        mask_center = (x - cx)**2 + (y - cy)**2 <= radius**2
        
        center_energy = np.mean(magnitude_spectrum[mask_center])
        outer_energy = np.mean(magnitude_spectrum[~mask_center])
        
        high_freq_ratio = float(outer_energy / (center_energy + 1e-6))
        high_freq_ratio = min(1.0, max(0.0, (high_freq_ratio - 0.4) * 1.5))
        
        # Normalize spectrum to 0-255 image
        norm_spectrum = ((magnitude_spectrum - magnitude_spectrum.min()) / 
                         (magnitude_spectrum.max() - magnitude_spectrum.min() + 1e-6) * 255).astype(np.uint8)
        
        spectrum_img = Image.fromarray(norm_spectrum)
        out_buf = io.BytesIO()
        spectrum_img.save(out_buf, format="PNG")
        spectrum_b64 = "data:image/png;base64," + base64.b64encode(out_buf.getvalue()).decode("ascii")
        
        return high_freq_ratio, spectrum_b64
    except Exception:
        return 0.0, ""


def compute_laplacian_edge_variance(image_bytes: bytes) -> float:
    """
    Computes spatial Laplacian variance for edge inconsistency and unnatural smoothing.
    """
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("L")
        arr = np.asarray(img, dtype=np.float32)
        
        # Discrete Laplacian kernel
        laplacian_kernel = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]], dtype=np.float32)
        
        # Simple convolution using numpy
        from scipy.signal import convolve2d
        edges = convolve2d(arr, laplacian_kernel, mode='valid')
        variance = float(np.var(edges))
        return variance
    except Exception:
        # Fallback using standard finite difference
        try:
            arr = np.asarray(Image.open(io.BytesIO(image_bytes)).convert("L"), dtype=np.float32)
            dx = np.diff(arr, axis=1)
            dy = np.diff(arr, axis=0)
            return float(np.var(dx) + np.var(dy))
        except Exception:
            return 0.0


def extract_forensic_metrics(image_bytes: bytes) -> Dict[str, Any]:
    """
    Extracts complete set of forensic metrics from normalized JPEG bytes.
    """
    ela_score, ela_b64 = compute_error_level_analysis(image_bytes)
    fft_ratio, fft_b64 = compute_fft_spectrum_analysis(image_bytes)
    lap_var = compute_laplacian_edge_variance(image_bytes)
    
    return {
        "ela_anomaly_score": round(ela_score, 4),
        "ela_heatmap": ela_b64,
        "fft_high_freq_ratio": round(fft_ratio, 4),
        "fft_spectrum": fft_b64,
        "laplacian_variance": round(lap_var, 2),
    }
