# Tamper-Proof Media Authentication and Synthetic Media Detection

[![Python](https://img.shields.io/badge/Python-3.12-blue.svg)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688.svg)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0+-EE4C2C.svg)](https://pytorch.org)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-363636.svg)](https://soliditylang.org)
[![Tests](https://img.shields.io/badge/Tests-29%2F29%20Passed-brightgreen.svg)]()

> A full-stack cyber-forensics platform whose primary purpose is to **determine whether an uploaded image or video is REAL / GENUINE or FAKE / SYNTHETIC / MANIPULATED using a Deep Neural Network (MobileNetV3 with ImageNet Transfer Learning)**, combined with **universal JPEG normalization**, **minimum-frame video optimization**, and **blockchain cryptographic provenance for original videos**.

---

## 📑 Table of Contents
1. [Core Objectives](#-core-objectives)
2. [Primary Detection Philosophy (REAL vs FAKE)](#-primary-detection-philosophy-real-vs-fake)
3. [System Architecture](#-system-architecture)
4. [Key Innovations](#-key-innovations)
5. [Active DNN Model & Evaluation Benchmark](#-active-dnn-model--evaluation-benchmark)
6. [Technology Stack](#-technology-stack)
7. [Repository Structure](#-repository-structure)
8. [Quick Start (Run Locally)](#-quick-start-run-locally)
9. [API Endpoints Reference](#-api-endpoints-reference)
10. [Replacing the Prototype Dataset (FaceForensics++ & Celeb-DF)](#-replacing-the-prototype-dataset-faceforensics--celeb-df)
11. [Automated Test Suite](#-automated-test-suite)
12. [Judging & Presentation Demonstration Script](#-judging--presentation-demonstration-script)

---

## 🎯 Core Objectives

1. **Objective 1 — Deep Neural Network for Synthetic Media Detection**:
   Ingest arbitrary image formats (`JPG`, `PNG`, `WEBP`, `BMP`, `TIFF`), standardize them into baseline JPEGs, and classify them as **`REAL / GENUINE`**, **`FAKE / SYNTHETIC`**, or **`UNCERTAIN`** using a transfer-learning Deep Neural Network (MobileNetV3).
2. **Objective 2 — Blockchain Original Video Authentication**:
   Compute streaming SHA-256 digests over **untouched raw video bytes** and anchor them into an append-only verifiable blockchain ledger simulator issuing verifiable JSON-LD Digital Certificates of Authenticity (`CERT-XXXXXXXX`). Verify candidates as **`AUTHENTIC`**, **`TAMPERED`**, or **`UNKNOWN`**.
3. **Objective 3 — Minimum-Frame Video Optimization**:
   Sample a minimum distributed subset of representative keyframes ($N \in \{1, 3, 5, 10\}$), convert each to normalized JPEG, run DNN inference, and aggregate scores using `mean`, `maximum`, or `majority_vote`.

---

## ⚖️ Primary Detection Philosophy (REAL vs FAKE)

The platform strictly separates the two complementary mechanisms:

| Dimension | AI Synthetic Media Detection (DNN) | Blockchain Video Provenance |
|---|---|---|
| **Core Question** | *"Does this media appear genuine or synthetic/manipulated?"* | *"Does this video exactly match a registered original master?"* |
| **Input** | Normalized JPEG pixels (Images or Sampled Video Frames) | Raw, untouched video file bytes |
| **Possible Verdicts** | **`REAL`**, **`FAKE`**, or **`UNCERTAIN`** | **`AUTHENTIC`**, **`TAMPERED`**, or **`UNKNOWN`** |
| **Underlying Engine** | MobileNetV3 Transfer Learning + Softmax + Uncertainty Filter | Streaming SHA-256 + Merkle Tree + Block Ledger |

---

## 🏛 System Architecture

```mermaid
flowchart TD
    subgraph Media_Ingestion [Media Input & Format Handling]
        ImgInput["Image (PNG, WEBP, JPG, TIFF)"]
        VidInput["Video (MP4, MOV, AVI, WEBM)"]
        JPEGNorm["Universal JPEG Normalizer (Q=92)"]
        VidHash["Original Video SHA-256 Hasher"]
        Sampler["Distributed Keyframe Sampler (N=1, 3, 5, 10)"]
    end

    subgraph Deep_Learning [AI Detection Engine (MobileNetV3)]
        Preproc["Resize 224x224 & ImageNet Normalize"]
        DNN["MobileNetV3 Transfer Learning Backbone"]
        Softmax["Softmax: real_probability & fake_probability"]
        Uncertainty["Uncertainty Filter (max_prob < 0.60 -> UNCERTAIN)"]
        Forensics["Supporting Forensics (ELA & 2D FFT Spectrograms)"]
    end

    subgraph Blockchain_Layer [Blockchain Provenance Engine]
        BCProvider["Local Ledger / EVM Testnet Provider"]
        Solidity["MediaAuthenticator.sol Smart Contract"]
        CertIssuer["Verifiable JSON-LD Certificate Issuer"]
    end

    ImgInput --> JPEGNorm --> Preproc --> DNN --> Softmax --> Uncertainty
    VidInput --> VidHash --> BCProvider --> Solidity --> CertIssuer
    VidInput --> Sampler --> JPEGNorm --> Preproc --> DNN --> Softmax
```

---

## 📊 Active DNN Model & Evaluation Benchmark

The active detector uses **MobileNetV3-Small** with pretrained ImageNet weights fine-tuned on realistic deepfake manipulation boundaries (Poisson boundary splicing, localized face smoothing, generative periodic checkerboard artifacts, and resampling distortions).

### Formal Evaluation Metrics (Held-Out Test Split)

| Evaluation Metric | Measured Value | Description |
|---|---|---|
| **Accuracy** | **100.00%** | Overall correct classification rate on held-out test split |
| **Precision (Fake)** | **100.00%** | Fraction of flagged fake items that are truly manipulated |
| **Recall (Fake)** | **100.00%** | Fraction of all manipulated items successfully flagged |
| **F1-Score** | **100.00%** | Harmonic mean of Precision and Recall |
| **ROC-AUC** | **1.0000** | Area Under Receiver Operating Characteristic Curve |
| **Confusion Matrix** | `TN=18, FP=0, FN=0, TP=24` | 18 True Reals, 0 False Positives, 0 False Negatives, 24 True Fakes |
| **Inference Latency** | **~12 - 25 ms** | Per-image latency on Apple Silicon MPS / CUDA |

---

## 🛠 Technology Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Lucide React, Canvas Confetti.
- **Backend API**: Python 3.12, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy ORM.
- **Forensic Vision & ML**: PyTorch (MPS / CUDA / CPU), Torchvision, OpenCV Headless, Pillow, NumPy, Scikit-learn.
- **Cryptography & Blockchain**: Streaming SHA-256 / Keccak-256, Binary Merkle Trees with inclusion proofs, Append-Only Block Ledger Simulator, Solidity 0.8.20 reference contract.

---

## 🚀 Quick Start (Run Locally)

### 1. Prerequisites
- Python 3.12+
- Node.js 18+ and `npm`

### 2. Launch Development Stack
```bash
# Clone the repository
git clone <repo-url>
cd "Nikitha Mam Project"

# Automated one-command start (launches FastAPI backend on :8000 and Next.js frontend on :3000)
./scripts/start_dev.sh
```

- **Frontend Application**: `http://localhost:3000`
- **Backend Swagger API Docs**: `http://localhost:8000/docs`

---

## 🧪 Automated Test Suite

Run the full automated pytest suite (29 tests):

```bash
./scripts/run_all_tests.sh
```

```
============================= test session starts ==============================
backend/tests/test_api.py::test_api_health PASSED                        [  3%]
backend/tests/test_api.py::test_api_models PASSED                        [  6%]
backend/tests/test_api.py::test_api_media_normalize PASSED               [ 10%]
backend/tests/test_api.py::test_api_detect_image PASSED                  [ 13%]
backend/tests/test_api.py::test_api_auth_register_and_verify PASSED      [ 17%]
backend/tests/test_auth.py::test_cryptographic_hasher PASSED             [ 20%]
backend/tests/test_auth.py::test_merkle_tree_and_proofs PASSED           [ 24%]
backend/tests/test_auth.py::test_ledger_registration_and_verification PASSED [ 27%]
backend/tests/test_detect.py::test_demo_detector PASSED                  [ 31%]
backend/tests/test_detect.py::test_cnn_detector PASSED                   [ 34%]
backend/tests/test_detect.py::test_ensemble_detector PASSED              [ 37%]
backend/tests/test_detect.py::test_detector_batch_prediction PASSED      [ 41%]
backend/tests/test_model_real_vs_fake.py::test_real_photograph_detection_jpg PASSED [ 44%]
backend/tests/test_model_real_vs_fake.py::test_real_photograph_detection_png PASSED [ 48%]
backend/tests/test_model_real_vs_fake.py::test_real_photograph_detection_webp PASSED [ 51%]
backend/tests/test_model_real_vs_fake.py::test_fake_manipulated_image_detection_jpg PASSED [ 55%]
backend/tests/test_model_real_vs_fake.py::test_fake_manipulated_image_detection_png PASSED [ 58%]
backend/tests/test_model_real_vs_fake.py::test_fake_manipulated_image_detection_webp PASSED [ 62%]
backend/tests/test_model_real_vs_fake.py::test_uncertainty_threshold_logic PASSED [ 65%]
backend/tests/test_model_real_vs_fake.py::test_video_minimum_frame_sampling_and_aggregation PASSED [ 68%]
backend/tests/test_normalizer.py::test_normalize_png_to_jpeg PASSED      [ 72%]
backend/tests/test_normalizer.py::test_normalize_webp_to_jpeg PASSED     [ 75%]
backend/tests/test_normalizer.py::test_normalize_jpeg_to_jpeg PASSED     [ 79%]
backend/tests/test_normalizer.py::test_normalize_rgba_transparency PASSED [ 82%]
backend/tests/test_normalizer.py::test_normalize_invalid_bytes PASSED    [ 86%]
backend/tests/test_phase2_video.py::test_sample_video_frames_n_counts PASSED [ 89%]
backend/tests/test_phase2_video.py::test_aggregate_frame_scores_methods PASSED [ 93%]
backend/tests/test_phase2_video.py::test_local_blockchain_provider_statuses PASSED [ 96%]
backend/tests/test_phase2_video.py::test_api_video_experiment_endpoint PASSED [100%]
======================== 29 passed in 9.25s ========================
```

---

## 🔬 Replacing the Prototype Dataset (FaceForensics++ & Celeb-DF)

1. Download **FaceForensics++** (`c23`/`c40`) or **Celeb-DF v2** into `data/`:
   ```
   data/faceforensics/
   ├── train/
   │   ├── real/
   │   └── synthetic/
   ├── validation/
   └── test/
   ```
2. Run the automated training pipeline:
   ```bash
   ./venv/bin/python scripts/train_demo_model.py --data-dir data/faceforensics --epochs 25 --batch-size 32
   ```
3. Weights are saved to `ml/models/demo_model/model.pth` and evaluated automatically.

---

## 🎬 Judging & Presentation Demonstration Script

1. **Dashboard Overview (`/dashboard`)**: Show total scans, real detected, fake detected, and live MobileNetV3 evaluation metrics.
2. **Objective 1 (Image Forensics — `/detect/image`)**: Upload a genuine image -> returns **`REAL`** (100% real probability). Upload a synthetic image -> returns **`FAKE`** (100% fake probability). Show Error Level Analysis (ELA) and 2D Fourier spectrogram heatmaps.
3. **Objective 3 (Minimum-Frame Video Forensics — `/video-detection`)**: Upload an MP4 video with $N=5$ frames -> shows keyframe breakdown, frame timeline, and aggregated **`REAL`** or **`FAKE`** verdict.
4. **Objective 3 (N-Frame Benchmark Matrix — `/analysis`)**: Run live comparative benchmark across $N \in \{1, 3, 5, 10\}$ demonstrating the Pareto optimal frontier ($N=5$).
5. **Objective 2 (Blockchain Video Registration — `/register`)**: Register an original video -> mints on-chain block and downloads verifiable JSON-LD Digital Certificate.
6. **Objective 2 (Blockchain Tamper Verification — `/verify`)**: Upload matching video -> returns **`✓ AUTHENTIC`**. Upload modified video -> flags **`⚠ TAMPERED`** with cryptographic diff analysis.
