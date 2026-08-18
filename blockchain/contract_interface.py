"""
Smart Contract Interface & Certificate of Authenticity Generator.
Provides standard abstraction for Ethereum/Polygon/Solana/Local smart contracts
using modular BlockchainProvider implementations.
"""

from typing import Dict, Any, Optional
from blockchain.providers.base_provider import BlockchainProvider
from blockchain.providers.local_provider import LocalBlockchainProvider
from blockchain.hasher import compute_sha256
from blockchain.merkle import MerkleTree


class BlockchainContractInterface:
    """
    Bridge connecting the forensic backend with the blockchain provider.
    Generates verifiable JSON-LD digital certificates.
    """

    def __init__(self, provider: Optional[BlockchainProvider] = None):
        self.provider = provider or LocalBlockchainProvider()

    def register_video(
        self,
        video_bytes: bytes,
        keyframe_hashes: list[str],
        title: str,
        file_name: str,
        creator: str = "Forensic Authority Node",
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Registers a video's cryptographic hash and Merkle root of keyframes.
        """
        video_sha256 = compute_sha256(video_bytes)
        
        # Build Merkle tree from keyframe hashes
        leaves = keyframe_hashes if keyframe_hashes else [video_sha256]
        merkle_tree = MerkleTree(leaves)
        merkle_root = merkle_tree.root
        
        receipt = self.provider.register_hash(
            video_sha256=video_sha256,
            merkle_root=merkle_root,
            title=title,
            file_name=file_name,
            file_size_bytes=len(video_bytes),
            frame_count=len(leaves),
            owner=creator,
            metadata=metadata or {}
        )
        
        # Generate verifiable certificate
        certificate = self.generate_certificate(receipt, video_sha256, merkle_root, title, creator)
        receipt["certificate"] = certificate
        return receipt

    def verify_video(self, video_bytes: bytes, file_name: Optional[str] = None) -> Dict[str, Any]:
        """
        Verifies video bytes against blockchain registry.
        """
        video_sha256 = compute_sha256(video_bytes)
        verification_result = self.provider.verify_hash(video_sha256, file_name=file_name)
        verification_result["computed_sha256"] = video_sha256
        return verification_result

    def generate_certificate(
        self,
        receipt: Dict[str, Any],
        video_sha256: str,
        merkle_root: str,
        title: str,
        creator: str
    ) -> Dict[str, Any]:
        """
        Creates a JSON-LD verifiable credential for the registered video.
        """
        return {
            "@context": "https://schema.org",
            "@type": "DigitalDocumentProvenance",
            "certificate_id": f"CERT-{receipt['tx_hash'][:16].upper()}",
            "title": title,
            "creator": creator,
            "transaction_hash": receipt["tx_hash"],
            "block_number": receipt["block_number"],
            "block_hash": receipt["block_hash"],
            "timestamp": receipt["timestamp"],
            "cryptographic_proof": {
                "algorithm": "SHA-256 / Merkle-Tree",
                "video_sha256": video_sha256,
                "merkle_root": merkle_root,
            },
            "issuer": "Tamper-Proof Video Authentication Authority",
            "blockchain_provider": receipt.get("blockchain_provider", "Local Blockchain Prototype"),
            "verification_url": f"/verify?hash={video_sha256}"
        }
