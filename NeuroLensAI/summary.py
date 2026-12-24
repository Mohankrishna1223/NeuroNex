import os
from pathlib import Path
from typing import Dict, Tuple

import requests

# Load root .env if present (never overrides already-set environment variables)
_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
if _ENV_PATH.is_file():
    for _line in _ENV_PATH.read_text(encoding="utf-8").splitlines():
        _line = _line.strip()
        if _line and not _line.startswith("#") and "=" in _line:
            _k, _v = _line.split("=", 1)
            os.environ.setdefault(_k.strip(), _v.strip().strip('"').strip("'"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434/api/generate")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:1b")


def _generate_with_gemini(prompt: str, timeout: int = 15) -> str:
    """Call Google Gemini REST API using GEMINI_API_KEY (no extra SDK required)."""
    api_key = os.getenv("GEMINI_API_KEY", GEMINI_API_KEY).strip()
    model = os.getenv("GEMINI_MODEL", GEMINI_MODEL).strip() or "gemini-2.0-flash"
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    resp = requests.post(
        url,
        json={"contents": [{"parts": [{"text": prompt}]}]},
        timeout=timeout,
    )
    resp.raise_for_status()
    candidates = resp.json().get("candidates") or []
    parts = (candidates[0].get("content") or {}).get("parts") or [] if candidates else []
    text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        raise RuntimeError(f"Gemini ({model}) returned an empty response.")
    return text


def _generate_with_ollama(prompt: str, timeout: int = 15) -> str:
    """Fallback to local/containerized Ollama when Gemini times out or fails."""
    resp = requests.post(
        OLLAMA_URL,
        json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False},
        timeout=timeout,
    )
    resp.raise_for_status()
    text = (resp.json().get("response") or "").strip()
    if not text:
        raise RuntimeError(f"Could not find a valid response from Ollama (model: {OLLAMA_MODEL}).")
    return text


def _generate_text_gemini_then_ollama(prompt: str) -> Tuple[str, str]:
    """Try Gemini API first; on timeout/error fall back to Ollama; otherwise raise RuntimeError."""
    gemini_err = None
    try:
        return _generate_with_gemini(prompt, timeout=15), "gemini"
    except Exception as exc:
        gemini_err = exc

    try:
        return _generate_with_ollama(prompt, timeout=15), "ollama"
    except Exception as ollama_exc:
        raise RuntimeError(
            f"Gemini failed ({gemini_err}) and could not find or connect to Ollama at "
            f"{OLLAMA_URL} (model: {OLLAMA_MODEL}). Details: {ollama_exc}"
        ) from ollama_exc

CLASS_DESCRIPTIONS = {
    "glioma": "Glioma arises from glial cells in the brain or spinal cord. Radiologist review and clinical correlation are essential.",
    "meningioma": "Meningioma originates in the meninges surrounding the brain and spinal cord. Follow-up should be guided by a qualified clinician.",
    "notumor": "No tumor pattern was detected in this MRI slice. This does not replace a full multi-slice radiological examination.",
    "pituitary": "Pituitary tumors develop in the pituitary gland near the base of the brain. Evaluation may include hormonal and neurological assessments.",
}

CLASS_EXPLANATIONS: Dict[str, Dict] = {
    "glioma": {
        "title": "Glioma (Tumor Pattern Detected)",
        "overview": (
            "Glioma is a tumor that starts in the glial cells, which support and protect nerve cells "
            "in the brain and spinal cord. Depending on grade, it may grow slowly or aggressively and "
            "can press on nearby brain tissue."
        ),
        "possible_causes": [
            "Most gliomas occur without a single known cause (spontaneous DNA changes in glial cells).",
            "Previous high-dose ionizing radiation to the head or neck.",
            "Rare inherited genetic syndromes (e.g., Li-Fraumeni syndrome, Neurofibromatosis type 1/2).",
            "Age and family history may slightly increase risk in specific subgroups.",
        ],
        "next_steps": [
            "Consult a neurologist or radiologist for full multi-slice MRI evaluation.",
            "Additional imaging (such as contrast-enhanced MRI) or specialist review may be recommended.",
        ],
    },
    "meningioma": {
        "title": "Meningioma (Tumor Pattern Detected)",
        "overview": (
            "Meningioma grows from the meninges — the protective membranes surrounding the brain and "
            "spinal cord. Many meningiomas are benign and slow-growing, though size and location matter."
        ),
        "possible_causes": [
            "Exact cause is often unknown; linked to genetic changes in meningeal cells (such as NF2 gene alterations).",
            "Prior radiation exposure to the head.",
            "Hormonal influences (meningiomas are more common in women).",
            "Rare inherited conditions such as Neurofibromatosis type 2.",
        ],
        "next_steps": [
            "Share this scan with a qualified radiologist or neurosurgeon for confirmation.",
            "Management often depends on size, symptoms, and growth monitored over time.",
        ],
    },
    "pituitary": {
        "title": "Pituitary Tumor Pattern Detected",
        "overview": (
            "A pituitary tumor develops in the pituitary gland at the base of the brain, which regulates "
            "key hormones in the body. Most pituitary adenomas are benign and treatable."
        ),
        "possible_causes": [
            "Most develop sporadically due to unexplained DNA mutations inside pituitary gland cells.",
            "Rare inherited genetic syndromes (such as Multiple Endocrine Neoplasia type 1 — MEN1).",
            "Abnormal hormone signaling can affect growth patterns of pituitary tissue.",
        ],
        "next_steps": [
            "Consult an endocrinologist or neurologist for clinical correlation.",
            "Hormone blood panels and dedicated pituitary MRI views are commonly used for confirmation.",
        ],
    },
    "notumor": {
        "title": "No Tumor Pattern Detected",
        "overview": (
            "The AI model did not detect a strong glioma, meningioma, or pituitary tumor pattern in "
            "this single MRI slice."
        ),
        "possible_causes": [
            "Normal brain anatomy without visible mass lesions on this slice.",
            "Note: Some subtle or small abnormalities may not appear on a single 2D slice or may require clinical contrast imaging.",
        ],
        "next_steps": [
            "Always confirm results with a qualified radiologist, especially if symptoms are present.",
        ],
    },
}


def get_condition_explanation(predicted_class: str) -> Dict:
    return CLASS_EXPLANATIONS.get(
        predicted_class,
        {
            "title": predicted_class.upper(),
            "overview": "This result requires review by a qualified medical professional.",
            "possible_causes": ["Exact cause cannot be determined by an AI image classifier alone."],
            "next_steps": ["Consult a radiologist or physician for further evaluation."],
        },
    )


DISCLAIMER = "Note: Educational AI prototype (NeuroLensAI) output — not a medical diagnosis. Always consult a qualified radiologist or physician."


def generate_summary(
    predicted_class: str,
    confidence: float,
    probabilities: Dict[str, float],
    use_ollama: bool = True,
) -> Tuple[str, str]:
    probs_line = ", ".join(
        f"{name}={val * 100:.1f}%"
        for name, val in sorted(probabilities.items(), key=lambda i: i[1], reverse=True)
    )
    prompt = (
        "Write a concise 3-4 sentence educational summary for a brain MRI classification result.\n"
        f"Predicted class: {predicted_class}\nConfidence: {confidence * 100:.1f}%\nProbabilities: {probs_line}\n"
        "Include a reminder that this is not a medical diagnosis."
    )
    return _generate_text_gemini_then_ollama(prompt)

    # --- Python template fallback (commented out: Gemini/Ollama required) ---
    # ranked = sorted(probabilities.items(), key=lambda item: item[1], reverse=True)
    # probs_line = ", ".join(f"{name}: {val * 100:.1f}%" for name, val in ranked)
    # desc = CLASS_DESCRIPTIONS.get(predicted_class, "Classification requires review by a medical professional.")
    # return (
    #     f"Predicted class: {predicted_class.upper()} ({confidence * 100:.1f}% confidence).\n\n"
    #     f"{desc}\n\nClass probabilities: {probs_line}.\n\n{DISCLAIMER}",
    #     "template",
    # )


def generate_unified_patient_report(results: list, use_ollama: bool = True) -> Dict:
    """Combine all uploaded slices/pages into ONE unified patient report using the majority finding."""
    total = len(results)
    flagged_count = sum(1 for r in results if r.get("flagged"))
    not_flagged_count = total - flagged_count

    class_counts: Dict[str, int] = {}
    tumor_counts: Dict[str, int] = {}
    for r in results:
        cls = r.get("predicted_class", "notumor")
        class_counts[cls] = class_counts.get(cls, 0) + 1
        if cls != "notumor":
            tumor_counts[cls] = tumor_counts.get(cls, 0) + 1

    # Prioritize majority tumor type when any tumor slice is present; otherwise use overall majority
    if tumor_counts:
        majority_class = max(tumor_counts.items(), key=lambda item: item[1])[0]
        patient_status = "FLAGGED"
    else:
        majority_class = max(class_counts.items(), key=lambda item: item[1])[0]
        patient_status = "FLAGGED" if flagged_count > 0 else "NOT FLAGGED"

    majority_count = class_counts.get(majority_class, 0)
    explanation = get_condition_explanation(majority_class)
    counts_line = ", ".join(f"{k}: {v}" for k, v in sorted(class_counts.items()))

    prompt = (
        "All uploaded brain MRI scans/pages belong to ONE SINGLE PATIENT.\n"
        "Write ONE unified, concise (4-6 sentences) mono explanation — do NOT repeat per-image reports.\n"
        f"Patient Status: {patient_status}\n"
        f"Total Scans/Pages: {total} ({flagged_count} flagged, {not_flagged_count} not flagged)\n"
        f"Primary / Majority Finding: {majority_class} ({majority_count}/{total} scans)\n"
        f"Class breakdown: {counts_line}\n"
        "Explain what the majority finding is, the most common possible causes/risk factors, "
        "and remind the user that this is not a medical diagnosis."
    )
    summary_text, summary_source = _generate_text_gemini_then_ollama(prompt)

    # --- Python template fallback (commented out: Gemini/Ollama required) ---
    # if not summary_text:
    #     causes_text = " ".join(explanation.get("possible_causes", []))
    #     summary_text = (
    #         f"Unified Patient Case Report — Status: {patient_status}.\n"
    #         f"Across {total} scan(s)/page(s) for this patient ({flagged_count} flagged, "
    #         f"{not_flagged_count} not flagged; {counts_line}), the majority finding is "
    #         f"{majority_class.upper()} ({majority_count}/{total}).\n\n"
    #         f"{explanation.get('overview', '')}\n\n"
    #         f"Common possible causes / risk factors: {causes_text}\n\n"
    #         f"{DISCLAIMER}"
    #     )
    #     summary_source = "template"

    return {
        "patient_status": patient_status,
        "majority_class": majority_class,
        "majority_count": majority_count,
        "total_scans": total,
        "flagged_count": flagged_count,
        "not_flagged_count": not_flagged_count,
        "class_counts": class_counts,
        "explanation": explanation,
        "summary": summary_text,
        "summary_source": summary_source,
    }
