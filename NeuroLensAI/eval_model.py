from pathlib import Path
from typing import Dict, List, Tuple, Union

import joblib
import numpy as np
from PIL import Image
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

BASE_DIR = Path(__file__).resolve().parent
WORKSPACE_DIR = BASE_DIR.parent
DEFAULT_TRAINING_DIR = WORKSPACE_DIR / "split_data" / "training"
EVAL_MODEL_PATH = BASE_DIR / "models" / "judge_eval_model.joblib"
CLASSES = ["glioma", "meningioma", "notumor", "pituitary"]
MODEL_NAME = "sklearn-logreg-eval-v1"
DEFAULT_THRESHOLD = 0.50
FEATURE_SIZE = (32, 32)


def extract_features(source: Union[str, Path, Image.Image]) -> np.ndarray:
    """Extract compact grayscale pixel + intensity histogram features."""
    if isinstance(source, Image.Image):
        gray = source.convert("L")
    else:
        with Image.open(source) as im:
            gray = im.convert("L")

    resized = np.asarray(gray.resize(FEATURE_SIZE, Image.BILINEAR), dtype=np.float32) / 255.0
    hist, _ = np.histogram(resized, bins=32, range=(0.0, 1.0), density=True)
    hist = hist.astype(np.float32)
    return np.concatenate([resized.flatten(), hist])


def train_eval_model(
    training_dir: Path = DEFAULT_TRAINING_DIR,
    save_path: Path = EVAL_MODEL_PATH,
    max_per_class: int = 0,
) -> Dict:
    """Train an independent Scikit-learn LogisticRegression evaluator on split_data/training."""
    training_dir = Path(training_dir)
    if not training_dir.is_dir():
        raise FileNotFoundError(f"Training folder not found: {training_dir}")

    X_list: List[np.ndarray] = []
    y_list: List[int] = []
    for label_idx, label in enumerate(CLASSES):
        class_dir = training_dir / label
        if not class_dir.is_dir():
            raise FileNotFoundError(f"Missing class folder: {class_dir}")
        files = sorted(
            p for p in class_dir.iterdir()
            if p.is_file() and p.suffix.lower() in (".jpg", ".jpeg", ".png")
        )
        if max_per_class > 0:
            files = files[:max_per_class]
        for path in files:
            X_list.append(extract_features(path))
            y_list.append(label_idx)

    X = np.vstack(X_list)
    y = np.asarray(y_list, dtype=np.int64)

    pipeline = Pipeline(
        [
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(max_iter=500, C=0.5, random_state=42)),
        ]
    )
    pipeline.fit(X, y)

    save_path = Path(save_path)
    save_path.parent.mkdir(parents=True, exist_ok=True)
    bundle = {
        "pipeline": pipeline,
        "classes": CLASSES,
        "model_name": MODEL_NAME,
        "threshold": DEFAULT_THRESHOLD,
        "train_samples": len(y),
    }
    joblib.dump(bundle, save_path)
    return {
        "model_name": MODEL_NAME,
        "save_path": str(save_path),
        "train_samples": len(y),
        "feature_dim": int(X.shape[1]),
    }


def load_eval_model(
    model_path: Path = EVAL_MODEL_PATH,
    auto_train: bool = True,
) -> Dict:
    path = Path(model_path)
    if not path.is_file():
        if auto_train:
            train_eval_model(save_path=path)
        else:
            raise FileNotFoundError(f"Evaluator model not found: {path}")
    return joblib.load(path)


def predict_with_eval_model(
    bundle: Dict,
    source: Union[str, Path, Image.Image],
) -> Dict:
    classes: List[str] = list(bundle["classes"])
    normal_idx = classes.index("notumor")
    threshold = float(bundle.get("threshold", DEFAULT_THRESHOLD))

    feats = extract_features(source).reshape(1, -1)
    probs = bundle["pipeline"].predict_proba(feats)[0]
    top_idx = int(np.argmax(probs))
    tumor_score = float(1.0 - probs[normal_idx])

    return {
        "predicted_class": classes[top_idx],
        "confidence": round(float(probs[top_idx]), 6),
        "tumor_score": round(tumor_score, 6),
        "flagged": bool(tumor_score >= threshold),
        "model_name": bundle.get("model_name", MODEL_NAME),
    }


if __name__ == "__main__":
    info = train_eval_model()
    print("Trained independent evaluator model:", info)
