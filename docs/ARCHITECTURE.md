# System Architecture: Tamper-Proof Video Authentication and Synthetic Media Detection

## 1. Executive Summary

This system provides a unified cybersecurity and computer vision pipeline for:
1. **Detecting synthetic and manipulated media** (deepfakes, generative AI imagery, face swaps) using neural feature representations and forensic heuristics.
2. **Cryptographic video authentication** preserving raw byte-level stream integrity and proving authenticity via an append-only blockchain ledger.
3. **Minimum-frame video detection** achieving real-time forensic scanning by extracting and normalizing a representative subset of frames into standard JPEG format.

---

## 2. Core Pillars & Data Flow

```
                           +-------------------------------------+
                           |            CLIENT LAYER             |
                           |  Next.js 14/15 Dashboard (App Router)|
                           +------------------+------------------+
                                              |
                        REST API (JSON / Multipart Form-Data)
                                              |
                           +------------------v------------------+
                           |           FASTAPI GATEWAY           |
                           |   CORS, Validation, Route Dispatch  |
                           +--------+-------------------+--------+
                                    |                   |
                     [Image Pipeline]                   [Video Pipeline]
                                    |                   |
            +-----------------------v------+     +------v-----------------------+
            |  Universal JPEG Normalizer   |     |  Cryptographic Byte Hasher   |
            |  RGBA->RGB, Quality 92, EXIF |     |  SHA-256 + Keccak-256 Digest |
            +---------------+--------------+     +--------------+---------------+
                            |                                   |
                            |                        +----------v---------------+
                            |                        | Minimum-Frame Sampler    |
                            |                        | Uniform / Keyframe Extr. |
                            |                        +----------+---------------+
                            |                                   |
                            |                        +----------v---------------+
                            |                        | Per-Frame JPEG Normalize |
                            |                        +----------+---------------+
                            |                                   |
            +---------------v-----------------------------------v---------------+
            |                     FORENSIC ML ENGINE                            |
            |   BaseDetector -> [Demo Heuristic / PyTorch CNN / Ensemble]       |
            |   Error Level Analysis (ELA) + 2D FFT Power Spectrum + Softmax   |
            +-------------------------------+-----------------------------------+
                                            |
                            +---------------v---------------+
                            |      BLOCKCHAIN LEDGER        |
                            |  Merkle Tree Root + Proofs    |
                            |  Append-Only Block Simulator  |
                            +---------------+---------------+
                                            |
                            +---------------v---------------+
                            |      DATABASE & AUDIT         |
                            |   SQLite / PostgreSQL Engine  |
                            +-------------------------------+
```

---

## 3. The Universal JPEG Normalization Standard

A crucial scientific principle of this pipeline is **format normalization**:
- Generative models, format transcoders, and editing software introduce format-specific metadata, color space deviations (e.g. RGBA vs CMYK), and quantization matrix variances.
- **Image normalization**: Every uploaded image (PNG, WEBP, BMP, TIFF, JPG) is converted to a baseline JPEG standard with consistent quality (92%), sRGB color space, and stripped metadata before classification.
- **Video frame normalization**: The raw uploaded video bytes are **never mutated** (to preserve the cryptographic byte-level hash), but each sampled keyframe is extracted and converted into a standard JPEG frame.

---

## 4. Cryptographic Blockchain Verification

The blockchain layer guarantees non-repudiation and timestamped provenance:
1. **Video Byte Hasher**: Computes a streaming SHA-256 digest of the entire master video file.
2. **Keyframe Merkle Tree**: Computes hashes for each sampled keyframe and constructs a binary Merkle Tree.
3. **Ledger Block Generation**: The root hash and video SHA-256 are sealed into a cryptographically signed block with parent block pointer.
4. **Tamper Verification**: Any byte modification (re-encoding, frame cutting, audio splicing) changes the SHA-256 and Merkle proof, immediately flagging the media as **TAMPERED / UNVERIFIED**.

---

## 5. Extensibility Architecture

```
BaseDetector (ABC)
├── DemoImageDetector (Heuristic ELA + FFT + Color Gradient)
├── NeuralNetworkDetector (PyTorch CNN with Checkpoint Loading)
├── EnsembleDetector (Weighted Probability Aggregator)
└── EfficientNetDetector / MobileNetDetector (Plugin Slots)
```
- Adding a new deepfake model requires only implementing the `BaseDetector.predict(image_bytes: bytes) -> DetectionResult` contract.
