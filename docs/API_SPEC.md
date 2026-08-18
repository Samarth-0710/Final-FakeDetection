# REST API Specification

Base URL: `http://localhost:8000/api`

---

## 1. System & Health

### `GET /api/health`
Returns system status, active ML pipeline, device hardware, and database connection.

**Response (200 OK):**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "environment": "development",
  "active_model": "Deep Forensic Neural Network (CNN)",
  "is_demo_mode": false,
  "blockchain_status": {
    "block_height": 3,
    "total_registrations": 2,
    "is_chain_valid": true,
    "latest_block_hash": "a9f82...",
    "network": "TamperProof-LocalNet (EVM-Compatible)"
  },
  "database_connected": true,
  "device": "mps"
}
```

### `GET /api/models`
Returns registered detection architectures and active configuration.

---

## 2. Media Normalization

### `POST /api/media/normalize`
Converts any uploaded image to standardized JPEG format.

**Request:** `multipart/form-data`
- `file`: Image file (PNG, WEBP, BMP, TIFF, JPG)
- `quality`: Integer (default: 92)

**Response (200 OK):**
```json
{
  "success": true,
  "normalization": {
    "original_format": "PNG",
    "normalized_format": "JPEG",
    "original_size_bytes": 450212,
    "normalized_size_bytes": 112040,
    "width": 1024,
    "height": 1024,
    "compression_ratio": 4.018,
    "sha256_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "is_normalized": true
  },
  "message": "Successfully normalized PNG to standard baseline JPEG."
}
```

---

## 3. Forensic Detection

### `POST /api/detect/image`
Executes forensic inspection on uploaded image.

**Request:** `multipart/form-data`
- `file`: Image file
- `model_choice`: Optional ("auto", "demo", "cnn", "ensemble")
- `jpeg_quality`: Optional integer (default 92)

**Response (200 OK):**
```json
{
  "id": "c7f99be4-659a-4c40-9a28-2d8544d673ea",
  "prediction": "synthetic",
  "confidence": 0.874,
  "synthetic_probability": 0.874,
  "media_type": "image",
  "file_name": "sample_manipulated.png",
  "normalized_format": "jpeg",
  "normalization": { ... },
  "model": "Deep Forensic Neural Network (CNN)",
  "model_type": "cnn_trained",
  "is_demo_mode": false,
  "processing_time_ms": 24.5,
  "forensic_metrics": {
    "ela_anomaly_score": 0.72,
    "fft_high_freq_ratio": 0.65,
    "laplacian_variance": 420.5,
    "color_inconsistency": 0.58,
    "metadata_anomalies": ["JPEG compression anomaly detected"],
    "ela_heatmap": "data:image/png;base64,...",
    "fft_spectrum": "data:image/png;base64,..."
  },
  "feature_breakdown": {
    "neural_synthetic_logit": 2.45,
    "neural_real_logit": -1.12,
    "error_level_analysis": 0.72,
    "spectral_anomaly": 0.65
  },
  "explanation": "Trained Deep CNN evaluated neural feature representations. Classified as SYNTHETIC...",
  "created_at": "2026-08-18T13:30:00Z"
}
```

### `POST /api/detect/video`
Minimum-frame video analysis.

**Request:** `multipart/form-data`
- `file`: Video file (MP4, MOV, AVI, WEBM)
- `sample_count`: Integer (e.g. 5, 10, 20)
- `jpeg_quality`: Integer (default 92)

---

## 4. Blockchain Authentication

### `POST /api/auth/register-video`
Registers video byte stream and keyframe Merkle Tree onto blockchain ledger.

### `POST /api/auth/verify-video`
Validates video bytes against confirmed blockchain ledger blocks.

### `GET /api/auth/ledger`
Returns ledger blocks and validator status.

---

## 5. History & Evidence Locker

### `GET /api/history`
Query historical scans with filtering by `media_type` and `prediction`.

### `GET /api/history/{id}`
Full detailed report with all metadata, heatmaps, and frame analyses.

### `DELETE /api/history/{id}`
Deletes scan from local audit record.
