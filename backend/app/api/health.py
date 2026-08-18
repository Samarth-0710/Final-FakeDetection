"""
Health Check and System Telemetry Endpoint.
"""

import torch
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from backend.app.core.config import settings
from backend.app.core.database import get_db
from backend.app.schemas.schemas import SystemHealthResponse
from blockchain.ledger import Ledger
import os

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", response_model=SystemHealthResponse)
def get_system_health(db: Session = Depends(get_db)):
    """
    Returns system status, active ML model, blockchain ledger status, and database connectivity.
    """
    db_connected = False
    try:
        db.execute(text("SELECT 1"))
        db_connected = True
    except Exception:
        db_connected = False

    ledger = Ledger(storage_path=settings.LEDGER_STORAGE_PATH)
    ledger_stats = ledger.get_ledger_stats()
    
    has_weights = os.path.exists(settings.MODEL_WEIGHTS_PATH)
    device_name = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
    
    return SystemHealthResponse(
        status="healthy",
        version=settings.VERSION,
        environment=settings.ENV,
        active_model="Deep Forensic Neural Network (CNN)" if has_weights else "Prototype Forensic Analyzer (Demo Heuristic)",
        is_demo_mode=not has_weights,
        blockchain_status=ledger_stats,
        database_connected=db_connected,
        device=device_name
    )
