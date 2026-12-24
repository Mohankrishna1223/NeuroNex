# NeuroNex — Brain MRI Review, AI Auditing & Multi-Role Healthcare Platform

NeuroNex is an end-to-end brain MRI classification, visual Grad-CAM explanation, unified multi-slice PDF reporting, independent AI Judge auditing, and multi-role clinical dashboard platform powered by **PyTorch**, **FastAPI**, **Ollama**, **React + Vite**, and **Supabase (PostgreSQL + Storage)**.

---

## Architecture Overview

```mermaid
flowchart LR
    subgraph Data["1. Data & Model Training"]
        RAW["Mars-Shot-X-Dataset-/Training/ (5,712 JPGs)"]
        NB["NeuroLens_Local.ipynb"]
        SPLIT["split_data/ (4,416 train / 1,105 test)"]
        CNN["local_models/cnn-v1/ (weights.pt + metadata.json)"]
        RAW --> NB --> SPLIT --> CNN
    end

    subgraph Backend["2. FastAPI Backend & AI Pipeline (NeuroLensAI/)"]
        API["FastAPI Server (backend.py :8000)"]
        PDF["PyMuPDF Renderer (PDF → slice JPEGs)"]
        PRED["Pluggable Predictor (predictor.py + Grad-CAM)"]
        SUM["Unified Mono Report (summary.py / Ollama)"]
        GOLD["golden_dataset.csv (1,105 labeled slices)"]
        EVAL["Independent Evaluator (eval_model.py)"]
        JDG["Judge AI (judge.py)"]
        API --> PDF --> PRED --> SUM
        SPLIT --> GOLD
        GOLD --> JDG
        PRED --> JDG
        EVAL --> JDG
    end

    subgraph Supabase["3. Supabase Cloud Data Layer"]
        PG["PostgreSQL (users, doctors, patients, patient_uploads, predictions, judge_reports, event_logs, appointments, doctor_availability)"]
        ST["Storage Bucket: users document storage (/{user_id}/documents/CASE_xxxxx/full_marked_report.pdf)"]
        API --> PG
        API --> ST
        JDG --> PG
    end

    subgraph UI["4. Multi-Role Web Portals"]
        PORTAL["hackathonmarshot (:5174) — Login, Admin, Labs & Radiologist Dashboards"]
        PATIENT["NeuroNex Patient Dashboard (:5173)"]
        STREAMLIT["Streamlit Admin/Test Uploader (frontend.py)"]
        PORTAL --> API
        PATIENT --> API
        STREAMLIT --> API
    end
```

---

## Tech Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Dataset | `Mars-Shot-X-Dataset-/Training/` (5,712 JPGs) | Brain MRI classification across 4 classes (`glioma`, `meningioma`, `notumor`, `pituitary`) |
| Model Training | PyTorch (`build-v1` 4-block CNN) + `NeuroLens_Local.ipynb` | Deterministic deduplicated 80/20 split, training, checkpointing, metadata export |
| Image Processing | OpenCV (CLAHE), Pillow, PyMuPDF (`pymupdf`) | Preprocessing, Grad-CAM overlays, PDF page rendering, compact multi-slice PDF generation |
| Independent QA Model | Scikit-learn (`StandardScaler + LogisticRegression`) | Separate evaluator model (`judge_eval_model.joblib`) for cross-model auditing |
| Clinical Summary | Ollama (local LLM) with deterministic template fallback | Unified single-patient mono explanation, possible causes, and next steps |
| Backend API | Python 3.13 + FastAPI + Uvicorn | REST API for auth, inference, PDF rendering, Judge AI, appointments, availability, and logs |
| Database | Supabase PostgreSQL (`supabase_db.py`) | Live relational tables, SHA-256 password hashes, foreign keys, and `event_logs` auditing |
| File Storage | Supabase Storage (`supabase_storage.py`) | Private bucket `users document storage` with per-user `CASE_xxxxx/full_marked_report.pdf` |
| Admin / Labs / Radiologist UI | React + TypeScript + Vite + Tailwind CSS (`application_Layer/hackathonmarshot`) | Role-protected portals with live Supabase data, notifications, chasing spinner & skeleton loading |
| Patient UI | React + Vite + Tailwind CSS v4 (`application_Layer/NeuroNex`) | Patient dashboard showing status, AI summary, MRI history, PDF viewer, profile & appointments |
| Quick Test UI | Streamlit (`NeuroLensAI/frontend.py`) | Optional admin/developer multi-image & PDF upload and Judge AI testing tool |

---

## Directory Structure

```text
Hackathons/
├── Mars-Shot-X-Dataset-/Training/       # Original MRI dataset (read-only)
├── split_data/
│   ├── training/                        # 4,416 deduplicated images (80%, by class)
│   └── testing/                         # 1,105 deduplicated images (20%, by class)
├── local_models/cnn-v1/<version>/       # Trained PyTorch CNN weights + metadata.json
├── NeuroLens_Local.ipynb                # Verification, dedupe, split, train & evaluate notebook
├── MRI_local_split.csv                  # Deterministic train/test split manifest
├── database/
│   └── schema.sql                       # Pure PostgreSQL DDL for Supabase SQL Editor
├── NeuroLensAI/
│   ├── backend.py                       # FastAPI server (:8000)
│   ├── supabase_db.py                   # Supabase PostgreSQL data & auth layer
│   ├── supabase_storage.py              # Compact multi-slice PDF builder & Supabase Storage uploader
│   ├── predictor.py                     # Pluggable BasePredictor + Grad-CAM heatmap overlays
│   ├── model.py                         # Shared ResNet18 architecture & OpenCV preprocessing
│   ├── summary.py                       # Condition explanations + unified Ollama/template report
│   ├── golden_dataset.py / .csv         # 1,105 held-out test records (flagged vs not_flagged)
│   ├── eval_model.py                    # Independent Scikit-learn evaluator model
│   ├── judge.py                         # Dual-model Judge AI auditor
│   ├── frontend.py                      # Optional Streamlit test/admin uploader
│   └── models/judge_eval_model.joblib   # Saved independent evaluator model
├── application_Layer/
│   ├── NeuroNex/                        # Patient Dashboard (Vite, port 5173)
│   │   └── src/App.jsx
│   └── hackathonmarshot/                # Multi-Role Portal (Vite, port 5174)
│       └── src/
│           ├── App.tsx                  # Routes + RequireAuth role guards
│           ├── context/AuthContext.tsx  # Supabase login session + cross-port logout handling
│           ├── lib/
│           │   ├── notifications.ts     # Live Supabase event_logs notification bell service
│           │   └── radiologistData.ts   # Shared live hook + groupUploadsByUser() helper
│           ├── components/ui/loading.tsx# ChasingSpinner & Skeleton shimmer components
│           └── pages/
│               ├── LoginPage.tsx
│               ├── AdminDashboard.tsx, AiAccuracy.tsx, AiPredictionLogs.tsx,
│               │   ReportsOverview.tsx, SystemActivityLogs.tsx, AdminUserManagement.tsx, AdminProfile.tsx
│               ├── LabsDashboard.tsx, UploadMriScans.tsx, ScanHistory.tsx,
│               │   SubmittedScans.tsx, LabsProfile.tsx
│               └── RadiologistDashboard.tsx, AssignedScans.tsx, ScanReview.tsx,
│                   Reports.tsx (Availability Calendar), Patients.tsx, Profile.tsx
├── requirements.txt
├── .env.example
└── Readme.md
```

---

## How We Built This Project

1. **Dataset Verification & Model Training (`NeuroLens_Local.ipynb`)**
   - Verified 5,712 MRI JPGs, deduplicated identical files, and built a clean 80/20 split (`4,416` training / `1,105` held-out testing images).
   - Trained a 4-block PyTorch CNN (`cnn-v1`) and saved `weights.pt` + `metadata.json`.
   - Added line-by-line comments to all notebook cells for full traceability.
2. **Pluggable Inference & Visual Grad-CAM (`predictor.py`, `model.py`)**
   - Built `BasePredictor` so models can be swapped (`cnn-v1` default, `resnet18` fallback).
   - Added Grad-CAM overlays generating heatmaps with colored `FLAGGED` / `NOT FLAGGED` banners.
3. **Unified Multi-Slice Reporting & PDF Storage (`summary.py`, `supabase_storage.py`)**
   - Multi-image and multi-page PDF uploads are analyzed in memory and combined into **one** DB prediction record + **one** `patient_uploads` case per upload.
   - Generates a compact `full_marked_report.pdf` (Page 1: AI Review Document; Pages 2+: every MRI/Grad-CAM slice) and uploads it to Supabase Storage under `users document storage/{user_id}/documents/CASE_xxxxx/full_marked_report.pdf`.
   - Uses Ollama for clinical summaries with a `15s` timeout and template fallback.
4. **Independent AI Judge Auditing (`golden_dataset.py`, `eval_model.py`, `judge.py`)**
   - Built `golden_dataset.csv` from all 1,105 held-out test images (`820` flagged / `285` not flagged).
   - Trained a completely separate Scikit-learn `StandardScaler + LogisticRegression` evaluator (`sklearn-logreg-eval-v1`).
   - Judge AI evaluates both models on the golden set and logs TP/FP/FN/TN, accuracy, precision, recall, macro F1, cross-model agreement, and `PASS`/`WARN`/`FAIL` verdict to Supabase `judge_reports`.
5. **Migration to Supabase PostgreSQL (`database/schema.sql`, `supabase_db.py`)**
   - Replaced SQLite in the active API with Supabase PostgreSQL tables: `users`, `doctors`, `patients`, `patient_uploads`, `predictions`, `judge_reports`, `event_logs`, `appointments`, and `doctor_availability`.
   - Implemented SHA-256 `password_hash` authentication (`user_code` or email) and operational audit logging to `event_logs`.
6. **Multi-Role Dashboards (`application_Layer/`)**
   - **Admin Dashboard (`/admin/*`)**: Live KPIs, Judge AI Runner with test-data selector, AI Accuracy & Confusion Matrix, Prediction Logs, Reports Overview with inline PDF viewer, System Activity Logs, separate **User Management** tab (email & password updates with admin password re-verification), and **Admin Profile**.
   - **Labs Dashboard (`/labs/*`)**: Live upload cases, real multi-file/PDF upload (`POST /predict/batch`) with patient **search by User ID or email**, Scan History with real CSV export, Submitted Scans, inline PDF viewers, and Labs Profile.
   - **Radiologist Dashboard (`/radiologist/*`)**: Shows **one latest PDF per patient** with a **History (`N`)** stacked modal displaying all older PDFs and lab dates; **MRI Case Review** renders the **AI Review Document** and **every slice page** from the stored PDF with a **Full Review Image** lightbox; **Availability Calendar** lets doctors mark available dates in Supabase.
   - **Patient Dashboard (`:5173`)**: Displays unified AI summary, consistent `FLAGGED`/`NOT FLAGGED` status from `patient_uploads`, MRI history, inline PDF report viewer, editable profile, and Appointments calendar highlighting **Doctor Available** dates.
7. **Live UX, Security & Branding**
   - Added `RequireAuth` route/role guards so browser **Back** after logout redirects to `/login`.
   - Added a live **notification service** (`useLiveNotifications`) polling `event_logs` for Admin and Labs bell icons with persistent read state.
   - Added reusable **circular chasing spinner** (`ChasingSpinner`) and **skeleton shimmer** (`Skeleton`) loading components.
   - Unified branding across all dashboards under **NeuroNex** and replaced hardcoded header/sidebar names with live `useAuth().user` values.

---

## Database Schema (`database/schema.sql`)

| Table | Purpose |
| --- | --- |
| `users` | Auth accounts (`user_code`, `email`, `role`: `admin \| labs \| doctor \| patient`, SHA-256 `password_hash`, `is_active`) |
| `doctors` | Reviewing clinician profiles linked to `users` |
| `patients` | Patient demographics & clinical fields linked to `users` and referring `doctors` |
| `patient_uploads` | One row per MRI/PDF case with `total_scans`, `flagged_count`, `majority_class`, `patient_status`, `unified_summary`, `bucket_id`, `storage_path` |
| `predictions` | Prediction record with averaged probabilities and summary linked to `patient_uploads` |
| `judge_reports` | Saved dual-model AI Judge evaluations on `golden_dataset.csv` |
| `event_logs` | Operational & security audit trail powering Activity Logs and live notifications |
| `appointments` | Scheduled consultations linked to `patients` and `doctors` |
| `doctor_availability` | Dates marked available by doctors on the Availability Calendar (shown on Patient Dashboard) |

---

## Key API Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Service status, database (`supabase`), active predictor, device |
| `GET` | `/model-info` | Active model metadata, threshold, classes, metrics |
| `POST` | `/auth/login` | Authenticate by `user_code` or `email` + password |
| `PUT` | `/admin/users/{user_code}/credentials` | Update user email/password with admin password re-verification |
| `POST` | `/predict`, `/predict/batch` | Analyze images/PDFs, save unified case, upload marked multi-slice PDF to Supabase |
| `GET` | `/history`, `/history/{id}`, `/history/{id}/image`, `/history/{id}/heatmap` | Prediction records, original MRI, Grad-CAM overlay |
| `GET` | `/admin/patient-uploads` | List stored MRI cases |
| `GET` | `/admin/patient-uploads/{id}/pdf` | Stream `full_marked_report.pdf` from Supabase Storage |
| `GET` | `/admin/patient-uploads/{id}/pages` | Render all pages (AI Review Document + all slice pages) as base64 JPEGs |
| `GET` | `/admin/golden-dataset` | Held-out golden dataset summary |
| `POST` | `/admin/judge/run` | Run dual-model Judge AI and save report to `judge_reports` |
| `GET` | `/admin/reports`, `/admin/reports/{id}` | Saved Judge AI reports |
| `GET` | `/admin/logs` | System audit logs (also powers live notifications) |
| `GET`, `PUT` | `/patients`, `/patients/{patient_code}` | Patient profiles |
| `GET`, `POST`, `PUT` | `/appointments`, `/appointments/{id}` | Linked patient appointments |
| `GET`, `PUT` | `/doctor-availability` | Read or toggle doctor-marked available dates |
| `GET` | `/users`, `/doctors` | Registered users and reviewing doctors |

---

## Running Locally

> Copy `.env.example` to `.env` and fill in your Supabase credentials (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, etc.). Run `database/schema.sql` once in **Supabase SQL Editor**.

```powershell
# Terminal 1 — FastAPI Backend (http://127.0.0.1:8000)
cd NeuroLensAI
..\.venv\Scripts\python.exe -m uvicorn backend:app --reload

# Terminal 2 — Patient Dashboard (http://localhost:5173)
cd application_Layer\NeuroNex
npm run dev

# Terminal 3 — Multi-Role Portal: Login, Admin, Labs & Radiologist (http://localhost:5174)
cd application_Layer\hackathonmarshot
npm run dev -- --port 5174

# Optional Terminal 4 — Streamlit Test/Admin Uploader
cd NeuroLensAI
..\.venv\Scripts\streamlit.exe run frontend.py
```

---

## Demo Accounts (Configured in Supabase `users`)

| User Code | Email | Role | Dashboard Route |
| --- | --- | --- | --- |
| `admin001` | `admin@neuronex.local` | `admin` | `/admin/dashboard` |
| `labs001` | `labs@brainmri.demo` | `labs` | `/labs/dashboard` |
| `doc001` | `dr.meena@neuronex.local` | `doctor` (`radiologist`) | `/radiologist/dashboard` |
| `user001` | `maddilamohankrishna32@gmail.com` | `patient` | `/patient/dashboard` → `:5173/?patient=user001` |

*(Passwords are stored as SHA-256 hashes in Supabase `users.password_hash` and are not committed to this repository.)*
