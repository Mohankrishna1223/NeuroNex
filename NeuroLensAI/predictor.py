import base64
import json
import os
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Dict, List, Optional, Tuple, Union

import cv2
import numpy as np
import torch
import torch.nn as nn
from PIL import Image
import io

from model import (
    BASE_DIR,
    CLASS_NAMES,
    DEFAULT_MODEL_PATH as RESNET_MODEL_PATH,
    load_model as load_resnet_model,
    predict_image as predict_resnet_image,
)

WORKSPACE_DIR = BASE_DIR.parent
LOCAL_MODELS_DIR = WORKSPACE_DIR / "local_models" / "cnn-v1"
DEFAULT_THRESHOLD = 0.50


def _build_cnn_v1() -> nn.Module:
    """Matches architecture 'build-v1' trained by root NeuroLens_Local.ipynb."""
    layers: List[nn.Module] = []
    channels = 1
    for width in [16, 32, 64, 96]:
        layers.extend(
            [
                nn.Conv2d(channels, width, 3, padding=1),
                nn.BatchNorm2d(width),
                nn.ReLU(),
                nn.MaxPool2d(2),
            ]
        )
        channels = width
    return nn.Sequential(
        *layers,
        nn.AdaptiveAvgPool2d((4, 4)),
        nn.Flatten(),
        nn.Dropout(0.3),
        nn.Linear(96 * 16, 4),
    )


def _open_pil_image(source: Union[bytes, str, Path, np.ndarray, Image.Image]) -> Image.Image:
    if isinstance(source, Image.Image):
        return source.convert("RGB")
    if isinstance(source, (bytes, bytearray)):
        return Image.open(io.BytesIO(source)).convert("RGB")
    if isinstance(source, (str, Path)):
        return Image.open(source).convert("RGB")
    if isinstance(source, np.ndarray):
        return Image.fromarray(source).convert("RGB")
    raise TypeError(f"Unsupported image source type: {type(source).__name__}")


def _preprocess_cnn_v1(img: Image.Image, size: Tuple[int, int] = (128, 128), mean: float = 0.5, std: float = 0.5) -> torch.Tensor:
    gray = img.convert("L").resize((size[1], size[0]), Image.BILINEAR)
    arr = np.asarray(gray, dtype=np.float32) / 255.0
    arr = (arr - mean) / std
    return torch.from_numpy(arr).unsqueeze(0).unsqueeze(0)  # (1, 1, H, W)


def _render_heatmap_b64(img_rgb: np.ndarray, cam: np.ndarray, label_text: str, flagged: bool) -> str:
    """Blend a normalized [0,1] Grad-CAM map onto the RGB MRI and draw a status banner."""
    h, w = img_rgb.shape[:2]
    cam_resized = cv2.resize(np.clip(cam, 0.0, 1.0).astype(np.float32), (w, h))
    heatmap_bgr = cv2.applyColorMap(np.uint8(255 * cam_resized), cv2.COLORMAP_JET)
    heatmap_rgb = cv2.cvtColor(heatmap_bgr, cv2.COLOR_BGR2RGB)
    overlay = cv2.addWeighted(img_rgb, 0.58, heatmap_rgb, 0.42, 0)

    # Draw a top banner directly on the image so findings are visible visually
    banner_h = max(32, int(h * 0.09))
    color = (220, 53, 69) if flagged else (25, 135, 84)  # red if flagged, green if not
    cv2.rectangle(overlay, (0, 0), (w, banner_h), color, -1)
    font_scale = max(0.45, min(0.95, w / 520.0))
    thickness = max(1, int(round(font_scale * 2)))
    cv2.putText(
        overlay,
        label_text,
        (10, int(banner_h * 0.7)),
        cv2.FONT_HERSHEY_SIMPLEX,
        font_scale,
        (255, 255, 255),
        thickness,
        cv2.LINE_AA,
    )

    overlay_bgr = cv2.cvtColor(overlay, cv2.COLOR_RGB2BGR)
    ok, buf = cv2.imencode(".png", overlay_bgr)
    if not ok:
        raise RuntimeError("Failed to encode heatmap image.")
    return base64.b64encode(buf.tobytes()).decode("ascii")


class BasePredictor(ABC):
    """Pluggable predictor interface for brain MRI classification and tumor flagging."""

    name: str
    classes: List[str]
    threshold: float

    @abstractmethod
    def predict(self, source: Union[bytes, str, Path, np.ndarray, Image.Image]) -> Dict:
        raise NotImplementedError

    def explain_image(
        self,
        source: Union[bytes, str, Path, np.ndarray, Image.Image],
        prediction: Dict,
    ) -> Optional[str]:
        """Return a base64 PNG heatmap overlay highlighting regions influencing the prediction."""
        return None


class CNNBuildV1Predictor(BasePredictor):
    """Adapter for the trained 4-block CNN saved under local_models/cnn-v1/<hash>/."""

    def __init__(self, model_dir: Path, device: Union[str, torch.device] = "cpu"):
        self.model_dir = Path(model_dir)
        meta_path = self.model_dir / "metadata.json"
        weights_path = self.model_dir / "weights.pt"
        if not weights_path.exists():
            raise FileNotFoundError(f"CNN weights not found: {weights_path}")

        meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
        self.classes = list(meta.get("classes", CLASS_NAMES))
        self.threshold = float(meta.get("threshold", DEFAULT_THRESHOLD))
        self.size = tuple(meta.get("size", [128, 128]))
        self.mean = float((meta.get("mean") or [0.5])[0])
        self.std = float((meta.get("std") or [0.5])[0])
        self.device = torch.device(device)
        self.name = f"cnn-v1:{self.model_dir.name}"
        self.normal_idx = self.classes.index("notumor")

        self.model = _build_cnn_v1().to(self.device)
        state = torch.load(weights_path, map_location=self.device, weights_only=True)
        self.model.load_state_dict(state)
        self.model.eval()

    def predict(self, source: Union[bytes, str, Path, np.ndarray, Image.Image]) -> Dict:
        img = _open_pil_image(source)
        x = _preprocess_cnn_v1(img, size=self.size, mean=self.mean, std=self.std).to(self.device)
        with torch.inference_mode():
            probs = self.model(x).softmax(dim=1)[0].cpu().numpy()

        top_idx = int(np.argmax(probs))
        tumor_score = float(1.0 - probs[self.normal_idx])
        return {
            "predicted_class": self.classes[top_idx],
            "confidence": round(float(probs[top_idx]), 6),
            "tumor_score": round(tumor_score, 6),
            "flagged": bool(tumor_score >= self.threshold),
            "threshold": self.threshold,
            "predictor_name": self.name,
            "probabilities": {
                cls: round(float(probs[i]), 6) for i, cls in enumerate(self.classes)
            },
        }

    def explain_image(
        self,
        source: Union[bytes, str, Path, np.ndarray, Image.Image],
        prediction: Dict,
    ) -> str:
        """Compute Grad-CAM on the last Conv/ReLU block of cnn-v1 and overlay onto the MRI."""
        img = _open_pil_image(source)
        img_rgb = np.asarray(img, dtype=np.uint8)
        x = _preprocess_cnn_v1(img, size=self.size, mean=self.mean, std=self.std).to(self.device)
        x.requires_grad_(True)

        activations: List[torch.Tensor] = []
        gradients: List[torch.Tensor] = []

        target_layer = self.model[14]  # ReLU of the 4th conv block

        def fwd_hook(_mod, _inp, out):
            activations.append(out)

        def bwd_hook(_mod, _grad_in, grad_out):
            gradients.append(grad_out[0])

        h_fwd = target_layer.register_forward_hook(fwd_hook)
        h_bwd = target_layer.register_full_backward_hook(bwd_hook)
        try:
            self.model.zero_grad(set_to_none=True)
            logits = self.model(x)
            target_idx = self.classes.index(prediction["predicted_class"])
            score = logits[0, target_idx]
            score.backward()
        finally:
            h_fwd.remove()
            h_bwd.remove()

        acts = activations[0][0].detach().cpu().numpy()   # (C, H, W)
        grads = gradients[0][0].detach().cpu().numpy()    # (C, H, W)
        weights = grads.mean(axis=(1, 2), keepdims=True)
        cam = np.maximum((weights * acts).sum(axis=0), 0.0)
        if cam.max() > 1e-8:
            cam = cam / cam.max()

        status = "FLAGGED" if prediction.get("flagged") else "NOT FLAGGED"
        label_text = (
            f"{prediction['predicted_class'].upper()} "
            f"({prediction['confidence'] * 100:.1f}%) - {status}"
        )
        return _render_heatmap_b64(img_rgb, cam, label_text, bool(prediction.get("flagged")))


class ResNet18Predictor(BasePredictor):
    """Adapter for the ResNet18 model saved at NeuroLensAI/models/neurolens_resnet18.pth."""

    def __init__(
        self,
        model_path: Path = RESNET_MODEL_PATH,
        device: Union[str, torch.device] = "cpu",
        threshold: float = DEFAULT_THRESHOLD,
    ):
        self.device = torch.device(device)
        self.model_path = Path(model_path)
        self.model, self.classes = load_resnet_model(self.model_path, device=self.device)
        self.threshold = float(threshold)
        self.name = f"resnet18:{self.model_path.name}"

    def predict(self, source: Union[bytes, str, Path, np.ndarray, Image.Image]) -> Dict:
        result = predict_resnet_image(
            model=self.model,
            image_source=source,
            class_names=self.classes,
            device=self.device,
        )
        notumor_prob = float(result["probabilities"].get("notumor", 0.0))
        tumor_score = float(1.0 - notumor_prob)
        result["tumor_score"] = round(tumor_score, 6)
        result["flagged"] = bool(tumor_score >= self.threshold)
        result["threshold"] = self.threshold
        result["predictor_name"] = self.name
        return result


def find_latest_cnn_v1_dir() -> Optional[Path]:
    if not LOCAL_MODELS_DIR.is_dir():
        return None
    candidates = [
        d for d in LOCAL_MODELS_DIR.iterdir()
        if d.is_dir() and (d / "weights.pt").is_file()
    ]
    if not candidates:
        return None
    return sorted(candidates, key=lambda p: p.stat().st_mtime, reverse=True)[0]


def get_predictor(
    predictor_type: Optional[str] = None,
    device: Union[str, torch.device] = "cpu",
) -> BasePredictor:
    """Resolve and load the active pluggable predictor."""
    chosen = (predictor_type or os.getenv("PREDICTOR_TYPE") or "auto").strip().lower()

    if chosen in ("auto", "cnn_v1", "cnn-v1"):
        cnn_dir = find_latest_cnn_v1_dir()
        if cnn_dir is not None:
            return CNNBuildV1Predictor(cnn_dir, device=device)
        if chosen != "auto":
            raise FileNotFoundError(
                f"No trained cnn-v1 checkpoint found in {LOCAL_MODELS_DIR}."
            )

    if chosen in ("auto", "resnet18"):
        if RESNET_MODEL_PATH.is_file():
            return ResNet18Predictor(RESNET_MODEL_PATH, device=device)
        if chosen != "auto":
            raise FileNotFoundError(f"ResNet18 checkpoint not found at {RESNET_MODEL_PATH}.")

    raise FileNotFoundError(
        "No trained model checkpoint found. Expected either "
        f"{LOCAL_MODELS_DIR}/<version>/weights.pt or {RESNET_MODEL_PATH}."
    )
