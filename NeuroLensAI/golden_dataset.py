import csv
from collections import Counter
from pathlib import Path
from typing import Dict, List, Optional

BASE_DIR = Path(__file__).resolve().parent
WORKSPACE_DIR = BASE_DIR.parent
DEFAULT_TESTING_DIR = WORKSPACE_DIR / "split_data" / "testing"
DEFAULT_GOLDEN_PATH = BASE_DIR / "golden_dataset.csv"
CLASSES = ["glioma", "meningioma", "notumor", "pituitary"]
FIELDNAMES = [
    "id",
    "filename",
    "path",
    "label",
    "expected_flagged",
    "expected_status",
    "split",
]


def build_golden_dataset(
    testing_dir: Path = DEFAULT_TESTING_DIR,
    output_path: Path = DEFAULT_GOLDEN_PATH,
    limit_per_class: Optional[int] = None,
) -> Dict:
    """Create a labeled golden dataset CSV for flagged vs not_flagged evaluation."""
    testing_dir = Path(testing_dir)
    if not testing_dir.is_dir():
        raise FileNotFoundError(f"Testing split folder not found: {testing_dir}")

    rows: List[Dict] = []
    idx = 1
    for label in CLASSES:
        class_dir = testing_dir / label
        if not class_dir.is_dir():
            raise FileNotFoundError(f"Missing class folder in testing split: {class_dir}")
        files = sorted(
            p for p in class_dir.iterdir()
            if p.is_file() and p.suffix.lower() in (".jpg", ".jpeg", ".png")
        )
        if limit_per_class is not None and limit_per_class > 0:
            files = files[:limit_per_class]

        expected_flagged = 0 if label == "notumor" else 1
        expected_status = "not_flagged" if expected_flagged == 0 else "flagged"
        for f in files:
            rows.append(
                {
                    "id": idx,
                    "filename": f.name,
                    "path": str(f.resolve()),
                    "label": label,
                    "expected_flagged": expected_flagged,
                    "expected_status": expected_status,
                    "split": "golden_test",
                }
            )
            idx += 1

    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerows(rows)

    return summarize_golden_rows(rows, output_path)


def load_golden_dataset(
    golden_path: Path = DEFAULT_GOLDEN_PATH,
    limit_per_class: Optional[int] = None,
    auto_build: bool = True,
) -> List[Dict]:
    """Load golden dataset rows from CSV, optionally building it if missing."""
    path = Path(golden_path)
    if not path.is_file():
        if auto_build:
            build_golden_dataset(output_path=path)
        else:
            raise FileNotFoundError(f"Golden dataset CSV not found: {path}")

    with path.open("r", newline="", encoding="utf-8") as handle:
        rows = list(csv.DictReader(handle))

    if limit_per_class is not None and limit_per_class > 0:
        counts: Counter = Counter()
        filtered: List[Dict] = []
        for row in rows:
            label = row["label"]
            if counts[label] < limit_per_class:
                filtered.append(row)
                counts[label] += 1
        rows = filtered

    for row in rows:
        row["id"] = int(row["id"])
        row["expected_flagged"] = int(row["expected_flagged"])
    return rows


def summarize_golden_rows(rows: List[Dict], path: Path = DEFAULT_GOLDEN_PATH) -> Dict:
    class_counts = dict(Counter(r["label"] for r in rows))
    status_counts = dict(Counter(r["expected_status"] for r in rows))
    return {
        "golden_path": str(path),
        "total": len(rows),
        "flagged_count": status_counts.get("flagged", 0),
        "not_flagged_count": status_counts.get("not_flagged", 0),
        "class_counts": class_counts,
    }


if __name__ == "__main__":
    summary = build_golden_dataset()
    print("Built golden dataset:", summary)
