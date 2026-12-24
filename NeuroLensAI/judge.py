import os
from typing import Dict, List, Optional, Tuple

import requests
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score

from eval_model import load_eval_model, predict_with_eval_model
from golden_dataset import load_golden_dataset
from predictor import BasePredictor

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434/api/generate")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:1b")


def _compute_verdict(tumor_recall: float, accuracy: float) -> str:
    if tumor_recall >= 0.90 and accuracy >= 0.80:
        return "PASS"
    if tumor_recall >= 0.80 and accuracy >= 0.70:
        return "WARN"
    return "FAIL"


def _template_judge_report(
    predictor_name: str,
    verdict: str,
    metrics: Dict,
    missed_examples: List[Dict],
    false_alert_examples: List[Dict],
) -> str:
    ev = metrics.get("evaluator_model", {})
    lines = [
        f"AI Judge Report — Verdict: {verdict}",
        f"Evaluated Predictor: {predictor_name}",
        f"Independent Evaluator Model: {ev.get('model_name', 'N/A')}",
        f"Golden Dataset Size: {metrics['total_samples']} images",
        "",
        "Primary Predictor — Binary Flagging (Tumor vs No Tumor):",
        f"- Caught (TP): {metrics['caught']}",
        f"- Missed (FN): {metrics['missed']}",
        f"- False Alerts (FP): {metrics['false_alerts']}",
        f"- Correctly Unflagged (TN): {metrics['correctly_unflagged']}",
        f"- Tumor Recall: {metrics['tumor_recall'] * 100:.2f}%",
        f"- Tumor Precision: {metrics['tumor_precision'] * 100:.2f}%",
        f"- Accuracy: {metrics['accuracy'] * 100:.2f}% | Macro F1: {metrics['macro_f1']:.4f}",
        "",
    ]
    if ev:
        lines.extend(
            [
                f"Independent Evaluator ({ev['model_name']}) on Same Golden Set:",
                f"- Accuracy: {ev['accuracy'] * 100:.2f}% | Macro F1: {ev['macro_f1']:.4f}",
                f"- Tumor Recall: {ev['tumor_recall'] * 100:.2f}% | Tumor Precision: {ev['tumor_precision'] * 100:.2f}%",
                f"- Flag Agreement (Primary vs Evaluator): {metrics['flag_agreement_rate'] * 100:.2f}%",
                f"- Disagreements: {metrics['disagreement_count']} image(s)",
                "",
            ]
        )
    if missed_examples:
        lines.append(
            f"Priority Risk: {metrics['missed']} missed tumor(s) detected on golden set "
            f"(first example: {missed_examples[0]['filename']}, actual={missed_examples[0]['actual_label']}, "
            f"tumor_score={missed_examples[0]['tumor_score']})."
        )
    else:
        lines.append("Priority Risk: Zero missed tumors on the evaluated golden set.")

    if false_alert_examples:
        lines.append(
            f"False Alerts: {metrics['false_alerts']} normal scan(s) flagged for review."
        )
    lines.append(
        "\nRecommendation: Admin review required before any clinical or production use. "
        "This automated judge report is for QA/research monitoring."
    )
    return "\n".join(lines)


def _ollama_judge_report(predictor_name: str, verdict: str, metrics: Dict) -> str:
    ev = metrics.get("evaluator_model", {})
    prompt = (
        "You are an AI quality judge auditing a brain MRI tumor flagging model.\n"
        f"Primary Predictor: {predictor_name}\n"
        f"Independent Evaluator Model: {ev.get('model_name', 'N/A')}\n"
        f"Verdict: {verdict}\n"
        f"Samples: {metrics['total_samples']}\n"
        f"Primary Accuracy: {metrics['accuracy'] * 100:.2f}%, Macro F1: {metrics['macro_f1']:.4f}, "
        f"Tumor Recall: {metrics['tumor_recall'] * 100:.2f}%, Tumor Precision: {metrics['tumor_precision'] * 100:.2f}%\n"
        f"Caught (TP): {metrics['caught']}, Missed (FN): {metrics['missed']}, "
        f"False Alerts (FP): {metrics['false_alerts']}, Correctly Unflagged (TN): {metrics['correctly_unflagged']}\n"
        f"Evaluator Accuracy: {ev.get('accuracy', 0) * 100:.2f}%, Evaluator Tumor Recall: {ev.get('tumor_recall', 0) * 100:.2f}%\n"
        f"Primary vs Evaluator Flag Agreement: {metrics.get('flag_agreement_rate', 0) * 100:.2f}% "
        f"({metrics.get('disagreement_count', 0)} disagreements)\n\n"
        "Write a concise 4-5 sentence admin QA report evaluating strengths, risks, and next actions."
    )
    resp = requests.post(
        OLLAMA_URL,
        json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False},
        timeout=30,
    )
    resp.raise_for_status()
    text = (resp.json().get("response") or "").strip()
    if not text:
        raise ValueError("Ollama returned an empty judge report.")
    return text


def evaluate_predictor_on_golden(
    predictor: BasePredictor,
    limit_per_class: Optional[int] = None,
    use_ollama: bool = False,
) -> Dict:
    """Run Judge AI against the plugged-in predictor using the golden dataset."""
    rows = load_golden_dataset(limit_per_class=limit_per_class, auto_build=True)
    if not rows:
        raise ValueError("Golden dataset is empty.")

    eval_bundle = load_eval_model(auto_train=True)

    y_true_cls: List[str] = []
    y_pred_cls: List[str] = []
    y_true_flag: List[int] = []
    y_pred_flag: List[int] = []
    ev_pred_cls: List[str] = []
    ev_pred_flag: List[int] = []
    missed_examples: List[Dict] = []
    false_alert_examples: List[Dict] = []
    disagreement_examples: List[Dict] = []
    agreed = 0

    for row in rows:
        pred = predictor.predict(row["path"])
        ev_pred = predict_with_eval_model(eval_bundle, row["path"])
        actual_label = row["label"]
        actual_flag = int(row["expected_flagged"])
        pred_flag = 1 if pred["flagged"] else 0
        ev_flag = 1 if ev_pred["flagged"] else 0

        y_true_cls.append(actual_label)
        y_pred_cls.append(pred["predicted_class"])
        y_true_flag.append(actual_flag)
        y_pred_flag.append(pred_flag)
        ev_pred_cls.append(ev_pred["predicted_class"])
        ev_pred_flag.append(ev_flag)

        if pred_flag == ev_flag:
            agreed += 1
        else:
            disagreement_examples.append(
                {
                    "filename": row["filename"],
                    "actual_label": actual_label,
                    "primary_class": pred["predicted_class"],
                    "primary_flagged": bool(pred_flag),
                    "evaluator_class": ev_pred["predicted_class"],
                    "evaluator_flagged": bool(ev_flag),
                }
            )

        if actual_flag == 1 and pred_flag == 0:
            missed_examples.append(
                {
                    "filename": row["filename"],
                    "actual_label": actual_label,
                    "predicted_class": pred["predicted_class"],
                    "tumor_score": pred["tumor_score"],
                }
            )
        elif actual_flag == 0 and pred_flag == 1:
            false_alert_examples.append(
                {
                    "filename": row["filename"],
                    "actual_label": actual_label,
                    "predicted_class": pred["predicted_class"],
                    "tumor_score": pred["tumor_score"],
                }
            )

    tn, fp, fn, tp = map(int, confusion_matrix(y_true_flag, y_pred_flag, labels=[0, 1]).ravel())
    accuracy = float(accuracy_score(y_true_cls, y_pred_cls))
    macro_f1 = float(f1_score(y_true_cls, y_pred_cls, average="macro", zero_division=0))
    tumor_recall = float(tp / max(1, tp + fn))
    tumor_precision = float(tp / max(1, tp + fp))

    ev_tn, ev_fp, ev_fn, ev_tp = map(int, confusion_matrix(y_true_flag, ev_pred_flag, labels=[0, 1]).ravel())
    ev_accuracy = float(accuracy_score(y_true_cls, ev_pred_cls))
    ev_macro_f1 = float(f1_score(y_true_cls, ev_pred_cls, average="macro", zero_division=0))
    ev_recall = float(ev_tp / max(1, ev_tp + ev_fn))
    ev_precision = float(ev_tp / max(1, ev_tp + ev_fp))
    flag_agreement_rate = float(agreed / max(1, len(rows)))

    report_dict = classification_report(
        y_true_cls,
        y_pred_cls,
        labels=predictor.classes,
        output_dict=True,
        zero_division=0,
    )
    verdict = _compute_verdict(tumor_recall, accuracy)

    metrics = {
        "total_samples": len(rows),
        "caught": tp,
        "false_alerts": fp,
        "missed": fn,
        "correctly_unflagged": tn,
        "accuracy": round(accuracy, 6),
        "macro_f1": round(macro_f1, 6),
        "tumor_recall": round(tumor_recall, 6),
        "tumor_precision": round(tumor_precision, 6),
        "flag_agreement_rate": round(flag_agreement_rate, 6),
        "disagreement_count": len(disagreement_examples),
        "evaluator_model": {
            "model_name": eval_bundle["model_name"],
            "accuracy": round(ev_accuracy, 6),
            "macro_f1": round(ev_macro_f1, 6),
            "tumor_recall": round(ev_recall, 6),
            "tumor_precision": round(ev_precision, 6),
            "caught": ev_tp,
            "missed": ev_fn,
            "false_alerts": ev_fp,
            "correctly_unflagged": ev_tn,
        },
        "classification_report": report_dict,
        "missed_examples": missed_examples[:10],
        "false_alert_examples": false_alert_examples[:10],
        "disagreement_examples": disagreement_examples[:10],
    }

    report_text: str
    report_source: str
    if use_ollama:
        try:
            report_text = _ollama_judge_report(predictor.name, verdict, metrics)
            report_source = "ollama"
        except Exception:
            report_text = _template_judge_report(
                predictor.name, verdict, metrics, missed_examples, false_alert_examples
            )
            report_source = "template"
    else:
        report_text = _template_judge_report(
            predictor.name, verdict, metrics, missed_examples, false_alert_examples
        )
        report_source = "template"

    return {
        "predictor_name": predictor.name,
        "golden_size": len(rows),
        "verdict": verdict,
        "accuracy": metrics["accuracy"],
        "tumor_recall": metrics["tumor_recall"],
        "tumor_precision": metrics["tumor_precision"],
        "false_alerts": fp,
        "missed": fn,
        "metrics": metrics,
        "report_text": report_text,
        "report_source": report_source,
    }
