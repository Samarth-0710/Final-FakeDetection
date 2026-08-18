"""
Scan History and Forensic Audit Trail API Routes.
"""

import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, func

from backend.app.core.database import get_db
from backend.app.core.models_db import ScanRecord, VideoRegistryRecord

router = APIRouter(prefix="/history", tags=["Scan History"])


@router.get("")
def get_history(
    media_type: Optional[str] = Query(None, description="Filter by 'image' or 'video'"),
    prediction: Optional[str] = Query(None, description="Filter by 'real' or 'synthetic'"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """
    Returns paginated list of historical media scans.
    """
    query = db.query(ScanRecord)
    if media_type and media_type.lower() != "all":
        query = query.filter(ScanRecord.media_type == media_type.lower())
    if prediction and prediction.lower() != "all":
        query = query.filter(ScanRecord.prediction == prediction.lower())

    total_count = query.count()
    records = query.order_by(desc(ScanRecord.created_at)).offset(offset).limit(limit).all()

    return {
        "total": total_count,
        "limit": limit,
        "offset": offset,
        "items": [r.to_dict() for r in records]
    }


@router.get("/stats/summary")
def get_history_summary(db: Session = Depends(get_db)):
    """
    Returns high-level forensic dashboard statistics including blockchain registrations.
    """
    total = db.query(ScanRecord).count()
    synthetic_count = db.query(ScanRecord).filter(ScanRecord.prediction.in_(["fake", "synthetic"])).count()
    real_count = db.query(ScanRecord).filter(ScanRecord.prediction == "real").count()
    uncertain_count = db.query(ScanRecord).filter(ScanRecord.prediction == "uncertain").count()
    image_count = db.query(ScanRecord).filter(ScanRecord.media_type == "image").count()
    video_count = db.query(ScanRecord).filter(ScanRecord.media_type == "video").count()
    
    # Blockchain registrations count
    blockchain_registrations = db.query(VideoRegistryRecord).count()
    
    avg_latency = db.query(func.avg(ScanRecord.processing_time_ms)).scalar() or 0.0
    avg_frames = db.query(func.avg(ScanRecord.sample_frames_count)).filter(ScanRecord.media_type == "video").scalar() or 5.0

    return {
        "total_scans": total,
        "synthetic_detected": synthetic_count,
        "real_verified": real_count,
        "tampered_files": 0,  # Computed dynamically on verification
        "synthetic_rate": round((synthetic_count / total * 100) if total > 0 else 0.0, 1),
        "image_scans": image_count,
        "video_scans": video_count,
        "blockchain_registrations": blockchain_registrations,
        "avg_frames_analyzed": round(float(avg_frames), 1),
        "avg_processing_time_ms": round(float(avg_latency), 2)
    }


@router.get("/{record_id}")
def get_record_detail(record_id: str, db: Session = Depends(get_db)):
    """
    Returns full forensic report and metadata for a specific scan ID.
    """
    record = db.query(ScanRecord).filter(ScanRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Scan record not found in evidence locker.")

    res = record.to_dict()
    
    # Parse JSON fields
    if record.forensic_metrics_json:
        try:
            res["forensic_metrics"] = json.loads(record.forensic_metrics_json)
        except Exception:
            res["forensic_metrics"] = {}
            
    if record.feature_breakdown_json:
        try:
            res["feature_breakdown"] = json.loads(record.feature_breakdown_json)
        except Exception:
            res["feature_breakdown"] = {}

    if record.video_frames_data_json:
        try:
            res["video_frames"] = json.loads(record.video_frames_data_json)
        except Exception:
            res["video_frames"] = []

    return res


@router.delete("/{record_id}")
def delete_record(record_id: str, db: Session = Depends(get_db)):
    """
    Deletes a scan record from history.
    """
    record = db.query(ScanRecord).filter(ScanRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Scan record not found in evidence locker.")
        
    db.delete(record)
    db.commit()
    return {"success": True, "message": f"Scan record {record_id} deleted."}
