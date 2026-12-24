import { useCallback, useEffect, useState } from "react";
import { Cpu, RefreshCw, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface AiPredictionLogsProps {
  globalSearch?: string;
}

interface PredictionRow {
  id: number;
  upload_id?: number | null;
  user_id?: string;
  filename: string;
  predicted_class: string;
  confidence: number;
  tumor_score?: number;
  flagged?: boolean;
  summary_source: string;
  created_at: string;
}

interface UploadRow {
  id: number;
  patient_status: string;
  majority_class: string;
  flagged_count: number;
  total_scans: number;
}

function formatDate(iso?: string) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AiPredictionLogs({ globalSearch = "" }: AiPredictionLogsProps) {
  const [preds, setPreds] = useState<PredictionRow[]>([]);
  const [uploads, setUploads] = useState<Record<number, UploadRow>>({});
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [pRes, uRes] = await Promise.all([
        fetch(`${API_BASE}/history?limit=100`),
        fetch(`${API_BASE}/admin/patient-uploads?limit=100`),
      ]);
      if (!pRes.ok) throw new Error(`Failed to load predictions (${pRes.status})`);
      setPreds((await pRes.json()) as PredictionRow[]);
      if (uRes.ok) {
        const upList = (await uRes.json()) as UploadRow[];
        const map: Record<number, UploadRow> = {};
        for (const u of upList) map[u.id] = u;
        setUploads(map);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : `Cannot reach backend at ${API_BASE}`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const effectiveQuery = (query || globalSearch).trim().toLowerCase();
  const filtered = preds.filter(
    (p) =>
      !effectiveQuery ||
      `mri_${String(p.id).padStart(5, "0")} ${p.user_id ?? ""} ${p.filename} ${p.predicted_class}`
        .toLowerCase()
        .includes(effectiveQuery)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              AI Prediction Logs
            </h2>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase predictions
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Real model predictions stored in Supabase <code>predictions</code> linked to patient upload cases.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by MRI ID, user ID, filename, or class..."
            className="h-9 bg-white pl-9 pr-8 text-xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-[#172033]">Predictions Table</h3>
          </div>
          <span className="text-xs text-[#64748B]">{filtered.length} record(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Prediction ID</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">File</th>
                <th className="px-4 py-3">Predicted Class</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Case Status</th>
                <th className="px-4 py-3">Summary Source</th>
                <th className="px-5 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length ? (
                filtered.map((p) => {
                  const linked = p.upload_id ? uploads[p.upload_id] : undefined;
                  const status = linked ? linked.patient_status : p.flagged ? "FLAGGED" : "NOT FLAGGED";
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold text-[#172033]">
                        MRI_{String(p.id).padStart(5, "0")}
                      </td>
                      <td className="px-4 py-3 text-[#475569]">{p.user_id || "-"}</td>
                      <td className="px-4 py-3 text-[#475569]">{p.filename}</td>
                      <td className="px-4 py-3 font-semibold uppercase text-[#172033]">
                        {linked ? linked.majority_class : p.predicted_class}
                      </td>
                      <td className="px-4 py-3 text-[#475569]">
                        {(p.confidence * 100).toFixed(2)}%
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                            status === "FLAGGED"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3 uppercase text-[#64748B]">{p.summary_source}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-[#64748B]">
                        {formatDate(p.created_at)}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#64748B]">
                    {loading ? "Loading predictions from Supabase…" : "No prediction records found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
