// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MediaAuthenticator
 * @dev Smart contract for registering and verifying cryptographic provenance of digital media.
 */
contract MediaAuthenticator {
    struct MediaRecord {
        bytes32 fileHash;
        bytes32 merkleRoot;
        address owner;
        uint256 timestamp;
        string metadataURI;
        bool isRegistered;
    }

    // Mapping from SHA-256 / Keccak-256 hash to MediaRecord
    mapping(bytes32 => MediaRecord) public records;

    // Total registered count
    uint256 public totalRegistrations;

    // Events
    event MediaRegistered(
        bytes32 indexed fileHash,
        bytes32 indexed merkleRoot,
        address indexed owner,
        uint256 timestamp,
        string metadataURI
    );

    /**
     * @notice Registers a new master media file hash on-chain.
     * @param fileHash The cryptographic SHA-256 / Keccak digest of the raw video bytes.
     * @param merkleRoot The Merkle root of extracted keyframes.
     * @param metadataURI Off-chain metadata or IPFS URI.
     */
    function registerMedia(
        bytes32 fileHash,
        bytes32 merkleRoot,
        string memory metadataURI
    ) external returns (bool) {
        require(!records[fileHash].isRegistered, "Media hash is already registered");
        require(fileHash != bytes32(0), "Invalid file hash");

        records[fileHash] = MediaRecord({
            fileHash: fileHash,
            merkleRoot: merkleRoot,
            owner: msg.sender,
            timestamp: block.timestamp,
            metadataURI: metadataURI,
            isRegistered: true
        });

        totalRegistrations++;

        emit MediaRegistered(fileHash, merkleRoot, msg.sender, block.timestamp, metadataURI);
        return true;
    }

    /**
     * @notice Verifies if a media file hash is authentic and registered.
     * @param fileHash The hash to query.
     */
    function verifyMedia(bytes32 fileHash)
        external
        view
        returns (
            bool isAuthentic,
            bytes32 merkleRoot,
            address owner,
            uint256 timestamp,
            string memory metadataURI
        )
    {
        MediaRecord memory record = records[fileHash];
        if (record.isRegistered) {
            return (true, record.merkleRoot, record.owner, record.timestamp, record.metadataURI);
        }
        return (false, bytes32(0), address(0), 0, "");
    }
}
