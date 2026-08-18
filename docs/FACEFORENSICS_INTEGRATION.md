# FaceForensics++ and Celeb-DF Integration Guide

This guide details how to integrate research benchmark datasets (**FaceForensics++** and **Celeb-DF v2**) and load state-of-the-art pretrained weights (EfficientNet-B4, Xception, MesoNet) into the Tamper-Proof Video Authentication pipeline.

---

## 1. Supported Benchmark Datasets

### FaceForensics++ (FF++)
- **Manipulation Methods**:
  - `Deepfakes`
  - `Face2Face`
  - `FaceSwap`
  - `NeuralTextures`
  - `FaceShifter`
- **Compression Levels**: Raw (`c0`), High Quality (`c23`), Low Quality (`c40`).

### Celeb-DF (v2)
- High visual quality deepfake dataset with 5,639 videos (590 original YouTube videos of celebrities and 5,019 deepfakes generated using advanced synthesis algorithms).

---

## 2. Directory Structure Setup

Place downloaded datasets or frame extractions under `data/`:
```
data/
├── faceforensics/
│   ├── original_sequences/youtube/c23/videos/
│   ├── manipulated_sequences/
│   │   ├── Deepfakes/c23/videos/
│   │   ├── Face2Face/c23/videos/
│   │   └── FaceSwap/c23/videos/
└── celeb_df/
    ├── Celeb-real/
    └── Celeb-synthesis/
```

---

## 3. Plugging Pretrained Weights into `NeuralNetworkDetector`

1. Convert or download PyTorch weights (e.g., `efficientnet_b4_ffpp.pth` or `xception_ffpp.pth`).
2. Place the file in `ml/models/faceforensics/model.pth`.
3. In `ml/detectors/cnn_detector.py`, instantiate `NeuralNetworkDetector`:

```python
from ml.detectors.cnn_detector import NeuralNetworkDetector

detector = NeuralNetworkDetector(
    model_path="ml/models/faceforensics/model.pth",
    name="FaceForensics++ EfficientNet-B4 Detector"
)
```

4. Configure in `backend/app/core/config.py`:
```bash
MODEL_WEIGHTS_PATH=ml/models/faceforensics/model.pth
DEFAULT_DETECTOR=cnn
```

---

## 4. Fine-Tuning & Evaluation Script Template

```bash
# Generate normalized JPEG frames from FF++ videos
python scripts/extract_ffpp_frames.py --input-dir data/faceforensics --output-dir data/ffpp_normalized_jpegs

# Fine-tune model
python scripts/train_demo_model.py --data-dir data/ffpp_normalized_jpegs --epochs 20 --batch-size 32
```
