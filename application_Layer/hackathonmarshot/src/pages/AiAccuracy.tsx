import { useCallback, useEffect, useState } from "react";
import { Cpu, RefreshCw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ChasingSpinner, Skeleton, SkeletonMetricGrid } from "@/components/ui/loading";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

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
  report_text: string;
  report_source: string;
  created_at: string;
  metrics?: {
    macro_f1?: number;
    caught?: number;
    correctly_unflagged?: number;
    flag_agreement_rate?: number;
    disagreement_count?: number;
    evaluator_model?: {
      model_name: string;
      accuracy: number;
      macro_f1: number;
      tumor_recall: number;
      tumor_precision: number;
    };
    classification_report?: Record<
      string,
      { precision: number; recall: number; "f1-score": number; support: number }
    >;
  };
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

export default function AiAccuracy() {
  const [reports, setReports] = useState<JudgeReport[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [judgeLimit, setJudgeLimit] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE}/admin/reports?limit=25`);
      if (!res.ok) throw new Error(`Failed to load reports (${res.status})`);
      const data = (await res.json()) as JudgeReport[];
      setReports(data);
      if (data.length > 0 && selectedId === null) {
        setSelectedId(data[0].id);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : `Cannot reach backend at ${API_BASE}`
      );
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleRunJudge = async () => {
    setRunning(true);
    setErrorMsg("");
    try {
      const res = await fetch(
        `${API_BASE}/admin/judge/run?limit_per_class=${judgeLimit}&use_ollama=false`,
        { method: "POST" }
      );
      if (!res.ok) throw new Error(`Judge AI failed (${res.status})`);
      const created = (await res.json()) as JudgeReport;
      setSelectedId(created.id);
      await loadReports();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Judge AI run failed");
    } finally {
      setRunning(false);
    }
  };

  const active = reports.find((r) => r.id === selectedId) ?? reports[0] ?? null;
  const m = active?.metrics ?? {};
  const ev = m.evaluator_model;
  const perClass = m.classification_report
    ? ["glioma", "meningioma", "notumor", "pituitary"].filter(
        (c) => m.classification_report && m.classification_report[c]
      )
    : [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              AI Accuracy &amp; Judge Evaluation
            </h2>
            <Badge
              variant="outline"
              className={
                active
                  ? "border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
                  : "text-[11px]"
              }
            >
              {active ? `Evaluated · ${active.verdict}` : "Not Evaluated"}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Real ground-truth evaluation from Supabase <code>judge_reports</code> computed on held-out labeled test images.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={judgeLimit}
            onChange={(e) => setJudgeLimit(Number(e.target.value))}
            disabled={running}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-[#172033]"
          >
            <option value={0}>All 1,105 Test Images</option>
            <option value={100}>400 Test Images (100/class)</option>
            <option value={50}>200 Test Images (50/class)</option>
            <option value={25}>100 Test Images (25/class)</option>
          </select>
          <button
            type="button"
            onClick={loadReports}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleRunJudge}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-75"
          >
            {running ? (
              <ChasingSpinner size={14} trackColor="rgba(255,255,255,0.3)" strokeColor="#ffffff" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" />
            )}
            {running ? "Judging…" : "Run Judge AI Audit"}
          </button>
        </div>
      </div>

      {running && (
        <div className="flex items-center gap-3 rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-3 text-xs font-medium text-blue-800">
          <ChasingSpinner size={18} trackColor="rgba(37,99,235,0.2)" strokeColor="#2563EB" />
          <span>
            Running Judge AI evaluation against held-out labeled test images and saving report to Supabase…
          </span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Ground-Truth Evaluation Metrics */}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#172033]">
              Model Evaluation (Clinical Ground-Truth)
            </h3>
            <p className="mt-0.5 text-[11px] text-[#64748B]">
              {loading && !active
                ? "Fetching verified ground-truth metrics from Supabase…"
                : active
                  ? `Report #${active.id} · ${active.predictor_name} · ${formatDate(active.created_at)}`
                  : "Requires verified ground truth"}
            </p>
          </div>
          {loading && !active ? (
            <ChasingSpinner
              size={18}
              trackColor="rgba(37,99,235,0.18)"
              strokeColor="#2563EB"
              label="Loading…"
              className="text-[11px] font-semibold text-[#2563EB]"
            />
          ) : (
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                active
                  ? active.verdict === "PASS"
                    ? "bg-emerald-100 text-emerald-700"
                    : active.verdict === "WARN"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-rose-100 text-rose-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {active ? `Evaluated · ${active.verdict}` : "Not Evaluated"}
            </span>
          )}
        </div>

        <div className="mt-4">
          {loading && !active ? (
            <SkeletonMetricGrid count={5} />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                [
                  "Validated Model Accuracy",
                  active ? `${(active.accuracy * 100).toFixed(2)}%` : "Not Available",
                  active ? "Computed on golden_dataset.csv" : "Requires verified ground truth",
                ],
                [
                  "Precision",
                  active ? `${(active.tumor_precision * 100).toFixed(2)}%` : "Not Available",
                  active ? "Tumor flagging precision" : "Requires verified ground truth",
                ],
                [
                  "Recall",
                  active ? `${(active.tumor_recall * 100).toFixed(2)}%` : "Not Available",
                  active ? "Tumor flagging recall" : "Requires verified ground truth",
                ],
                [
                  "F1 Score",
                  typeof m.macro_f1 === "number" ? m.macro_f1.toFixed(4) : "Not Available",
                  active ? "Macro F1 across 4 classes" : "Requires verified ground truth",
                ],
                [
                  "Validation Samples",
                  active ? String(active.golden_size) : "0",
                  active ? "Real held-out labeled slices" : "Requires verified ground truth",
                ],
              ].map(([label, value, sub]) => (
                <div key={label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <p className="text-[11px] font-medium text-[#5B6B82]">{label}</p>
                  <p className="mt-1 text-lg font-bold text-[#172033]">{value}</p>
                  <p className="mt-0.5 text-[10px] text-[#64748B]">{sub}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {loading && !active && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {[0, 1].map((cardIdx) => (
            <Card key={cardIdx} className="p-5">
              <Skeleton className="h-4 w-48" />
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[0, 1, 2, 3].map((tileIdx) => (
                  <div key={tileIdx} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="mt-2.5 h-7 w-16" />
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {active && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {/* Binary Flagging Confusion Counts */}
          <Card className="p-5">
            <h3 className="text-sm font-bold text-[#172033]">
              Binary Tumor Flagging Matrix
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-emerald-50 p-3.5">
                <p className="text-emerald-700">Caught (TP)</p>
                <p className="mt-1 text-2xl font-bold text-emerald-800">{m.caught ?? "-"}</p>
              </div>
              <div className="rounded-xl bg-rose-50 p-3.5">
                <p className="text-rose-700">Missed (FN)</p>
                <p className="mt-1 text-2xl font-bold text-rose-800">{active.missed}</p>
              </div>
              <div className="rounded-xl bg-amber-50 p-3.5">
                <p className="text-amber-700">False Alerts (FP)</p>
                <p className="mt-1 text-2xl font-bold text-amber-800">{active.false_alerts}</p>
              </div>
              <div className="rounded-xl bg-blue-50 p-3.5">
                <p className="text-blue-700">Correctly Unflagged (TN)</p>
                <p className="mt-1 text-2xl font-bold text-blue-800">{m.correctly_unflagged ?? "-"}</p>
              </div>
            </div>
          </Card>

          {/* Independent Evaluator Comparison */}
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#172033]">
                Independent Evaluator Comparison
              </h3>
              <Cpu className="h-4 w-4 text-indigo-600" />
            </div>
            {ev ? (
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-[#64748B]">Evaluator Model</p>
                  <p className="mt-1 font-bold text-[#172033]">{ev.model_name}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-[#64748B]">Flag Agreement</p>
                  <p className="mt-1 text-lg font-bold text-[#172033]">
                    {((m.flag_agreement_rate ?? 0) * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-[#64748B]">Evaluator Accuracy</p>
                  <p className="mt-1 text-lg font-bold text-[#172033]">
                    {(ev.accuracy * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                  <p className="text-[#64748B]">Evaluator Recall</p>
                  <p className="mt-1 text-lg font-bold text-[#172033]">
                    {(ev.tumor_recall * 100).toFixed(2)}%
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#64748B]">No independent evaluator data stored.</p>
            )}
          </Card>
        </div>
      )}

      {/* Per-Class Classification Breakdown */}
      {perClass.length > 0 && m.classification_report && (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold text-[#172033]">Per-Class Metrics</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="px-5 py-3">Class</th>
                  <th className="px-4 py-3">Precision</th>
                  <th className="px-4 py-3">Recall</th>
                  <th className="px-4 py-3">F1 Score</th>
                  <th className="px-5 py-3">Samples</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {perClass.map((cls) => {
                  const row = m.classification_report![cls];
                  return (
                    <tr key={cls}>
                      <td className="px-5 py-3 font-semibold uppercase text-[#172033]">{cls}</td>
                      <td className="px-4 py-3">{(row.precision * 100).toFixed(2)}%</td>
                      <td className="px-4 py-3">{(row.recall * 100).toFixed(2)}%</td>
                      <td className="px-4 py-3">{row["f1-score"].toFixed(4)}</td>
                      <td className="px-5 py-3">{row.support}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Saved Judge Reports History */}
      {reports.length > 0 && (
        <Card className="overflow-hidden">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-bold text-[#172033]">Saved Judge Reports (Supabase)</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {reports.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedId(r.id)}
                className={`flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left text-xs transition hover:bg-slate-50 ${
                  active?.id === r.id ? "bg-blue-50/50" : ""
                }`}
              >
                <div>
                  <p className="font-semibold text-[#172033]">
                    Report #{r.id} · {r.predictor_name} · {r.golden_size} images
                  </p>
                  <p className="mt-0.5 text-[#64748B]">
                    Acc {(r.accuracy * 100).toFixed(2)}% · Recall {(r.tumor_recall * 100).toFixed(2)}% · {formatDate(r.created_at)}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                  {r.verdict}
                </span>
              </button>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
