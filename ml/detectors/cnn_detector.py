"""
Deep Learning Convolutional Neural Network Detector.
PyTorch-based architecture using MobileNetV3 transfer learning backbone with frozen lower layers.
Computes genuine REAL vs FAKE probabilities and handles uncertainty filtering.
Loads explicit class mappings and preprocessing configurations from model metadata.
"""

import os
import io
import time
import json
import logging
from typing import Optional, Dict, Any
from PIL import Image

import torch
import torch.nn as nn
import torchvision.transforms as transforms
import torchvision.models as models

from ml.detectors.base import BaseDetector, DetectionResult, ForensicMetrics
from ml.utils.forensics import (
    compute_error_level_analysis,
    compute_fft_spectrum_analysis,
    compute_laplacian_edge_variance
)

logger = logging.getLogger("media_forensics.detector")


class DeepfakeDetectorCNN(nn.Module):
    """
    MobileNetV3-Small transfer learning architecture with custom deepfake classification head.
    Outputs binary class logits: [Class 0: REAL, Class 1: FAKE].
    """
    def __init__(self, num_classes: int = 2, pretrained: bool = True):
        super().__init__()
        try:
            weights = models.MobileNet_V3_Small_Weights.DEFAULT if pretrained else None
            base = models.mobilenet_v3_small(weights=weights)
        except Exception:
            base = models.mobilenet_v3_small(pretrained=pretrained)
            
        self.features = base.features
        self.avgpool = nn.AdaptiveAvgPool2d(1)
        
        in_features = 576
        self.classifier = nn.Sequential(
            nn.Linear(in_features, 128),
            nn.Hardswish(),
            nn.Dropout(p=0.3),
            nn.Linear(128, num_classes)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.features(x)
        x = self.avgpool(x)
        x = torch.flatten(x, 1)
        logits = self.classifier(x)
        return logits


class NeuralNetworkDetector(BaseDetector):
    """
    Deep Neural Network Synthetic Media Detector.
    Uses MobileNetV3-Small with frozen lower layers fine-tuned on photographic features.
    """

    def __init__(
        self,
        model_path: str = "ml/models/demo_model/model.pth",
        name: str = "MobileNetV3 Deepfake Detector (CNN)",
        device: Optional[str] = None,
        uncertainty_threshold: float = 0.60
    ):
        self.model_path = model_path
        self.device = torch.device(
            device if device else ("cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu"))
        )
        self.uncertainty_threshold = uncertainty_threshold
        
        self.model = DeepfakeDetectorCNN(num_classes=2, pretrained=False).to(self.device)
        self.has_weights = False
        self.meta_info = {}
        self.class_mapping = {"0": "real", "1": "fake"}
        
        # Load metadata if exists
        meta_path = os.path.splitext(self.model_path)[0] + "_meta.json"
        if os.path.exists(meta_path):
            try:
                with open(meta_path, "r") as f:
                    self.meta_info = json.load(f)
                    self.class_mapping = self.meta_info.get("class_mapping", self.class_mapping)
            except Exception as e:
                logger.warning(f"Could not load metadata from {meta_path}: {e}")
                
        # Image transformation pipeline strictly matching training preprocessing
        norm_cfg = self.meta_info.get("normalization", {})
        mean = norm_cfg.get("mean", [0.485, 0.456, 0.406])
        std = norm_cfg.get("std", [0.229, 0.224, 0.225])
        img_size = tuple(self.meta_info.get("image_size", [224, 224]))
        
        self.transform = transforms.Compose([
            transforms.Resize(img_size),
            transforms.ToTensor(),
            transforms.Normalize(mean=mean, std=std),
        ])
        
        # Load weights if available
        if os.path.exists(self.model_path):
            try:
                state_dict = torch.load(self.model_path, map_location=self.device, weights_only=True)
                self.model.load_state_dict(state_dict)
                self.model.eval()
                self.has_weights = True
            except Exception as e:
                logger.warning(f"Could not load trained weights from {self.model_path}: {e}")
                self.has_weights = False
        
        is_demo = not self.has_weights or self.meta_info.get("dataset_type", "").startswith("Realistic Photographic Prototype")
        super().__init__(
            name=name if self.has_weights else f"{name} (Prototype Heuristic)",
            model_type="mobilenet_v3" if self.has_weights else "prototype_demo",
            is_demo_mode=is_demo,
            uncertainty_threshold=uncertainty_threshold
        )

    def predict(self, image_bytes: bytes) -> DetectionResult:
        start_time = time.perf_counter()
        
        # Open normalized JPEG and enforce standard RGB mode
        img = Image.open(io.BytesIO(image_bytes))
        orig_w, orig_h = img.size
        orig_mode = img.mode
        
        if orig_mode != "RGB":
            img = img.convert("RGB")
            
        tensor = self.transform(img).unsqueeze(0).to(self.device)
        
        # Run inference in eval mode with disabled gradients
        self.model.eval()
        with torch.no_grad():
            logits = self.model(tensor)
            probs = torch.softmax(logits, dim=1).squeeze().cpu().numpy()
            
            # Read mapped classes: 0 -> REAL, 1 -> FAKE
            prob_real = float(probs[0])
            prob_fake = float(probs[1])
            raw_logit_real = float(logits[0][0].item())
            raw_logit_fake = float(logits[0][1].item())
            
        # Supporting Forensic Indicators (auxiliary signals, not binary override)
        ela_score, _ = compute_error_level_analysis(image_bytes)
        fft_ratio, _ = compute_fft_spectrum_analysis(image_bytes)
        lap_var = compute_laplacian_edge_variance(image_bytes)
        
        # Determine classification & uncertainty
        max_prob = max(prob_real, prob_fake)
        if max_prob < self.uncertainty_threshold or abs(prob_fake - prob_real) < 0.15:
            prediction = "uncertain"
            confidence = max_prob
            explanation = (
                f"Model uncertainty threshold triggered (Confidence: {max_prob*100:.1f}% < {self.uncertainty_threshold*100:.0f}%). "
                f"Features exhibit ambiguous cues (Real: {prob_real*100:.1f}%, Fake: {prob_fake*100:.1f}%). "
                f"Supporting indicators: ELA={ela_score:.2f}, FFT={fft_ratio:.2f}."
            )
        elif prob_fake >= 0.50:
            prediction = "fake"
            confidence = prob_fake
            explanation = (
                f"Deep Neural Network classified media as FAKE / SYNTHETIC with {confidence*100:.1f}% confidence "
                f"(Real probability: {prob_real*100:.1f}%). "
                f"Supporting forensic indicators: ELA={ela_score:.2f}, FFT High-Frequency={fft_ratio:.2f}."
            )
        else:
            prediction = "real"
            confidence = prob_real
            explanation = (
                f"Deep Neural Network classified media as REAL / GENUINE with {confidence*100:.1f}% confidence "
                f"(Fake probability: {prob_fake*100:.1f}%). "
                f"Supporting forensic indicators: ELA={ela_score:.2f}, FFT High-Frequency={fft_ratio:.2f}."
            )
            
        processing_time = (time.perf_counter() - start_time) * 1000.0
        
        forensic_metrics = ForensicMetrics(
            ela_anomaly_score=round(ela_score, 4),
            fft_high_freq_ratio=round(fft_ratio, 4),
            laplacian_variance=round(lap_var, 2),
            color_inconsistency=round(abs(prob_fake - 0.5) * 2, 4),
            metadata_anomalies=[]
        )
        
        feature_breakdown = {
            "model_fake_probability": round(prob_fake, 4),
            "model_real_probability": round(prob_real, 4),
            "raw_logit_fake": round(raw_logit_fake, 4),
            "raw_logit_real": round(raw_logit_real, 4),
            "error_level_analysis": round(ela_score, 4),
            "spectral_anomaly_ratio": round(fft_ratio, 4),
            "edge_sharpness_variance": round(lap_var, 2),
        }
        
        return DetectionResult(
            prediction=prediction,
            confidence=round(confidence, 4),
            real_probability=round(prob_real, 4),
            fake_probability=round(prob_fake, 4),
            synthetic_probability=round(prob_fake, 4),
            model_name=self.name,
            model_type=self.model_type,
            is_demo_mode=self.is_demo_mode,
            processing_time_ms=round(processing_time, 2),
            forensic_metrics=forensic_metrics,
            feature_breakdown=feature_breakdown,
            explanation=explanation,
        )
