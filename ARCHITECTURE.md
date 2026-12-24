# NeuroLensAI — Architecture

Clean, modular architecture for brain MRI classification, visual Grad-CAM explanations, unified single-patient reporting (images + PDFs), and independent AI Judge auditing.

## High-Level Flow

```mermaid
flowchart LR
    subgraph Data["1. Data & Training"]
        RAW["Mars-Shot-X-Dataset-/Training/ (5,712 JPGs)"]
        NB["NeuroLens_Local.ipynb"]
        SPLIT["split_data/ (80% training / 20% testing)"]
        CNN["local_models/cnn-v1/ (weights.pt + metadata.json)"]
        SB["Supabase Storage (optional, /{user_id}/...)"]
        RAW --> NB --> SPLIT --> CNN
        NB -.-> SB
    end

    subgraph App["2. Application & Prediction API"]
        REACT["NeuroNex React UI (application_Layer/NeuroNex/)"]
        UI["Streamlit Test UI (frontend.py)"]
        API["FastAPI Backend (backend.py)"]
        PDF["PyMuPDF Page Renderer"]
        PRED["Pluggable Predictor (predictor.py + Grad-CAM)"]
        SUM["Unified Patient Report (summary.py / Ollama)"]
        DB["SQLite (neurolens.db)"]
        SBD["Supabase Storage (supabase_storage.py)"]
        REACT --> API
        UI --> API
        API --> PDF --> PRED --> SUM --> DB
        API -.-> SBD
    end

    subgraph Judge["3. Independent AI Judge & Admin Reports"]
        GOLD["golden_dataset.csv (1,105 flagged / not_flagged)"]
        EVAL["Independent Model (eval_model.py)"]
        JDG["Judge AI (judge.py)"]
        SPLIT --> GOLD
        GOLD --> JDG
        PRED --> JDG
        EVAL --> JDG
        JDG --> DB
    end
```

## Directory Layout

```text
Hackathons/
├── Mars-Shot-X-Dataset-/Training/   # Original challenge dataset (read-only)
├── split_data/
│   ├── training/                    # 4,416 deduplicated images (80%, by class)
│   └── testing/                     # 1,105 deduplicated images (20%, by class)
├── local_models/cnn-v1/<version>/   # Trained PyTorch CNN weights + metadata.json
├── NeuroLens_Local.ipynb            # Verify, dedupe, split, train, evaluate, optional Supabase
├── MRI_local_split.csv              # Deterministic train/test manifest
├── requirements.txt                 # Python dependencies
├── .env / .env.example              # Supabase, Ollama, backend, admin key config
├── application_Layer/
│   └── NeuroNex/                    # React + Vite + Tailwind v4 patient dashboard (connected live to FastAPI)
│       └── src/App.jsx              # Dashboard, My Scans (Original + Grad-CAM), My Reports (Full Multi-Slice PDF)
└── NeuroLensAI/
    ├── backend.py                   # FastAPI routes + PDF expansion + image/heatmap serving
    ├── frontend.py                  # Streamlit UI (Analyze, History, AI Judge & Admin)
    ├── predictor.py                 # Pluggable AI adapter + Grad-CAM heatmap overlay
    ├── model.py                     # Shared ResNet18 architecture & OpenCV preprocessing
    ├── summary.py                   # Condition explanations + unified mono patient report (Ollama/template)
    ├── golden_dataset.py            # Builds/loads golden_dataset.csv from split_data/testing/
    ├── golden_dataset.csv           # 1,105 labeled records (flagged vs not_flagged)
    ├── eval_model.py                # Independent Scikit-learn evaluator (judge_eval_model.joblib)
    ├── judge.py                     # Compares Primary AI vs Independent Evaluator on golden set
    ├── database.py                  # SQLite persistence (predictions + judge_reports)
    ├── supabase_storage.py          # Per-user individual document storage in Supabase bucket
    ├── neurolens.db                 # Local SQLite database
    └── models/
        └── judge_eval_model.joblib  # Saved independent evaluator model
```

## Module Responsibilities

| File | Layer | Responsibility |
| --- | --- | --- |
| `application_Layer/NeuroNex/src/App.jsx` | Patient UI | React dashboard with live metrics, individual **My Scans** (Original + Grad-CAM), **My Reports**, and full multi-slice PDF export |
| `frontend.py` | Test UI | Multi-file/PDF upload, Grad-CAM heatmap display, unified patient report, history, and admin judge dashboard |
| `backend.py` | API | HTTP endpoints, PDF-to-image expansion (`pymupdf`), image/heatmap streaming, optional `X-Admin-Key` check |
| `supabase_storage.py` | Cloud Storage | Uploads/lists individual per-user document folders (`report.json`, `report.txt`, `original`, `heatmap.png`) in Supabase |
| `predictor.py` | ML Inference | `BasePredictor` interface (`cnn-v1` active by default, swappable to `resnet18`) + Grad-CAM heatmap overlay |
| `model.py` | Shared Core | `ResNet18` architecture, OpenCV CLAHE preprocessing, and shared paths |
| `summary.py` | Reporting | Educational problem/causes knowledge base + unified single-patient mono report (Ollama with template fallback) |
| `golden_dataset.py` | QA Data | Generates and loads `golden_dataset.csv` (`expected_flagged`: `1`/`0`) |
| `eval_model.py` | Independent QA Model | Separate `sklearn` `StandardScaler + LogisticRegression` model trained on `split_data/training/` |
| `judge.py` | Auditing | Runs Primary AI and Independent Evaluator on `golden_dataset.csv`, calculates agreement/disagreements & `PASS`/`WARN`/`FAIL` verdict |
| `database.py` | Storage | SQLite CRUD for `predictions` and `judge_reports` tables |

## API Surface

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Service status, active predictor, device, classes |
| `GET` | `/model-info` | Active model metadata, threshold, saved metrics |
| `POST` | `/predict?use_ollama=true` | Single image/PDF page prediction + Grad-CAM + explanation |
| `POST` | `/predict/batch?use_ollama=true` | Multi-image / multi-page PDF treated as **one patient** with majority finding & unified mono report |
| `GET` | `/history?limit=50` | Recent SQLite prediction records |
| `GET` | `/history/{id}` | Single prediction record |
| `GET` | `/history/{id}/image` | Original MRI image bytes for side-by-side comparison |
| `GET` | `/history/{id}/heatmap` | Grad-CAM flagged-spot PNG overlay for a saved scan |
| `DELETE` | `/history/{id}` | Delete a prediction record |
| `POST` | `/users/{user_id}/documents/sync` | Upload individual per-scan document folders for a user to Supabase |
| `GET` | `/users/{user_id}/documents` | List stored document folders for a user in Supabase |
| `GET` | `/admin/golden-dataset` | Golden dataset counts (`flagged` vs `not_flagged`) |
| `POST` | `/admin/judge/run` | Run dual-model Judge AI on golden dataset & save report |
| `GET` | `/admin/reports` | List saved Admin Judge reports |
| `GET` | `/admin/reports/{id}` | Fetch one Admin Judge report |

## Run Locally (`.venv`)

```powershell
# Terminal 1 — FastAPI backend
cd NeuroLensAI
..\.venv\Scripts\python.exe -m uvicorn backend:app --reload

# Terminal 2 — Streamlit test UI (optional)
cd NeuroLensAI
..\.venv\Scripts\streamlit.exe run frontend.py

# Terminal 3 — NeuroNex React patient dashboard
cd application_Layer\NeuroNex
npm run dev
```
