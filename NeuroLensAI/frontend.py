import base64
import os

import pandas as pd
import requests
import streamlit as st

BACKEND_URL = os.getenv("BACKEND_URL", "http://127.0.0.1:8000").rstrip("/")

st.set_page_config(page_title="NeuroLensAI", page_icon="🧠", layout="wide")
st.title("NeuroLensAI — MRI Predictor & Judge AI")
st.caption("Educational AI prototype: pluggable predictor, golden dataset audit, and admin judge reports")


def api_request(method: str, path: str, admin_key: str = "", timeout: int = 120, **kwargs):
    headers = dict(kwargs.pop("headers", {}) or {})
    if admin_key.strip():
        headers["X-Admin-Key"] = admin_key.strip()
    try:
        response = requests.request(
            method,
            f"{BACKEND_URL}{path}",
            headers=headers,
            timeout=timeout,
            **kwargs,
        )
        return response, None
    except requests.RequestException as exc:
        return None, str(exc)


with st.sidebar:
    st.header("System Status")
    health_resp, health_err = api_request("GET", "/health", timeout=10)
    if health_err:
        st.error("Backend unreachable")
        st.code("cd NeuroLensAI\nuvicorn backend:app --reload", language="powershell")
    elif health_resp.ok:
        health = health_resp.json()
        st.success("FastAPI backend connected")
        st.write(f"**Predictor:** `{health.get('predictor_name') or 'None'}`")
        st.write(f"**Model loaded:** `{'Yes' if health.get('model_loaded') else 'No'}`")
        st.write(f"**Device:** `{health.get('device')}`")
        st.write(f"**Classes:** `{', '.join(health.get('classes', []))}`")
    else:
        st.error(f"Backend error ({health_resp.status_code})")

    st.divider()
    mapped_user_id = st.text_input("Mapped Patient / User ID", value="user001")
    st.caption("Uploader Role: `admin` (all uploaded files grouped as one patient case)")
    use_ollama = st.checkbox(
        "Use Ollama local LLM (fallback to template)",
        value=True,
    )
    admin_key = st.text_input("Admin API Key (optional)", type="password")
    st.caption(f"Backend URL: `{BACKEND_URL}`")

tab_predict, tab_history, tab_judge = st.tabs(
    ["Analyze MRI", "Prediction History", "AI Judge & Admin Reports"]
)

with tab_predict:
    uploaded_files = st.file_uploader(
        "Upload one or more brain MRI images or PDFs",
        type=["jpg", "jpeg", "png", "pdf"],
        accept_multiple_files=True,
    )
    if uploaded_files:
        preview_cols = st.columns(min(len(uploaded_files), 4))
        for idx, uf in enumerate(uploaded_files):
            with preview_cols[idx % len(preview_cols)]:
                if uf.name.lower().endswith(".pdf"):
                    st.info(f"PDF: {uf.name}")
                else:
                    st.image(uf, caption=uf.name, use_container_width=True)

        use_single_endpoint = (
            len(uploaded_files) == 1
            and not uploaded_files[0].name.lower().endswith(".pdf")
        )

        if st.button(
            f"Analyze {len(uploaded_files)} File(s)",
            type="primary",
            use_container_width=True,
        ):
            with st.spinner(
                f"Running pluggable AI predictor on {len(uploaded_files)} file(s)..."
            ):
                if use_single_endpoint:
                    uf = uploaded_files[0]
                    files = {
                        "file": (
                            uf.name,
                            uf.getvalue(),
                            uf.type or "image/jpeg",
                        )
                    }
                    resp, err = api_request(
                        "POST",
                        "/predict",
                        files=files,
                        params={
                            "use_ollama": str(use_ollama).lower(),
                            "user_id": mapped_user_id.strip() or "user001",
                            "uploaded_by": "admin",
                        },
                    )
                else:
                    files = [
                        (
                            "files",
                            (uf.name, uf.getvalue(), uf.type or "application/octet-stream"),
                        )
                        for uf in uploaded_files
                    ]
                    resp, err = api_request(
                        "POST",
                        "/predict/batch",
                        files=files,
                        params={
                            "use_ollama": str(use_ollama).lower(),
                            "user_id": mapped_user_id.strip() or "user001",
                            "uploaded_by": "admin",
                        },
                        timeout=300,
                    )

            if err:
                st.error(f"Request failed: {err}")
            elif not resp.ok:
                try:
                    detail = resp.json().get("detail", resp.text)
                except Exception:
                    detail = resp.text
                st.error(f"Prediction failed ({resp.status_code}): {detail}")
            elif use_single_endpoint:
                result = resp.json()
                c1, c2, c3 = st.columns(3)
                c1.metric("Predicted Class", result["predicted_class"].upper())
                c2.metric("Confidence", f"{result['confidence'] * 100:.2f}%")
                c3.metric("Tumor Score", f"{result.get('tumor_score', 0) * 100:.2f}%")

                if result.get("flagged"):
                    st.warning(
                        f"FLAGGED (tumor score ≥ {result.get('threshold', 0.5):.2f}) — requires radiologist review"
                    )
                else:
                    st.success(
                        f"NOT FLAGGED (tumor score < {result.get('threshold', 0.5):.2f})"
                    )

                # Side-by-side visual comparison: Original MRI vs AI Grad-CAM Heatmap Overlay
                img_col1, img_col2 = st.columns(2)
                with img_col1:
                    st.image(
                        uploaded_files[0].getvalue(),
                        caption="Original MRI",
                        use_container_width=True,
                    )
                with img_col2:
                    if result.get("heatmap_image_b64"):
                        st.image(
                            base64.b64decode(result["heatmap_image_b64"]),
                            caption="AI Attention Heatmap (Grad-CAM Overlay)",
                            use_container_width=True,
                        )

                exp = result.get("explanation")
                if exp:
                    st.subheader(exp.get("title", "Condition Explanation"))
                    st.write(exp.get("overview", ""))
                    e_col1, e_col2 = st.columns(2)
                    with e_col1:
                        st.markdown("**Possible Causes / Risk Factors:**")
                        for cause in exp.get("possible_causes", []):
                            st.markdown(f"- {cause}")
                    with e_col2:
                        st.markdown("**Recommended Next Steps:**")
                        for step in exp.get("next_steps", []):
                            st.markdown(f"- {step}")

                probs_df = pd.DataFrame(
                    [
                        {"Class": k, "Probability (%)": round(v * 100, 2)}
                        for k, v in result["probabilities"].items()
                    ]
                ).set_index("Class")
                st.bar_chart(probs_df)

                with st.expander(f"AI Text Summary ({result['summary_source']})"):
                    st.info(result["summary"])
                st.caption(
                    f"Predictor: `{result.get('predictor_name')}` | Saved as SQLite record #{result['id']}"
                )
            else:
                batch = resp.json()
                pr = batch.get("patient_report") or {}
                b1, b2, b3, b4 = st.columns(4)
                b1.metric("Total Scans / Pages", batch["total"])
                b2.metric("Majority Finding", (pr.get("majority_class") or "-").upper())
                b3.metric("Flagged Slices", batch["flagged_count"])
                b4.metric("Not Flagged Slices", batch["not_flagged_count"])

                if pr.get("patient_status") == "FLAGGED":
                    st.warning(
                        f"PATIENT STATUS: FLAGGED — Majority finding: "
                        f"{pr.get('majority_class', '').upper()} "
                        f"({pr.get('majority_count', 0)}/{batch['total']} scan(s))"
                    )
                else:
                    st.success(
                        f"PATIENT STATUS: NOT FLAGGED — Majority finding: "
                        f"{pr.get('majority_class', '').upper()} "
                        f"({pr.get('majority_count', 0)}/{batch['total']} scan(s))"
                    )

                # Visual gallery of annotated heatmap images for this single patient
                st.subheader("Annotated MRI Heatmap Gallery")
                gal_cols = st.columns(min(len(batch["results"]), 3))
                for idx, r in enumerate(batch["results"]):
                    with gal_cols[idx % len(gal_cols)]:
                        if r.get("heatmap_image_b64"):
                            st.image(
                                base64.b64decode(r["heatmap_image_b64"]),
                                caption=f"{r['filename']}",
                                use_container_width=True,
                            )

                # ONE unified (mono) explanation for the entire patient case
                exp = pr.get("explanation")
                if exp:
                    st.subheader(f"Unified Patient Explanation — {exp.get('title', '')}")
                    st.write(exp.get("overview", ""))
                    e_col1, e_col2 = st.columns(2)
                    with e_col1:
                        st.markdown("**Possible Causes / Risk Factors (Majority Finding):**")
                        for cause in exp.get("possible_causes", []):
                            st.markdown(f"- {cause}")
                    with e_col2:
                        st.markdown("**Recommended Next Steps:**")
                        for step in exp.get("next_steps", []):
                            st.markdown(f"- {step}")

                with st.expander(
                    f"AI Mono Summary ({pr.get('summary_source', batch['batch_summary_source'])})",
                    expanded=True,
                ):
                    st.info(pr.get("summary", batch["batch_summary"]))

                st.subheader("Per-Scan / Page Breakdown")
                st.dataframe(
                    pd.DataFrame(
                        [
                            {
                                "ID": r["id"],
                                "Scan / Page": r["filename"],
                                "Predicted Class": r["predicted_class"].upper(),
                                "Confidence (%)": round(r["confidence"] * 100, 2),
                                "Tumor Score (%)": round(r.get("tumor_score", 0) * 100, 2),
                                "Status": "FLAGGED" if r.get("flagged") else "NOT FLAGGED",
                            }
                            for r in batch["results"]
                        ]
                    ),
                    use_container_width=True,
                )

with tab_history:
    st.subheader("Saved Predictions (SQLite)")
    hist_resp, hist_err = api_request("GET", "/history", params={"limit": 50}, timeout=15)
    if hist_err:
        st.error(f"Could not load history: {hist_err}")
    elif hist_resp.ok:
        records = hist_resp.json()
        if not records:
            st.info("No predictions saved yet.")
        else:
            st.dataframe(
                pd.DataFrame(
                    [
                        {
                            "ID": r["id"],
                            "Filename": r["filename"],
                            "Predicted Class": r["predicted_class"],
                            "Confidence (%)": round(r["confidence"] * 100, 2),
                            "Summary Source": r["summary_source"],
                            "Created At (UTC)": r["created_at"],
                        }
                        for r in records
                    ]
                ),
                use_container_width=True,
            )
            delete_id = st.selectbox("Select record ID to delete", [r["id"] for r in records])
            if st.button("Delete Selected Record"):
                del_resp, del_err = api_request("DELETE", f"/history/{delete_id}", timeout=15)
                if del_err:
                    st.error(f"Delete failed: {del_err}")
                elif del_resp.ok:
                    st.success(f"Deleted record #{delete_id}")
                    st.rerun()
                else:
                    st.error(f"Delete failed ({del_resp.status_code})")
    else:
        st.error(f"Failed to load history ({hist_resp.status_code})")

with tab_judge:
    st.subheader("Golden Dataset (Flagged vs Not Flagged)")
    golden_resp, golden_err = api_request(
        "GET", "/admin/golden-dataset", admin_key=admin_key, timeout=30
    )
    if golden_err:
        st.error(f"Could not load golden dataset: {golden_err}")
    elif golden_resp.ok:
        g = golden_resp.json()
        gc1, gc2, gc3 = st.columns(3)
        gc1.metric("Total Golden Images", g.get("total", 0))
        gc2.metric("Expected Flagged", g.get("flagged_count", 0))
        gc3.metric("Expected Not Flagged", g.get("not_flagged_count", 0))
        st.caption(f"Class counts: `{g.get('class_counts', {})}`")
    else:
        st.error(f"Golden dataset error ({golden_resp.status_code}): {golden_resp.text}")

    st.divider()
    st.subheader("Run Judge AI Audit")
    limit_per_class = st.selectbox(
        "Images per class for audit (0 = full golden dataset)",
        options=[25, 50, 100, 0],
        index=0,
    )
    if st.button("Run Judge AI & Send Admin Report", type="primary"):
        with st.spinner("Evaluating plugged-in AI against golden dataset..."):
            run_resp, run_err = api_request(
                "POST",
                "/admin/judge/run",
                admin_key=admin_key,
                params={
                    "limit_per_class": limit_per_class,
                    "use_ollama": str(use_ollama).lower(),
                },
                timeout=300,
            )
        if run_err:
            st.error(f"Judge run failed: {run_err}")
        elif not run_resp.ok:
            st.error(f"Judge run failed ({run_resp.status_code}): {run_resp.text}")
        else:
            rep = run_resp.json()
            st.success(f"Report #{rep['id']} saved — Verdict: **{rep['verdict']}**")

    st.divider()
    st.subheader("Admin Judge Reports")
    rep_resp, rep_err = api_request(
        "GET", "/admin/reports", admin_key=admin_key, params={"limit": 20}, timeout=15
    )
    if rep_err:
        st.error(f"Could not load reports: {rep_err}")
    elif rep_resp.ok:
        reports = rep_resp.json()
        if not reports:
            st.info("No judge reports yet. Click 'Run Judge AI & Send Admin Report' above.")
        else:
            st.dataframe(
                pd.DataFrame(
                    [
                        {
                            "ID": r["id"],
                            "Predictor": r["predictor_name"],
                            "Golden Size": r["golden_size"],
                            "Verdict": r["verdict"],
                            "Accuracy (%)": round(r["accuracy"] * 100, 2),
                            "Tumor Recall (%)": round(r["tumor_recall"] * 100, 2),
                            "Tumor Precision (%)": round(r["tumor_precision"] * 100, 2),
                            "Missed (FN)": r["missed"],
                            "False Alerts (FP)": r["false_alerts"],
                            "Source": r["report_source"],
                            "Created At (UTC)": r["created_at"],
                        }
                        for r in reports
                    ]
                ),
                use_container_width=True,
            )

            latest = reports[0]
            st.subheader(f"Latest Report (#{latest['id']} — {latest['verdict']})")
            m = latest.get("metrics", {})
            mc1, mc2, mc3, mc4 = st.columns(4)
            mc1.metric("Caught (TP)", m.get("caught", 0))
            mc2.metric("Missed (FN)", m.get("missed", 0))
            mc3.metric("False Alerts (FP)", m.get("false_alerts", 0))
            mc4.metric("Correctly Unflagged (TN)", m.get("correctly_unflagged", 0))

            ev = m.get("evaluator_model")
            if ev:
                st.write(f"**Independent Evaluator Model:** `{ev.get('model_name')}`")
                ec1, ec2, ec3, ec4 = st.columns(4)
                ec1.metric("Evaluator Accuracy", f"{ev.get('accuracy', 0) * 100:.2f}%")
                ec2.metric("Evaluator Recall", f"{ev.get('tumor_recall', 0) * 100:.2f}%")
                ec3.metric(
                    "Flag Agreement",
                    f"{m.get('flag_agreement_rate', 0) * 100:.2f}%",
                )
                ec4.metric("Disagreements", m.get("disagreement_count", 0))

            st.text(latest["report_text"])

            if m.get("disagreement_examples"):
                st.write("**Primary vs Evaluator Disagreements:**")
                st.dataframe(pd.DataFrame(m["disagreement_examples"]), use_container_width=True)
            if m.get("missed_examples"):
                st.write("**Missed Tumor Examples:**")
                st.dataframe(pd.DataFrame(m["missed_examples"]), use_container_width=True)
            if m.get("false_alert_examples"):
                st.write("**False Alert Examples:**")
                st.dataframe(pd.DataFrame(m["false_alert_examples"]), use_container_width=True)
    else:
        st.error(f"Failed to load reports ({rep_resp.status_code}): {rep_resp.text}")
