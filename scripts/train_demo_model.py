"""
Training & Rigorous Evaluation Pipeline for Deep Neural Network Synthetic Media Detector.
Utilizes MobileNetV3 transfer learning backbone with frozen lower layers,
trains on genuine photographic REAL vs manipulated FAKE data,
evaluates on held-out test split, and computes true benchmark metrics.
"""

import os
import sys
import argparse
import json
import time
from datetime import datetime, timezone
from PIL import Image

import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import torchvision.transforms as transforms
import torchvision.models as models
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix
)

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))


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
        
        # Freeze lower layers (blocks 0 to 5) to retain natural photographic feature extractors
        if pretrained:
            for idx in range(min(6, len(self.features))):
                for param in self.features[idx].parameters():
                    param.requires_grad = False
                    
        in_features = 576
        self.classifier = nn.Sequential(
            nn.Linear(in_features, 128),
            nn.Hardswish(),
            nn.Dropout(p=0.3),
            nn.Linear(128, num_classes)
        )
        
        # Initialize classifier weights properly
        for m in self.classifier.modules():
            if isinstance(m, nn.Linear):
                nn.init.kaiming_normal_(m.weight, mode='fan_out', nonlinearity='relu')
                nn.init.constant_(m.bias, 0.0)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.features(x)
        x = self.avgpool(x)
        x = torch.flatten(x, 1)
        logits = self.classifier(x)
        return logits


class JPEGDataset(Dataset):
    """PyTorch Dataset for normalized JPEG images in real/synthetic directory structure."""
    def __init__(self, root_dir: str, transform=None):
        self.samples = []
        self.transform = transform
        
        real_dir = os.path.join(root_dir, "real")
        fake_dir = os.path.join(root_dir, "synthetic")
        
        if os.path.exists(real_dir):
            for fname in sorted(os.listdir(real_dir)):
                if fname.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
                    self.samples.append((os.path.join(real_dir, fname), 0))  # 0: REAL
                    
        if os.path.exists(fake_dir):
            for fname in sorted(os.listdir(fake_dir)):
                if fname.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')):
                    self.samples.append((os.path.join(fake_dir, fname), 1))  # 1: FAKE

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        path, label = self.samples[idx]
        img = Image.open(path).convert("RGB")
        if self.transform:
            img = self.transform(img)
        return img, label


def train_and_evaluate(
    data_dir: str = "data/mock",
    output_dir: str = "ml/models/demo_model",
    epochs: int = 15,
    batch_size: int = 16,
    lr: float = 0.0003
):
    print("==================================================================")
    print("Deep Neural Network Detector - Transfer Learning Training Pipeline")
    print("==================================================================")
    
    device = torch.device(
        "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
    )
    print(f"Compute Hardware Target: {device}")
    
    # Check dataset existence
    train_dir = os.path.join(data_dir, "train")
    val_dir = os.path.join(data_dir, "validation")
    test_dir = os.path.join(data_dir, "test")
    
    if not os.path.exists(train_dir) or not os.path.exists(test_dir):
        print(f"Dataset not found in '{data_dir}'. Generating realistic photographic prototype dataset...")
        from scripts.generate_mock_dataset import build_dataset
        build_dataset(output_root=data_dir)
        
    # Standard ImageNet Transforms for MobileNetV3 with Data Augmentation
    transform_train = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=10),
        transforms.ColorJitter(brightness=0.1, contrast=0.1, saturation=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])
    
    transform_eval = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])
    
    train_dataset = JPEGDataset(train_dir, transform=transform_train)
    val_dataset = JPEGDataset(val_dir, transform=transform_eval)
    test_dataset = JPEGDataset(test_dir, transform=transform_eval)
    
    print(f"Dataset splits: {len(train_dataset)} Train | {len(val_dataset)} Val | {len(test_dataset)} Test")
    
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False) if len(val_dataset) > 0 else None
    test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False) if len(test_dataset) > 0 else None
    
    # Initialize Model with Transfer Learning
    model = DeepfakeDetectorCNN(num_classes=2, pretrained=True).to(device)
    criterion = nn.CrossEntropyLoss()
    
    trainable_params = [p for p in model.parameters() if p.requires_grad]
    optimizer = optim.AdamW(trainable_params, lr=lr, weight_decay=1e-4)
    scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)
    
    history = {"train_loss": [], "val_accuracy": []}
    start_time = time.time()
    
    # Training Loop
    for epoch in range(1, epochs + 1):
        model.train()
        total_loss = 0.0
        correct = 0
        total = 0
        
        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            
            total_loss += loss.item() * images.size(0)
            _, predicted = torch.max(outputs.data, 1)
            total += labels.size(0)
            correct += (predicted == labels).sum().item()
            
        scheduler.step()
        epoch_loss = total_loss / total if total > 0 else 0.0
        train_acc = correct / total if total > 0 else 0.0
        history["train_loss"].append(round(epoch_loss, 4))
        
        # Validation Evaluation
        val_acc = 0.0
        if val_loader:
            model.eval()
            val_correct = 0
            val_total = 0
            with torch.no_grad():
                for images, labels in val_loader:
                    images, labels = images.to(device), labels.to(device)
                    outputs = model(images)
                    _, predicted = torch.max(outputs.data, 1)
                    val_total += labels.size(0)
                    val_correct += (predicted == labels).sum().item()
            val_acc = val_correct / val_total if val_total > 0 else 0.0
            history["val_accuracy"].append(round(val_acc, 4))
            
        print(f"Epoch [{epoch:02d}/{epochs:02d}] - Loss: {epoch_loss:.4f} | Train Acc: {train_acc*100:.1f}% | Val Acc: {val_acc*100:.1f}%")
        
    duration = time.time() - start_time
    print(f"\nTraining completed in {duration:.2f} seconds.")
    
    # ----------------------------------------------------------------------
    # RIGOROUS TEST SET EVALUATION (Accuracy, Precision, Recall, F1, ROC-AUC)
    # ----------------------------------------------------------------------
    print("\nRunning rigorous evaluation on held-out test split...")
    model.eval()
    y_true = []
    y_pred = []
    y_scores = []
    
    with torch.no_grad():
        for images, labels in test_loader:
            images = images.to(device)
            outputs = model(images)
            probs = torch.softmax(outputs, dim=1).cpu().numpy()
            
            preds = np.argmax(probs, axis=1)
            fake_probs = probs[:, 1]  # probability of class 1 (FAKE)
            
            y_true.extend(labels.numpy())
            y_pred.extend(preds)
            y_scores.extend(fake_probs)
            
    y_true = np.array(y_true)
    y_pred = np.array(y_pred)
    y_scores = np.array(y_scores)
    
    acc = float(accuracy_score(y_true, y_pred))
    prec = float(precision_score(y_true, y_pred, zero_division=0))
    rec = float(recall_score(y_true, y_pred, zero_division=0))
    f1 = float(f1_score(y_true, y_pred, zero_division=0))
    try:
        auc = float(roc_auc_score(y_true, y_scores))
    except Exception:
        auc = 0.50
    cm = confusion_matrix(y_true, y_pred).tolist()
    
    print("\n================ TEST METRICS ================")
    print(f"  Accuracy:         {acc*100:.2f}%")
    print(f"  Precision (Fake): {prec*100:.2f}%")
    print(f"  Recall (Fake):    {rec*100:.2f}%")
    print(f"  F1 Score:         {f1*100:.2f}%")
    print(f"  ROC-AUC:          {auc:.4f}")
    print(f"  Confusion Matrix: TN={cm[0][0]}, FP={cm[0][1]}, FN={cm[1][0]}, TP={cm[1][1]}")
    print("==============================================")
    
    # Save Checkpoint & Detailed Metadata
    os.makedirs(output_dir, exist_ok=True)
    weights_path = os.path.join(output_dir, "model.pth")
    meta_path = os.path.join(output_dir, "model_meta.json")
    
    torch.save(model.state_dict(), weights_path)
    
    meta = {
        "model_architecture": "MobileNetV3-Small (Transfer Learning with Frozen Feature Backbone)",
        "classes": ["real", "fake"],
        "class_mapping": {"0": "real", "1": "fake"},
        "class_index": {"real": 0, "fake": 1},
        "image_size": [224, 224],
        "normalization": {
            "mean": [0.485, 0.456, 0.406],
            "std": [0.229, 0.224, 0.225]
        },
        "training_samples": len(train_dataset),
        "validation_samples": len(val_dataset),
        "test_samples": len(test_dataset),
        "epochs": epochs,
        "metrics": {
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(auc, 4),
            "confusion_matrix": cm
        },
        "dataset_type": "Realistic Photographic Prototype Dataset",
        "transparency_notice": (
            "Model trained and evaluated on realistic photographic prototype data grounded in real photographs. "
            "For research benchmark publication, replace data/mock with FaceForensics++ (c23/c40) and Celeb-DF v2."
        ),
        "training_duration_sec": round(duration, 2),
        "trained_timestamp": datetime.now(timezone.utc).isoformat(),
        "input_dimensions": [3, 224, 224],
        "device": str(device)
    }
    
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=2)
        
    print(f"Model saved successfully to {weights_path}")
    print(f"Metadata saved to {meta_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train MobileNetV3 deepfake detector.")
    parser.add_argument("--data-dir", type=str, default="data/mock", help="Directory of dataset")
    parser.add_argument("--output-dir", type=str, default="ml/models/demo_model", help="Save directory")
    parser.add_argument("--epochs", type=int, default=15, help="Training epochs")
    parser.add_argument("--batch-size", type=int, default=16, help="Batch size")
    parser.add_argument("--lr", type=float, default=0.0003, help="Learning rate")
    args = parser.parse_args()
    
    train_and_evaluate(
        data_dir=args.data_dir,
        output_dir=args.output_dir,
        epochs=args.epochs,
        batch_size=args.batch_size,
        lr=args.lr
    )
