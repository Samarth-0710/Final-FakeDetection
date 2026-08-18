"""
Merkle Tree implementation for video frame and byte-chunk authentication.
Enables hierarchical verification of keyframes and tamper localization.
"""

import hashlib
from typing import List, Dict, Any, Optional


def hash_pair(left: str, right: str) -> str:
    """Combines and hashes two hexadecimal node hashes."""
    combined = (left + right).encode('utf-8')
    return hashlib.sha256(combined).hexdigest()


class MerkleTree:
    """
    Binary Merkle Tree constructed from a list of leaf hashes.
    Provides root hash and cryptographic audit proofs for inclusion.
    """

    def __init__(self, leaves: List[str]):
        if not leaves:
            raise ValueError("Merkle tree requires at least one leaf hash.")
        self.raw_leaves = leaves
        self.levels: List[List[str]] = []
        self._build_tree()

    def _build_tree(self):
        # Level 0 is the leaves (hashed if not already standard sha256)
        current_level = [l if len(l) == 64 else hashlib.sha256(l.encode('utf-8')).hexdigest() for l in self.raw_leaves]
        self.levels.append(current_level)
        
        while len(current_level) > 1:
            next_level = []
            for i in range(0, len(current_level), 2):
                left = current_level[i]
                # If odd number of nodes, duplicate the last node
                right = current_level[i + 1] if i + 1 < len(current_level) else left
                parent = hash_pair(left, right)
                next_level.append(parent)
            self.levels.append(next_level)
            current_level = next_level

    @property
    def root(self) -> str:
        """Returns root hash of the Merkle Tree."""
        return self.levels[-1][0]

    def get_proof(self, leaf_index: int) -> List[Dict[str, str]]:
        """
        Generates inclusion audit path for a given leaf index.
        Returns a list of sibling nodes with direction ('left' or 'right').
        """
        if leaf_index < 0 or leaf_index >= len(self.levels[0]):
            raise IndexError("Leaf index out of bounds.")
        
        proof = []
        idx = leaf_index
        for level in self.levels[:-1]:
            is_right_child = (idx % 2 == 1)
            sibling_idx = idx - 1 if is_right_child else idx + 1
            
            if sibling_idx < len(level):
                sibling_hash = level[sibling_idx]
                direction = "left" if is_right_child else "right"
                proof.append({"position": direction, "hash": sibling_hash})
            idx = idx // 2
            
        return proof

    @staticmethod
    def verify_proof(leaf_hash: str, proof: List[Dict[str, str]], root: str) -> bool:
        """
        Verifies if leaf_hash belongs to the tree with the given root using proof path.
        """
        current = leaf_hash
        for step in proof:
            sibling = step["hash"]
            if step["position"] == "left":
                current = hash_pair(sibling, current)
            else:
                current = hash_pair(current, sibling)
        return current == root
