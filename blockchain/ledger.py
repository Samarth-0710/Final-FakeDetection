"""
Verifiable Cryptographic Ledger Simulator.
Maintains an immutable append-only chain of timestamped media registrations
with parent hash linkage, transaction receipts, and digital signature records.
"""

import os
import json
import time
import hashlib
from typing import List, Dict, Any, Optional
from datetime import datetime, timezone


class Block:
    """Represents a single block in the immutable provenance ledger."""

    def __init__(
        self,
        index: int,
        parent_hash: str,
        transactions: List[Dict[str, Any]],
        timestamp: Optional[str] = None,
        block_hash: Optional[str] = None
    ):
        self.index = index
        self.parent_hash = parent_hash
        self.transactions = transactions
        self.timestamp = timestamp or datetime.now(timezone.utc).isoformat()
        self.block_hash = block_hash or self.calculate_hash()

    def calculate_hash(self) -> str:
        payload = {
            "index": self.index,
            "parent_hash": self.parent_hash,
            "transactions": self.transactions,
            "timestamp": self.timestamp
        }
        encoded = json.dumps(payload, sort_keys=True).encode('utf-8')
        return hashlib.sha256(encoded).hexdigest()

    def to_dict(self) -> Dict[str, Any]:
        return {
            "index": self.index,
            "parent_hash": self.parent_hash,
            "block_hash": self.block_hash,
            "timestamp": self.timestamp,
            "transactions": self.transactions,
            "tx_count": len(self.transactions)
        }


class Ledger:
    """
    Append-only decentralized ledger simulator.
    Ensures cryptographic integrity of registered video hashes and Merkle roots.
    """

    def __init__(self, storage_path: str = "blockchain/ledger_data.json"):
        self.storage_path = storage_path
        self.chain: List[Block] = []
        self.pending_transactions: List[Dict[str, Any]] = []
        
        if os.path.exists(self.storage_path):
            self._load_from_disk()
        else:
            self._create_genesis_block()

    def _create_genesis_block(self):
        genesis_tx = [{
            "tx_hash": "0x0000000000000000000000000000000000000000000000000000000000000000",
            "type": "GENESIS",
            "message": "Tamper-Proof Video Authentication & Synthetic Media Detection Network Genesis",
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }]
        genesis_block = Block(
            index=0,
            parent_hash="0x0000000000000000000000000000000000000000000000000000000000000000",
            transactions=genesis_tx
        )
        self.chain.append(genesis_block)
        self._save_to_disk()

    def register_media(
        self,
        video_sha256: str,
        merkle_root: str,
        title: str,
        file_name: str,
        file_size_bytes: int,
        frame_count: int,
        creator: str = "Forensic Authority Node",
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Creates and commits a tamper-proof registration transaction for an original video.
        """
        timestamp = datetime.now(timezone.utc).isoformat()
        
        raw_tx = {
            "video_sha256": video_sha256,
            "merkle_root": merkle_root,
            "title": title,
            "file_name": file_name,
            "file_size_bytes": file_size_bytes,
            "frame_count": frame_count,
            "creator": creator,
            "metadata": metadata or {},
            "timestamp": timestamp,
        }
        
        tx_hash = "0x" + hashlib.sha256(json.dumps(raw_tx, sort_keys=True).encode('utf-8')).hexdigest()
        raw_tx["tx_hash"] = tx_hash
        raw_tx["status"] = "CONFIRMED"
        
        # Add to block and mine immediately for local ledger
        parent_block = self.chain[-1]
        new_block = Block(
            index=parent_block.index + 1,
            parent_hash=parent_block.block_hash,
            transactions=[raw_tx]
        )
        self.chain.append(new_block)
        self._save_to_disk()
        
        return {
            "tx_hash": tx_hash,
            "block_number": new_block.index,
            "block_hash": new_block.block_hash,
            "timestamp": timestamp,
            "video_sha256": video_sha256,
            "merkle_root": merkle_root,
            "is_registered": True
        }

    def verify_media_hash(self, video_sha256: str) -> Dict[str, Any]:
        """
        Checks whether a video SHA-256 hash exists in any confirmed block on the ledger.
        """
        for block in reversed(self.chain):
            for tx in block.transactions:
                if tx.get("video_sha256") == video_sha256:
                    return {
                        "is_authentic": True,
                        "status": "AUTHENTIC_ORIGINAL",
                        "block_number": block.index,
                        "block_hash": block.block_hash,
                        "timestamp": tx.get("timestamp"),
                        "tx_hash": tx.get("tx_hash"),
                        "creator": tx.get("creator"),
                        "title": tx.get("title"),
                        "merkle_root": tx.get("merkle_root"),
                        "file_name": tx.get("file_name"),
                        "file_size_bytes": tx.get("file_size_bytes"),
                    }
                    
        return {
            "is_authentic": False,
            "status": "UNREGISTERED_OR_TAMPERED",
            "message": "No matching cryptographic hash found in the blockchain ledger. File may be modified or unregistered."
        }

    def validate_chain(self) -> bool:
        """Cryptographically verifies entire chain from genesis to head."""
        for i in range(1, len(self.chain)):
            current = self.chain[i]
            prev = self.chain[i - 1]
            if current.parent_hash != prev.block_hash:
                return False
            if current.block_hash != current.calculate_hash():
                return False
        return True

    def get_ledger_stats(self) -> Dict[str, Any]:
        """Returns statistics for dashboard telemetry."""
        total_tx = sum(len(b.transactions) for b in self.chain if b.index > 0)
        return {
            "block_height": len(self.chain),
            "total_registrations": total_tx,
            "is_chain_valid": self.validate_chain(),
            "latest_block_hash": self.chain[-1].block_hash if self.chain else "None",
            "network": "TamperProof-LocalNet (EVM-Compatible)"
        }

    def _save_to_disk(self):
        data = [b.to_dict() for b in self.chain]
        os.makedirs(os.path.dirname(os.path.abspath(self.storage_path)), exist_ok=True)
        with open(self.storage_path, "w") as f:
            json.dump(data, f, indent=2)

    def _load_from_disk(self):
        try:
            with open(self.storage_path, "r") as f:
                data = json.load(f)
            self.chain = [
                Block(
                    index=d["index"],
                    parent_hash=d["parent_hash"],
                    transactions=d["transactions"],
                    timestamp=d["timestamp"],
                    block_hash=d["block_hash"]
                )
                for d in data
            ]
        except Exception:
            self._create_genesis_block()
