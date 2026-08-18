"""
Tests for Blockchain Video Authentication: Cryptographic Hashing, Merkle Trees, and Ledger Integrity.
"""

import os
import tempfile
import pytest
from blockchain.hasher import compute_sha256, compute_sha3_256, hash_media_bytes
from blockchain.merkle import MerkleTree
from blockchain.providers.local_provider import LocalBlockchainProvider
from blockchain.contract_interface import BlockchainContractInterface


def test_cryptographic_hasher():
    data = b"tamper_proof_test_video_stream_bytes_2026"
    sha256 = compute_sha256(data)
    sha3 = compute_sha3_256(data)
    
    assert len(sha256) == 64
    assert len(sha3) == 64
    assert sha256 != sha3


def test_merkle_tree_and_proofs():
    leaf_hashes = [
        compute_sha256(f"frame_{i}".encode('utf-8')) for i in range(8)
    ]
    tree = MerkleTree(leaf_hashes)
    assert len(tree.root) == 64
    
    # Audit path inclusion proof for leaf 3
    proof = tree.get_proof(3)
    assert len(proof) > 0
    
    # Verify valid proof
    is_valid = MerkleTree.verify_proof(leaf_hashes[3], proof, tree.root)
    assert is_valid is True
    
    # Tampered leaf should fail
    tampered_leaf = compute_sha256(b"tampered_frame")
    assert MerkleTree.verify_proof(tampered_leaf, proof, tree.root) is False


def test_ledger_registration_and_verification():
    with tempfile.NamedTemporaryFile(suffix=".json", delete=False) as tmp:
        ledger_path = tmp.name

    try:
        provider = LocalBlockchainProvider(storage_path=ledger_path)
        interface = BlockchainContractInterface(provider=provider)
        
        video_data = b"original_authentic_video_content"
        receipt = interface.register_video(
            video_bytes=video_data,
            keyframe_hashes=["hash1", "hash2"],
            title="Master News Broadcast",
            file_name="broadcast.mp4"
        )
        
        assert receipt["is_registered"] is True
        assert receipt["tx_hash"].startswith("0x")
        assert receipt["certificate"]["certificate_id"].startswith("CERT-")
        
        # Verify original video
        verify_orig = interface.verify_video(video_data, file_name="broadcast.mp4")
        assert verify_orig["is_authentic"] is True
        assert verify_orig["status"] == "AUTHENTIC"
        
        # Verify tampered video
        tampered_data = b"modified_tampered_video_content"
        verify_tampered = interface.verify_video(tampered_data, file_name="broadcast.mp4")
        assert verify_tampered["is_authentic"] is False
        assert verify_tampered["status"] == "TAMPERED"

        # Validate whole chain
        assert provider.ledger.validate_chain() is True
    finally:
        if os.path.exists(ledger_path):
            os.remove(ledger_path)
