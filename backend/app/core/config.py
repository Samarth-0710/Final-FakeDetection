"""
Configuration settings for Tamper-Proof Video Authentication and Synthetic Media Detection.
Loads from environment variables or .env file with production-ready defaults.
"""

import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    PROJECT_NAME: str = "Tamper-Proof Video Authentication & Synthetic Media Detection"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Environment
    ENV: str = "development"
    DEBUG: bool = True
    
    # Security
    SECRET_KEY: str = "tamperproof_media_super_secret_key_change_in_production_2026"
    ALLOWED_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "*"
    ]
    
    # Storage paths
    BASE_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
    UPLOAD_DIR: str = os.path.join(BASE_DIR, "uploads")
    MODEL_DIR: str = os.path.join(BASE_DIR, "ml/models/demo_model")
    MODEL_WEIGHTS_PATH: str = os.path.join(MODEL_DIR, "model.pth")
    LEDGER_STORAGE_PATH: str = os.path.join(BASE_DIR, "blockchain/ledger_data.json")
    
    # Database
    DATABASE_URL: str = "sqlite:///./media_forensics.db"
    
    # Normalization defaults
    JPEG_DEFAULT_QUALITY: int = 92
    MAX_IMAGE_DIMENSION: int = 2048
    
    # Model defaults
    DEFAULT_DETECTOR: str = "auto"  # 'auto', 'demo', 'cnn', 'ensemble'

    class Config:
        case_sensitive = True
        env_file = ".env"
        extra = "ignore"


settings = Settings()

# Ensure required runtime directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(os.path.join(settings.UPLOAD_DIR, "images"), exist_ok=True)
os.makedirs(os.path.join(settings.UPLOAD_DIR, "videos"), exist_ok=True)
os.makedirs(os.path.join(settings.UPLOAD_DIR, "frames"), exist_ok=True)
os.makedirs(settings.MODEL_DIR, exist_ok=True)
