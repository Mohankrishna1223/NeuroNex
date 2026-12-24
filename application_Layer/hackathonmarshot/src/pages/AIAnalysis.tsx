import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { RadiologistPageShell } from "@/components/layout/RadiologistPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChasingSpinner, Skeleton } from "@/components/ui/loading";
import { formatDateTime, useRadiologistLiveData } from "@/lib/radiologistData";

export default function AIAnalysis() {
  const { uploads, predictions, loading, errorMsg, refresh } = useRadiologistLiveData();
  const [searchQuery, setSearchQuery] = useState("");

  const q = searchQuery.trim().toLowerCase();
  const filtered = predictions.filter(
    (p) =>
      !q ||
      p.filename.toLowerCase().includes(q) ||
      p.user_id.toLowerCase().includes(q) ||
      p.predicted_class.toLowerCase().includes(q)
  );

  return (
    <RadiologistPageShell
      activeNav="ai-analysis"
      headerTitle="AI Analysis"
      headerSubtitle="Live model predictions, explanations, and summaries from Supabase."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      pendingCount={uploads.length}
      flaggedCount={uploads.filter((u) => u.patient_status === "FLAGGED").length}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-[#172033]">AI Prediction Analysis</h1>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase Predictions
            </Badge>
          </div>
          <Button variant="outline" size="sm" onClick={refresh} disabled={loading} className="bg-white">
            {loading ? <ChasingSpinner size={14} strokeColor="#2563EB" /> : <RefreshCw className="h-3.5 w-3.5" />}
            Refresh
          </Button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        {loading && predictions.length === 0 ? (
          <Card className="p-6"><Skeleton className="h-32 w-full" /></Card>
        ) : filtered.length === 0 ? (
          <Card className="p-8 text-center text-xs text-[#64748B]">
            No AI prediction records found in Supabase.
          </Card>
        ) : (
          <div className="space-y-4">
            {filtered.map((p) => {
              const linkedCase = p.upload_id ? uploads.find((u) => u.id === p.upload_id) : null;
              const statusLabel = linkedCase
                ? linkedCase.patient_status
                : p.flagged
                  ? "FLAGGED"
                  : "NOT FLAGGED";
              return (
                <Card key={p.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#172033]">
                        #{p.id} · {p.filename} ({p.user_id})
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#64748B]">
                        Predicted: <strong className="uppercase text-[#172033]">{p.predicted_class}</strong> ·
                        Confidence: <strong>{(p.confidence * 100).toFixed(2)}%</strong> ·
                        Source: <strong className="uppercase">{p.summary_source || "ai"}</strong> ·{" "}
                        {formatDateTime(p.created_at)}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                        statusLabel === "FLAGGED"
                          ? "bg-rose-100 text-rose-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  {p.summary && (
                    <p className="mt-3 whitespace-pre-wrap rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-[#334155]">
                      {p.summary}
                    </p>
                  )}

                  {p.explanation?.possible_causes && p.explanation.possible_causes.length > 0 && (
                    <div className="mt-3 grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
                      <div className="rounded-lg border border-slate-100 p-3">
                        <p className="font-semibold text-[#172033]">Possible Causes</p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#475569]">
                          {p.explanation.possible_causes.map((c, idx) => (
                            <li key={idx}>{c}</li>
                          ))}
                        </ul>
                      </div>
                      {p.explanation.next_steps && p.explanation.next_steps.length > 0 && (
                        <div className="rounded-lg border border-slate-100 p-3">
                          <p className="font-semibold text-[#172033]">Recommended Next Steps</p>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[#475569]">
                            {p.explanation.next_steps.map((s, idx) => (
                              <li key={idx}>{s}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </RadiologistPageShell>
  );
}
