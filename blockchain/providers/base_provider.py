"""
Blockchain Provider Abstract Base Class.
Defines the standard interface for registering and verifying media hashes across
local simulated ledgers, EVM testnets (Sepolia, Mumbai), or enterprise private chains.
"""

from abc import ABC, abstractmethod
from typing import Dict, Any, Optional


class BlockchainProvider(ABC):
    """Abstract interface for blockchain media authentication providers."""

    def __init__(self, name: str, is_local_prototype: bool = True):
        self.name = name
        self.is_local_prototype = is_local_prototype

    @abstractmethod
    def register_hash(
        self,
        video_sha256: str,
        merkle_root: str,
        title: str,
        file_name: str,
        file_size_bytes: int,
        frame_count: int,
        owner: str = "Forensic Authority Node",
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Records a media cryptographic hash and keyframe Merkle root onto the blockchain.
        Returns transaction receipt with tx_hash, block_number, and timestamp.
        """
        pass

    @abstractmethod
    def verify_hash(self, video_sha256: str, file_name: Optional[str] = None) -> Dict[str, Any]:
        """
        Queries the blockchain for a media hash.
        
        Must return a structured dictionary with:
          - status: 'AUTHENTIC', 'TAMPERED', or 'UNKNOWN'
          - is_authentic: bool
          - registered_record: dict (if found)
          - message: str
        """
        pass

    @abstractmethod
    def get_chain_status(self) -> Dict[str, Any]:
        """Returns block height, total registrations, and chain integrity status."""
        pass
