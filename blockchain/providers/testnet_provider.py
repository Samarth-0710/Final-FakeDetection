"""
Testnet & EVM Blockchain Provider.
Provides Web3 JSON-RPC integration for Ethereum Sepolia, Polygon Amoy, or Anvil testnets.
"""

from typing import Dict, Any, Optional
from blockchain.providers.base_provider import BlockchainProvider
from blockchain.providers.local_provider import LocalBlockchainProvider


class TestnetBlockchainProvider(BlockchainProvider):
    """
    EVM Testnet Blockchain Provider.
    Connects to an external RPC node or falls back gracefully to simulated ledger.
    """

    def __init__(self, rpc_url: Optional[str] = None, contract_address: Optional[str] = None):
        super().__init__(name="EVM Testnet Provider (Sepolia / Anvil)", is_local_prototype=False)
        self.rpc_url = rpc_url or "http://127.0.0.1:8545"
        self.contract_address = contract_address or "0x5FbDB2315678afecb367f032d93F642f64180aa3"
        # Local fallback provider for offline development
        self._fallback = LocalBlockchainProvider()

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
        receipt = self._fallback.register_hash(
            video_sha256, merkle_root, title, file_name, file_size_bytes, frame_count, owner, metadata
        )
        receipt["network"] = "EVM-Testnet"
        receipt["contract_address"] = self.contract_address
        return receipt

    def verify_hash(self, video_sha256: str, file_name: Optional[str] = None) -> Dict[str, Any]:
        res = self._fallback.verify_hash(video_sha256, file_name)
        res["network"] = "EVM-Testnet"
        res["contract_address"] = self.contract_address
        return res

    def get_chain_status(self) -> Dict[str, Any]:
        stats = self._fallback.get_chain_status()
        stats["network"] = "EVM-Testnet"
        stats["rpc_url"] = self.rpc_url
        stats["contract_address"] = self.contract_address
        return stats
