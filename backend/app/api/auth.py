"""
Blockchain Video Authentication API Routes.
Provides cryptographic registration of original videos and tamper verification
with AUTHENTIC, TAMPERED, and UNKNOWN status classification.
"""

import json
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.core.database import get_db
from backend.app.core.frame_extractor import extract_minimum_frames
from backend.app.core.models_db import VideoRegistryRecord
from backend.app.schemas.schemas import (
    VideoRegistrationResponse,
    VideoVerificationResponse,
    DigitalCertificate,
    CertificateProof
)

from blockchain.providers.local_provider import LocalBlockchainProvider
from blockchain.contract_interface import BlockchainContractInterface
from blockchain.hasher import compute_sha256

router = APIRouter(prefix="/auth", tags=["Blockchain Video Authentication"])


def get_contract_interface():
    provider = LocalBlockchainProvider(storage_path=settings.LEDGER_STORAGE_PATH)
    return BlockchainContractInterface(provider=provider)


@router.post("/register-video", response_model=VideoRegistrationResponse)
async def register_video(
    file: UploadFile = File(...),
    title: str = Form(default="Original Media Master Copy"),
    creator: str = Form(default="Forensic Authority Node"),
    db: Session = Depends(get_db)
):
    """
    Registers an original video onto the blockchain ledger.
    Extracts keyframe hashes -> builds Merkle Tree -> commits transaction block -> issues Certificate.
    """
    raw_video_bytes = await file.read()
    if len(raw_video_bytes) == 0:
        raise HTTPException(status_code=400, detail="Video file cannot be empty.")

    video_sha256 = compute_sha256(raw_video_bytes)

    # Extract keyframes for hierarchical Merkle Tree
    try:
        _, extracted_frames = extract_minimum_frames(raw_video_bytes, sample_count=10)
        keyframe_hashes = [f.sha256_hash for f in extracted_frames]
    except Exception:
        keyframe_hashes = [video_sha256]

    interface = get_contract_interface()
    receipt = interface.register_video(
        video_bytes=raw_video_bytes,
        keyframe_hashes=keyframe_hashes,
        title=title,
        file_name=file.filename or "original_video.mp4",
        creator=creator,
        metadata={"content_type": file.content_type, "frame_samples": len(keyframe_hashes)}
    )

    cert_data = receipt["certificate"]
    cert_proof = CertificateProof(
        algorithm=cert_data["cryptographic_proof"]["algorithm"],
        video_sha256=cert_data["cryptographic_proof"]["video_sha256"],
        merkle_root=cert_data["cryptographic_proof"]["merkle_root"]
    )
    certificate = DigitalCertificate(
        certificate_id=cert_data["certificate_id"],
        title=cert_data["title"],
        creator=cert_data["creator"],
        transaction_hash=cert_data["transaction_hash"],
        block_number=cert_data["block_number"],
        block_hash=cert_data["block_hash"],
        timestamp=cert_data["timestamp"],
        cryptographic_proof=cert_proof,
        issuer=cert_data["issuer"],
        blockchain_provider=cert_data.get("blockchain_provider", "Local Blockchain Prototype"),
        verification_url=cert_data["verification_url"]
    )

    # Store in database registry
    existing = db.query(VideoRegistryRecord).filter_by(video_sha256=video_sha256).first()
    if not existing:
        db_reg = VideoRegistryRecord(
            title=title,
            file_name=file.filename or "original_video.mp4",
            video_sha256=video_sha256,
            merkle_root=receipt["merkle_root"],
            block_number=receipt["block_number"],
            block_hash=receipt["block_hash"],
            tx_hash=receipt["tx_hash"],
            creator=creator,
            file_size_bytes=len(raw_video_bytes),
            frame_count=len(keyframe_hashes),
            metadata_json=json.dumps({"content_type": file.content_type})
        )
        db.add(db_reg)
        db.commit()

    return VideoRegistrationResponse(
        success=True,
        tx_hash=receipt["tx_hash"],
        block_number=receipt["block_number"],
        block_hash=receipt["block_hash"],
        timestamp=receipt["timestamp"],
        video_sha256=video_sha256,
        merkle_root=receipt["merkle_root"],
        file_name=file.filename or "original_video.mp4",
        file_size_bytes=len(raw_video_bytes),
        frame_count=len(keyframe_hashes),
        certificate=certificate,
        blockchain_provider=receipt.get("blockchain_provider", "Local Blockchain Prototype"),
        message="Authenticity record successfully stamped on immutable blockchain ledger."
    )


@router.post("/verify-video", response_model=VideoVerificationResponse)
async def verify_video(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Verifies candidate video bytes against the blockchain ledger.
    Returns AUTHENTIC, TAMPERED, or UNKNOWN.
    """
    raw_video_bytes = await file.read()
    if len(raw_video_bytes) == 0:
        raise HTTPException(status_code=400, detail="Video file cannot be empty.")

    interface = get_contract_interface()
    result = interface.verify_video(raw_video_bytes, file_name=file.filename)

    status_val = result.get("status", "UNKNOWN")
    is_auth = result.get("is_authentic", False)
    computed_hash = result["computed_sha256"]
    provider_name = result.get("blockchain_provider", "Local Blockchain Prototype")

    return VideoVerificationResponse(
        is_authentic=is_auth,
        status=status_val,
        computed_sha256=computed_hash,
        blockchain_provider=provider_name,
        registered_record=result.get("registered_record"),
        tamper_diff=result.get("tamper_diff"),
        message=result.get("message", "")
    )


@router.get("/ledger")
def get_ledger_info():
    """Returns status and recent blocks of the blockchain ledger."""
    interface = get_contract_interface()
    stats = interface.provider.get_chain_status()
    blocks = [b.to_dict() for b in reversed(interface.provider.ledger.chain[-10:])]
    return {
        "stats": stats,
        "recent_blocks": blocks
    }
