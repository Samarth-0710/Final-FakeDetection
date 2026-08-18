"""
SQLAlchemy ORM Models for Forensic Scan History and Blockchain Media Registry.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Integer, Boolean, Text, DateTime, JSON
from backend.app.core.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class ScanRecord(Base):
    """Stores every image and video forensic detection scan."""
    __tablename__ = "scan_records"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    media_type = Column(String(20), nullable=False, index=True)  # 'image' or 'video'
    file_name = Column(String(255), nullable=False)
    original_format = Column(String(50), nullable=False)
    normalized_format = Column(String(50), default="JPEG", nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    
    # Classification results
    prediction = Column(String(20), nullable=False, index=True)  # 'real' or 'synthetic'
    confidence = Column(Float, nullable=False)
    synthetic_probability = Column(Float, nullable=False)
    
    # Model provenance
    model_name = Column(String(100), nullable=False)
    model_type = Column(String(50), nullable=False)
    is_demo_mode = Column(Boolean, default=False, nullable=False)
    processing_time_ms = Column(Float, nullable=False)
    
    # Detailed forensics & video metadata
    forensic_metrics_json = Column(Text, nullable=True)
    feature_breakdown_json = Column(Text, nullable=True)
    video_frames_data_json = Column(Text, nullable=True)  # Frame-by-frame analysis
    sample_frames_count = Column(Integer, default=1)
    
    # Cryptographic integrity
    media_sha256 = Column(String(64), nullable=True, index=True)
    merkle_root = Column(String(64), nullable=True)
    blockchain_tx_hash = Column(String(66), nullable=True)
    is_authentic = Column(Boolean, nullable=True)
    
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "media_type": self.media_type,
            "file_name": self.file_name,
            "original_format": self.original_format,
            "normalized_format": self.normalized_format,
            "file_size_bytes": self.file_size_bytes,
            "prediction": self.prediction,
            "confidence": self.confidence,
            "synthetic_probability": self.synthetic_probability,
            "model_name": self.model_name,
            "model_type": self.model_type,
            "is_demo_mode": self.is_demo_mode,
            "processing_time_ms": self.processing_time_ms,
            "sample_frames_count": self.sample_frames_count,
            "media_sha256": self.media_sha256,
            "merkle_root": self.merkle_root,
            "blockchain_tx_hash": self.blockchain_tx_hash,
            "is_authentic": self.is_authentic,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class VideoRegistryRecord(Base):
    """Stores on-chain registered video provenance certificates."""
    __tablename__ = "video_registry"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    title = Column(String(255), nullable=False)
    file_name = Column(String(255), nullable=False)
    video_sha256 = Column(String(64), unique=True, nullable=False, index=True)
    merkle_root = Column(String(64), nullable=False)
    block_number = Column(Integer, nullable=False)
    block_hash = Column(String(64), nullable=False)
    tx_hash = Column(String(66), unique=True, nullable=False, index=True)
    creator = Column(String(100), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    frame_count = Column(Integer, default=1)
    metadata_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "file_name": self.file_name,
            "video_sha256": self.video_sha256,
            "merkle_root": self.merkle_root,
            "block_number": self.block_number,
            "block_hash": self.block_hash,
            "tx_hash": self.tx_hash,
            "creator": self.creator,
            "file_size_bytes": self.file_size_bytes,
            "frame_count": self.frame_count,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
