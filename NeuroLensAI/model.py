from pathlib import Path
from typing import Dict, Tuple, Union

import cv2
import numpy as np
import torch
import torch.nn as nn

BASE_DIR = Path(__file__).resolve().parent
DEFAULT_DATASET_DIR = BASE_DIR.parent / "Mars-Shot-X-Dataset-" / "Training"
MODELS_DIR = BASE_DIR / "models"
DEFAULT_MODEL_PATH = MODELS_DIR / "neurolens_resnet18.pth"
DEFAULT_METRICS_PATH = MODELS_DIR / "metrics.json"

CLASS_NAMES = ["glioma", "meningioma", "notumor", "pituitary"]
IMG_SIZE = 224
IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


class BasicBlock(nn.Module):
    expansion = 1

    def __init__(self, in_planes: int, planes: int, stride: int = 1):
        super().__init__()
        self.conv1 = nn.Conv2d(in_planes, planes, 3, stride=stride, padding=1, bias=False)
        self.bn1 = nn.BatchNorm2d(planes)
        self.relu = nn.ReLU(inplace=True)
        self.conv2 = nn.Conv2d(planes, planes, 3, stride=1, padding=1, bias=False)
        self.bn2 = nn.BatchNorm2d(planes)
        self.downsample = None
        if stride != 1 or in_planes != planes:
            self.downsample = nn.Sequential(
                nn.Conv2d(in_planes, planes, 1, stride=stride, bias=False),
                nn.BatchNorm2d(planes),
            )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        identity = x
        out = self.relu(self.bn1(self.conv1(x)))
        out = self.bn2(self.conv2(out))
        if self.downsample is not None:
            identity = self.downsample(x)
        return self.relu(out + identity)


class ResNet18(nn.Module):
    def __init__(self, num_classes: int = len(CLASS_NAMES)):
        super().__init__()
        self.in_planes = 64
        self.conv1 = nn.Conv2d(3, 64, 7, stride=2, padding=3, bias=False)
        self.bn1 = nn.BatchNorm2d(64)
        self.relu = nn.ReLU(inplace=True)
        self.maxpool = nn.MaxPool2d(3, stride=2, padding=1)
        self.layer1 = self._make_layer(64, 2, 1)
        self.layer2 = self._make_layer(128, 2, 2)
        self.layer3 = self._make_layer(256, 2, 2)
        self.layer4 = self._make_layer(512, 2, 2)
        self.avgpool = nn.AdaptiveAvgPool2d((1, 1))
        self.fc = nn.Linear(512, num_classes)

    def _make_layer(self, planes: int, num_blocks: int, stride: int) -> nn.Sequential:
        strides = [stride] + [1] * (num_blocks - 1)
        layers = []
        for s in strides:
            layers.append(BasicBlock(self.in_planes, planes, stride=s))
            self.in_planes = planes
        return nn.Sequential(*layers)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.maxpool(self.relu(self.bn1(self.conv1(x))))
        x = self.layer4(self.layer3(self.layer2(self.layer1(x))))
        return self.fc(torch.flatten(self.avgpool(x), 1))


def read_image_opencv(source: Union[bytes, str, Path, np.ndarray]) -> np.ndarray:
    if isinstance(source, np.ndarray):
        img = source
        if img.ndim == 2:
            img = cv2.cvtColor(img, cv2.COLOR_GRAY2RGB)
        elif img.shape[2] == 4:
            img = cv2.cvtColor(img, cv2.COLOR_BGRA2RGB)
        return img
    if isinstance(source, (str, Path)):
        img_bgr = cv2.imread(str(source))
        if img_bgr is None:
            raise ValueError(f"Could not read image from path: {source}")
        return cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    if isinstance(source, (bytes, bytearray)):
        img_bgr = cv2.imdecode(np.frombuffer(source, dtype=np.uint8), cv2.IMREAD_COLOR)
        if img_bgr is None:
            raise ValueError("Could not decode uploaded image bytes.")
        return cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    raise TypeError(f"Unsupported image source type: {type(source).__name__}")


def preprocess_mri_image(source: Union[bytes, str, Path, np.ndarray], img_size: int = IMG_SIZE) -> np.ndarray:
    img_rgb = read_image_opencv(source)
    lab = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2LAB)
    l_chan, a_chan, b_chan = cv2.split(lab)
    l_enhanced = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(l_chan)
    enhanced_rgb = cv2.cvtColor(cv2.merge((l_enhanced, a_chan, b_chan)), cv2.COLOR_LAB2RGB)
    resized = cv2.resize(enhanced_rgb, (img_size, img_size), interpolation=cv2.INTER_AREA)
    normalized = (resized.astype(np.float32) / 255.0 - IMAGENET_MEAN) / IMAGENET_STD
    return np.transpose(normalized, (2, 0, 1))


def load_model(model_path: Union[str, Path] = DEFAULT_MODEL_PATH, device: Union[str, torch.device] = "cpu") -> Tuple[ResNet18, list]:
    path = Path(model_path)
    if not path.exists():
        raise FileNotFoundError(f"Model checkpoint not found: {path}")
    checkpoint = torch.load(path, map_location=device, weights_only=True)
    if isinstance(checkpoint, dict) and "state_dict" in checkpoint:
        class_names = checkpoint.get("class_names", CLASS_NAMES)
        state_dict = checkpoint["state_dict"]
    else:
        class_names = CLASS_NAMES
        state_dict = checkpoint
    model = ResNet18(num_classes=len(class_names)).to(device)
    model.load_state_dict(state_dict)
    model.eval()
    return model, list(class_names)


def predict_image(
    model: ResNet18,
    image_source: Union[bytes, str, Path, np.ndarray],
    class_names: list = CLASS_NAMES,
    device: Union[str, torch.device] = "cpu",
    img_size: int = IMG_SIZE,
) -> Dict:
    tensor = torch.from_numpy(preprocess_mri_image(image_source, img_size=img_size)).unsqueeze(0).to(device)
    with torch.no_grad():
        probs = torch.softmax(model(tensor), dim=1)[0].cpu().numpy()
    top_idx = int(np.argmax(probs))
    return {
        "predicted_class": class_names[top_idx],
        "confidence": round(float(probs[top_idx]), 6),
        "probabilities": {name: round(float(probs[idx]), 6) for idx, name in enumerate(class_names)},
    }
