"""
Local Blockchain Provider.
Implements verifiable append-only ledger simulation for zero-dependency local development.
Explicitly supports AUTHENTIC, TAMPERED, and UNKNOWN verification outcomes.
"""

from typing import Dict, Any, Optional
from blockchain.providers.base_provider import BlockchainProvider
from blockchain.ledger import Ledger


class LocalBlockchainProvider(BlockchainProvider):
    """
    Local EVM-compatible prototype blockchain provider.
    Maintains an append-only JSON block log with SHA-256 parent linkage.
    """

    def __init__(self, storage_path: str = "blockchain/ledger_data.json"):
        super().__init__(name="Local Blockchain Prototype", is_local_prototype=True)
        self.ledger = Ledger(storage_path=storage_path)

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
        receipt = self.ledger.register_media(
            video_sha256=video_sha256,
            merkle_root=merkle_root,
            title=title,
            file_name=file_name,
            file_size_bytes=file_size_bytes,
            frame_count=frame_count,
            creator=owner,
            metadata=metadata or {}
        )
        receipt["blockchain_provider"] = self.name
        receipt["is_local_prototype"] = True
        return receipt

    def verify_hash(self, video_sha256: str, file_name: Optional[str] = None) -> Dict[str, Any]:
        """
        Evaluates candidate hash against confirmed blocks:
          - AUTHENTIC: Exact hash match found in ledger.
          - TAMPERED: File name or prior asset found with differing hash.
          - UNKNOWN: No record found.
        """
        exact_match = None
        name_match = None

        for block in reversed(self.ledger.chain):
            for tx in block.transactions:
                if tx.get("video_sha256") == video_sha256:
                    exact_match = (block, tx)
                    break
                elif file_name and tx.get("file_name") and tx.get("file_name").lower() == file_name.lower():
                    name_match = (block, tx)
            if exact_match:
                break

        if exact_match:
            block, tx = exact_match
            return {
                "status": "AUTHENTIC",
                "is_authentic": True,
                "confidence": 1.0,
                "blockchain_provider": self.name,
                "registered_record": {
                    "block_number": block.index,
                    "block_hash": block.block_hash,
                    "timestamp": tx.get("timestamp"),
                    "tx_hash": tx.get("tx_hash"),
                    "owner": tx.get("creator"),
                    "title": tx.get("title"),
                    "merkle_root": tx.get("merkle_root"),
                    "file_name": tx.get("file_name"),
                    "file_size_bytes": tx.get("file_size_bytes"),
                    "video_sha256": tx.get("video_sha256")
                },
                "message": f"Verified bit-perfect authentic match! Confirmed in Block #{block.index}."
            }

        elif name_match:
            block, tx = name_match
            return {
                "status": "TAMPERED",
                "is_authentic": False,
                "confidence": 0.0,
                "blockchain_provider": self.name,
                "registered_record": {
                    "block_number": block.index,
                    "block_hash": block.block_hash,
                    "timestamp": tx.get("timestamp"),
                    "tx_hash": tx.get("tx_hash"),
                    "owner": tx.get("creator"),
                    "title": tx.get("title"),
                    "merkle_root": tx.get("merkle_root"),
                    "file_name": tx.get("file_name"),
                    "file_size_bytes": tx.get("file_size_bytes"),
                    "video_sha256": tx.get("video_sha256")
                },
                "tamper_diff": {
                    "original_hash": tx.get("video_sha256"),
                    "candidate_hash": video_sha256,
                    "discrepancy": "Byte-level hash mismatch with registered asset of same identifier."
                },
                "message": f"ALERT: Tampering detected! Media identifier '{tx.get('title')}' is registered in Block #{block.index}, but candidate byte stream has been altered."
            }

        else:
            return {
                "status": "UNKNOWN",
                "is_authentic": False,
                "confidence": 0.0,
                "blockchain_provider": self.name,
                "registered_record": None,
                "message": "No matching cryptographic registration found on the blockchain ledger."
            }

    def get_chain_status(self) -> Dict[str, Any]:
        stats = self.ledger.get_ledger_stats()
        stats["provider_name"] = self.name
        return stats
