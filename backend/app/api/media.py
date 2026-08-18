"""
Media Normalization API Route.
Accepts any image format (PNG, WEBP, BMP, TIFF, JPG) and normalizes into standard JPEG.
"""

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from backend.app.core.normalizer import normalize_to_jpeg
from backend.app.schemas.schemas import NormalizeImageResponse, NormalizationMetrics

router = APIRouter(prefix="/media", tags=["Media Normalization"])


@router.post("/normalize", response_model=NormalizeImageResponse)
async def normalize_image(
    file: UploadFile = File(...),
    quality: int = Form(default=92)
):
    """
    Standardize any uploaded image into baseline JPEG format.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type '{file.content_type}'. Please upload an image (PNG, WEBP, JPG, BMP, TIFF)."
        )
        
    try:
        content = await file.read()
        if len(content) == 0:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")
            
        norm_result = normalize_to_jpeg(content, quality=quality)
        
        metrics = NormalizationMetrics(
            original_format=norm_result.original_format,
            normalized_format=norm_result.normalized_format,
            original_size_bytes=norm_result.original_size_bytes,
            normalized_size_bytes=norm_result.normalized_size_bytes,
            width=norm_result.width,
            height=norm_result.height,
            compression_ratio=round(norm_result.compression_ratio, 3),
            sha256_hash=norm_result.sha256_hash,
            is_normalized=True
        )
        
        return NormalizeImageResponse(
            success=True,
            normalization=metrics,
            message=f"Successfully normalized {norm_result.original_format} to standard baseline JPEG."
        )
    except ValueError as ve:
        raise HTTPException(status_code=422, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image normalization failed: {str(e)}")
