import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Cpu,
  Download,
  FileBarChart2,
  RefreshCw,
  Search,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface AdminDashboardProps {
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
}

interface HealthInfo {
  status: string;
  database?: string;
  model_loaded: boolean;
  predictor_name?: string | null;
  device?: string;
}

interface PatientUpload {
  id: number;
  user_id: string;
  uploaded_by: string;
  total_scans: number;
  flagged_count: number;
  not_flagged_count: number;
  majority_class: string;
  patient_status: string;
  summary_source: string;
  storage_path?: string | null;
  created_at: string;
}

interface JudgeReport {
  id: number;
  predictor_name: string;
  golden_size: number;
  verdict: string;
  accuracy: number;
  tumor_recall: number;
  tumor_precision: number;
  false_alerts: number;
  missed: number;
  metrics?: {
    macro_f1?: number;
  };
  report_source: string;
  created_at: string;
}

interface ModelInfoMetrics {
  model_architecture?: string;
  metrics?: {
    val_accuracy?: number;
    macro_f1?: number;
    val_samples?: number;
    metrics?: {
      recall?: number;
      precision?: number;
      classification?: {
        accuracy?: number;
        "macro avg"?: {
          "f1-score"?: number;
          support?: number;
        };
      };
    };
  } | null;
}

interface EventLog {
  id: number;
  event_type: string;
  actor_code: string;
  user_id?: string | null;
  target_table?: string | null;
  status: string;
  message: string;
  created_at: string;
}

function formatDate(iso?: string) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboard({
  globalSearch,
  onGlobalSearchChange,
}: AdminDashboardProps) {
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [usersCount, setUsersCount] = useState(0);
  const [doctorsCount, setDoctorsCount] = useState(0);
  const [patientsCount, setPatientsCount] = useState(0);
  const [uploads, setUploads] = useState<PatientUpload[]>([]);
  const [judgeReports, setJudgeReports] = useState<JudgeReport[]>([]);
  const [modelInfo, setModelInfo] = useState<ModelInfoMetrics | null>(null);
  const [logs, setLogs] = useState<EventLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(false);
  const [runningJudge, setRunningJudge] = useState(false);
  const [judgeLimit, setJudgeLimit] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [hRes, uRes, dRes, pRes, upRes, jRes, lRes, mRes] = await Promise.all([
        fetch(`${API_BASE}/health`),
        fetch(`${API_BASE}/users`),
        fetch(`${API_BASE}/doctors`),
        fetch(`${API_BASE}/patients`),
        fetch(`${API_BASE}/admin/patient-uploads?limit=50`),
        fetch(`${API_BASE}/admin/reports?limit=10`),
        fetch(`${API_BASE}/admin/logs?limit=25`),
        fetch(`${API_BASE}/model-info`),
      ]);
      if (hRes.ok) {
        setHealth(await hRes.json());
        setOnline(true);
      }
      if (uRes.ok) setUsersCount(((await uRes.json()) as unknown[]).length);
      if (dRes.ok) setDoctorsCount(((await dRes.json()) as unknown[]).length);
      if (pRes.ok) setPatientsCount(((await pRes.json()) as unknown[]).length);
      if (upRes.ok) setUploads((await upRes.json()) as PatientUpload[]);
      if (jRes.ok) setJudgeReports((await jRes.json()) as JudgeReport[]);
      if (lRes.ok) setLogs((await lRes.json()) as EventLog[]);
      if (mRes.ok) setModelInfo((await mRes.json()) as ModelInfoMetrics);
    } catch {
      setOnline(false);
      setErrorMsg(`Cannot reach FastAPI backend at ${API_BASE}.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleRunJudge = async () => {
    setRunningJudge(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `${API_BASE}/admin/judge/run?limit_per_class=${judgeLimit}&use_ollama=false`,
        { method: "POST" }
      );
      if (!res.ok) throw new Error(`Judge run failed (${res.status})`);
      await loadAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Judge run failed");
    } finally {
      setRunningJudge(false);
    }
  };

  const q = globalSearch.trim().toLowerCase();
  const flaggedCases = uploads.filter((u) => u.patient_status === "FLAGGED").length;
  const latestJudge = judgeReports[0] ?? null;

  // Prefer live Supabase Judge AI report; fall back to held-out model evaluation metadata
  const metaMetrics = modelInfo?.metrics?.metrics;
  const evalAccuracy = latestJudge
    ? latestJudge.accuracy
    : (modelInfo?.metrics?.val_accuracy ?? metaMetrics?.classification?.accuracy ?? null);
  const evalPrecision = latestJudge
    ? latestJudge.tumor_precision
    : (metaMetrics?.precision ?? null);
  const evalRecall = latestJudge
    ? latestJudge.tumor_recall
    : (metaMetrics?.recall ?? null);
  const evalF1 = latestJudge
    ? (latestJudge.metrics?.macro_f1 ?? null)
    : (modelInfo?.metrics?.macro_f1 ?? metaMetrics?.classification?.["macro avg"]?.["f1-score"] ?? null);
  const evalSamples = latestJudge
    ? latestJudge.golden_size
    : (modelInfo?.metrics?.val_samples ?? metaMetrics?.classification?.["macro avg"]?.support ?? 0);
  const isEvaluated = evalAccuracy !== null && evalSamples > 0;
  const evalSourceLabel = latestJudge
    ? `Judge Report #${latestJudge.id} · ${latestJudge.verdict}`
    : isEvaluated
      ? `Held-out test set · ${modelInfo?.model_architecture ?? "cnn-v1"}`
      : "Requires verified ground truth";

  const filteredUploads = uploads.filter(
    (u) =>
      !q ||
      `case_${String(u.id).padStart(5, "0")} ${u.user_id} ${u.majority_class} ${u.patient_status}`
        .toLowerCase()
        .includes(q)
  );

  const filteredLogs = logs.filter(
    (l) =>
      !q ||
      `${l.event_type} ${l.actor_code} ${l.user_id ?? ""} ${l.message}`
        .toLowerCase()
        .includes(q)
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Admin Dashboard
            </h2>
            <Badge
              variant="outline"
              className={
                online
                  ? "border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-[11px] font-medium text-rose-700"
              }
            >
              {loading ? "Syncing…" : online ? `Live · ${health?.database ?? "supabase"}` : "Offline"}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Real-time Supabase overview of patients, doctors, MRI cases, AI Judge audits, and event logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <select
            value={judgeLimit}
            onChange={(e) => setJudgeLimit(Number(e.target.value))}
            disabled={runningJudge}
            aria-label="Test images per class for Judge AI"
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-[#172033]"
          >
            <option value={0}>All 1,105 Test Images</option>
            <option value={100}>400 Test Images (100/class)</option>
            <option value={50}>200 Test Images (50/class)</option>
            <option value={25}>100 Test Images (25/class)</option>
          </select>
          <button
            type="button"
            onClick={handleRunJudge}
            disabled={runningJudge || !online}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {runningJudge ? "Judging Test Data…" : "Run Judge AI Audit"}
          </button>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="relative md:hidden">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
        <Input
          type="search"
          value={globalSearch}
          onChange={(e) => onGlobalSearchChange(e.target.value)}
          placeholder="Search cases, users, events..."
          aria-label="Search dashboard"
          className="h-9 bg-white pl-9 pr-8 text-xs"
        />
        {globalSearch && (
          <button
            type="button"
            onClick={() => onGlobalSearchChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#172033]"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Live KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5B6B82]">Registered Patients</span>
            <Users className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#172033]">{loading ? "…" : patientsCount}</p>
          <p className="mt-1 text-[11px] text-[#64748B]">Total users: {usersCount}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5B6B82]">Registered Doctors</span>
            <Stethoscope className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#172033]">{loading ? "…" : doctorsCount}</p>
          <p className="mt-1 text-[11px] text-[#64748B]">Linked in Supabase `doctors`</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5B6B82]">Uploaded MRI Cases</span>
            <FileBarChart2 className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#172033]">{loading ? "…" : uploads.length}</p>
          <p className="mt-1 text-[11px] text-[#64748B]">{flaggedCases} flagged case(s)</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5B6B82]">AI Judge Accuracy</span>
            <Cpu className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#172033]">
            {loading ? "…" : latestJudge ? `${(latestJudge.accuracy * 100).toFixed(1)}%` : "Not run"}
          </p>
          <p className="mt-1 truncate text-[11px] text-[#64748B]">
            {latestJudge
              ? `Verdict: ${latestJudge.verdict} · Recall ${(latestJudge.tumor_recall * 100).toFixed(1)}%`
              : health?.predictor_name || "No model loaded"}
          </p>
        </Card>
      </div>

      {/* Model Evaluation (Clinical Ground-Truth) */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#172033]">
              Model Evaluation (Clinical Ground-Truth)
            </h3>
            <p className="mt-0.5 text-[11px] text-[#64748B]">{evalSourceLabel}</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold ${
              isEvaluated
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {isEvaluated ? "Evaluated" : "Not Evaluated"}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            [
              "Validated Model Accuracy",
              evalAccuracy !== null ? `${(evalAccuracy * 100).toFixed(2)}%` : "Not Available",
              isEvaluated ? "Verified against golden set" : "Requires verified ground truth",
            ],
            [
              "Precision",
              evalPrecision !== null ? `${(evalPrecision * 100).toFixed(2)}%` : "Not Available",
              isEvaluated ? "Tumor flagging precision" : "Requires verified ground truth",
            ],
            [
              "Recall",
              evalRecall !== null ? `${(evalRecall * 100).toFixed(2)}%` : "Not Available",
              isEvaluated ? "Tumor flagging recall" : "Requires verified ground truth",
            ],
            [
              "F1 Score",
              evalF1 !== null ? evalF1.toFixed(4) : "Not Available",
              isEvaluated ? "Macro F1 across 4 classes" : "Requires verified ground truth",
            ],
            [
              "Validation Samples",
              String(evalSamples),
              isEvaluated ? "Held-out labeled MRI slices" : "Requires verified ground truth",
            ],
          ].map(([label, value, sub]) => (
            <div key={label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-medium text-[#5B6B82]">{label}</p>
              <p className="mt-1 text-lg font-bold text-[#172033]">{value}</p>
              <p className="mt-0.5 text-[10px] text-[#64748B]">{sub}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Stored Patient PDF Cases */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-sm font-bold text-[#172033]">Patient Upload Cases (Supabase PDFs)</h3>
            <p className="text-[11px] text-[#64748B]">Each row maps to one marked multi-slice PDF in Supabase Storage.</p>
          </div>
          <span className="text-xs font-semibold text-[#5B6B82]">{filteredUploads.length} case(s)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Case ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Uploaded By</th>
                <th className="px-4 py-3">Majority Finding</th>
                <th className="px-4 py-3">Slices</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-5 py-3">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUploads.length ? (
                filteredUploads.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-[#172033]">
                      CASE_{String(u.id).padStart(5, "0")}
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{u.user_id}</td>
                    <td className="px-4 py-3 text-[#475569]">{u.uploaded_by}</td>
                    <td className="px-4 py-3 font-medium uppercase text-[#172033]">{u.majority_class}</td>
                    <td className="px-4 py-3 text-[#475569]">
                      {u.flagged_count}/{u.total_scans} flagged
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                          u.patient_status === "FLAGGED"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {u.patient_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#64748B]">{formatDate(u.created_at)}</td>
                    <td className="px-5 py-3">
                      <a
                        href={`${API_BASE}/admin/patient-uploads/${u.id}/pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-50"
                      >
                        <Download className="h-3 w-3" /> Open PDF
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#64748B]">
                    {loading ? "Loading cases from Supabase…" : "No uploaded MRI cases found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* AI Judge Reports + Live Event Logs */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold text-[#172033]">AI Judge Audit Reports</h3>
            <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
          </div>
          <div className="divide-y divide-slate-100">
            {judgeReports.length ? (
              judgeReports.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#172033]">
                      Report #{r.id} · {r.predictor_name}
                    </p>
                    <p className="mt-0.5 text-[#64748B]">
                      {r.golden_size} golden imgs · Acc {(r.accuracy * 100).toFixed(1)}% · Recall {(r.tumor_recall * 100).toFixed(1)}% · Missed {r.missed}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      r.verdict === "PASS"
                        ? "bg-emerald-100 text-emerald-700"
                        : r.verdict === "WARN"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {r.verdict}
                  </span>
                </div>
              ))
            ) : (
              <p className="px-5 py-8 text-center text-xs text-[#64748B]">
                No Judge AI reports yet. Click &ldquo;Run Judge AI Audit&rdquo; above.
              </p>
            )}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold text-[#172033]">Live System Activity Logs</h3>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="max-h-[340px] divide-y divide-slate-100 overflow-y-auto">
            {filteredLogs.length ? (
              filteredLogs.map((l) => (
                <div key={l.id} className="px-5 py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#172033]">{l.event_type}</span>
                    <span className="text-[10.5px] text-[#64748B]">{formatDate(l.created_at)}</span>
                  </div>
                  <p className="mt-0.5 text-[#475569]">{l.message}</p>
                  <p className="mt-0.5 text-[10.5px] text-[#94A3B8]">
                    actor: {l.actor_code}{l.user_id ? ` · user: ${l.user_id}` : ""}
                  </p>
                </div>
              ))
            ) : (
              <p className="px-5 py-8 text-center text-xs text-[#64748B]">
                {loading ? "Loading event_logs…" : "No event logs recorded yet."}
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
