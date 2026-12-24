import { formatClinicalDate } from "@/lib/utils";
import type { MriReportRecord } from "@/types/report";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildPrintableReportHtml(report: MriReportRecord): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(report.reportId)} — MRI Radiology Report (DEMO)</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #172033; margin: 32px; line-height: 1.5; font-size: 13px; }
  .banner { background: #FEF3C7; border: 1px solid #F59E0B; color: #92400E; padding: 8px 12px; font-weight: 700; font-size: 11px; letter-spacing: 0.05em; text-transform: uppercase; margin-bottom: 20px; border-radius: 6px; text-align: center; }
  header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #101D35; padding-bottom: 12px; margin-bottom: 20px; }
  h1 { margin: 0; font-size: 20px; color: #101D35; }
  .sub { font-size: 12px; color: #5B6B82; margin-top: 2px; }
  .meta { text-align: right; font-size: 12px; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 24px; background: #F8FAFC; border: 1px solid #E5E9F2; border-radius: 8px; padding: 14px; margin-bottom: 18px; }
  .label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748B; letter-spacing: 0.04em; }
  .val { font-size: 13px; font-weight: 600; color: #172033; }
  section { margin-bottom: 16px; }
  h2 { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #101D35; letter-spacing: 0.04em; border-bottom: 1px solid #E5E9F2; padding-bottom: 4px; margin: 0 0 6px 0; }
  p { margin: 0; white-space: pre-wrap; }
  footer { margin-top: 28px; border-top: 1px solid #CBD5E1; padding-top: 12px; display: flex; justify-content: space-between; font-size: 12px; color: #475569; }
  .print-btn { display: inline-block; margin-bottom: 16px; background: #2563EB; color: #fff; border: 0; padding: 8px 14px; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer; }
  @media print { .print-btn { display: none; } body { margin: 16px; } }
</style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  <div class="banner">DEMO / SAMPLE REPORT — NOT A REAL CLINICAL DOCUMENT OR MEDICAL DIAGNOSIS</div>
  <header>
    <div>
      <h1>Brain MRI Radiology Report</h1>
      <div class="sub">Brain MRI Review Assistant · Diagnostic Radiology (Demo)</div>
    </div>
    <div class="meta">
      <div><strong>Report ID:</strong> ${escapeHtml(report.reportId)}</div>
      <div><strong>Status:</strong> ${escapeHtml(report.status)}</div>
      <div><strong>Report Date:</strong> ${escapeHtml(formatClinicalDate(report.reportDate))}</div>
    </div>
  </header>

  <div class="grid">
    <div><div class="label">Patient ID</div><div class="val">${escapeHtml(report.patientId)}</div></div>
    <div><div class="label">Patient Name</div><div class="val">${escapeHtml(report.patientName)} (${report.age}y · ${escapeHtml(report.gender)})</div></div>
    <div><div class="label">Scan ID</div><div class="val">${escapeHtml(report.scanId)}</div></div>
    <div><div class="label">Scan Date</div><div class="val">${escapeHtml(formatClinicalDate(report.scanDate))}</div></div>
    <div><div class="label">Examination</div><div class="val">${escapeHtml(report.modality)} · ${escapeHtml(report.scanType)} (${escapeHtml(report.fieldStrength)})</div></div>
    <div><div class="label">Referring Physician</div><div class="val">${escapeHtml(report.referringPhysician)}</div></div>
  </div>

  <section><h2>Clinical Indication</h2><p>${escapeHtml(report.clinicalIndication || "—")}</p></section>
  <section><h2>MRI Technique</h2><p>${escapeHtml(report.technique || "—")}</p></section>
  <section><h2>Findings</h2><p>${escapeHtml(report.findings || "—")}</p></section>
  <section><h2>Impression</h2><p>${escapeHtml(report.impression || "—")}</p></section>
  <section><h2>Recommendations</h2><p>${escapeHtml(report.recommendations || "—")}</p></section>
  ${report.radiologistNotes ? `<section><h2>Radiologist Notes</h2><p>${escapeHtml(report.radiologistNotes)}</p></section>` : ""}

  <footer>
    <div><strong>Radiologist:</strong> ${escapeHtml(report.radiologistName)} (${escapeHtml(report.radiologistId)})</div>
    <div>${report.finalizedAt ? `Finalized: ${escapeHtml(report.finalizedAt)}` : "Not yet finalized (Demo)"}</div>
  </footer>
</body>
</html>`;
}

/**
 * Generates a clean print-friendly HTML report document for client-side Download PDF
 * (opens print dialog via browser Save as PDF without requiring external PDF packages).
 */
export function openPrintableReportDocument(report: MriReportRecord): boolean {
  const html = buildPrintableReportHtml(report);
  const popup = window.open("", "_blank", "width=880,height=920");
  if (!popup) {
    // Fallback: trigger browser file download of print-ready HTML document
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.reportId}-DEMO-report.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return false;
  }

  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  popup.focus();
  return true;
}
