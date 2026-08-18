"""
Cryptographic Hashing utilities for original media authentication.
Supports SHA-256 and Keccak-256 (SHA-3) for tamper-proof byte verification.
"""

import hashlib
from typing import Dict, Any, Union
import os


def compute_sha256(data: Union[bytes, str]) -> str:
    """Computes SHA-256 hex digest of bytes or filepath."""
    if isinstance(data, str) and os.path.exists(data):
        hasher = hashlib.sha256()
        with open(data, "rb") as f:
            while chunk := f.read(65536):
                hasher.update(chunk)
        return hasher.hexdigest()
    elif isinstance(data, bytes):
        return hashlib.sha256(data).hexdigest()
    else:
        raise ValueError("Input must be valid bytes or existing file path.")


def compute_sha3_256(data: Union[bytes, str]) -> str:
    """Computes SHA3-256 (Keccak-style) hex digest of bytes or filepath."""
    if isinstance(data, str) and os.path.exists(data):
        hasher = hashlib.sha3_256()
        with open(data, "rb") as f:
            while chunk := f.read(65536):
                hasher.update(chunk)
        return hasher.hexdigest()
    elif isinstance(data, bytes):
        return hashlib.sha3_256(data).hexdigest()
    else:
        raise ValueError("Input must be valid bytes or existing file path.")


def hash_media_bytes(media_bytes: bytes) -> Dict[str, str]:
    """
    Computes cryptographic signatures for original byte stream.
    Returns SHA-256, SHA3-256, and byte size.
    """
    return {
        "sha256": compute_sha256(media_bytes),
        "sha3_256": compute_sha3_256(media_bytes),
        "byte_size": str(len(media_bytes))
    }
