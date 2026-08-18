"""
Tamper-Proof Video Authentication and Synthetic Media Detection - Backend Application.
FastAPI Application Entry Point.
"""

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.core.config import settings
from backend.app.core.database import init_db
from backend.app.api import health, detect, auth, media, models, history

# Initialize Database Schema
init_db()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Production-grade AI synthetic media detector and cryptographic blockchain video authentication gateway.",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS for Next.js frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static uploads directory for serving extracted frame previews
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Register API Routers
app.include_router(health.router, prefix=settings.API_V1_STR)
app.include_router(detect.router, prefix=settings.API_V1_STR)
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(media.router, prefix=settings.API_V1_STR)
app.include_router(models.router, prefix=settings.API_V1_STR)
app.include_router(history.router, prefix=settings.API_V1_STR)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Shields production users from raw stack traces while providing actionable messages."""
    return JSONResponse(
        status_code=500,
        content={
            "detail": f"Forensic processing error: {str(exc)}",
            "type": "InternalServerError",
            "suggestion": "Please ensure the file is an uncorrupted image (PNG, JPG, WEBP, TIFF) or video (MP4, MOV, AVI, WEBM)."
        }
    )


@app.get("/")
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "operational",
        "docs": "/docs",
        "api_prefix": settings.API_V1_STR
    }
