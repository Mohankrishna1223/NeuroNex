import { useCallback, useEffect, useState } from "react";
import { Activity, RefreshCw, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface SystemActivityLogsProps {
  globalSearch?: string;
}

interface EventLog {
  id: number;
  event_type: string;
  actor_code: string;
  user_id?: string | null;
  target_table?: string | null;
  target_id?: string | null;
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
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const STATUS_STYLES: Record<string, string> = {
  SUCCESS: "bg-emerald-100 text-emerald-700",
  INFO: "bg-blue-100 text-blue-700",
  WARN: "bg-amber-100 text-amber-800",
  ERROR: "bg-rose-100 text-rose-700",
};

export default function SystemActivityLogs({ globalSearch = "" }: SystemActivityLogsProps) {
  const [logs, setLogs] = useState<EventLog[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${API_BASE}/admin/logs?limit=200`);
      if (!res.ok) throw new Error(`Failed to load event logs (${res.status})`);
      setLogs((await res.json()) as EventLog[]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : `Cannot reach backend at ${API_BASE}`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const effectiveQuery = (query || globalSearch).trim().toLowerCase();
  const filtered = logs.filter((l) => {
    const matchesStatus = statusFilter === "ALL" || l.status === statusFilter;
    const matchesSearch =
      !effectiveQuery ||
      `${l.event_type} ${l.actor_code} ${l.user_id ?? ""} ${l.target_table ?? ""} ${l.message}`
        .toLowerCase()
        .includes(effectiveQuery);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              System Activity Logs
            </h2>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase event_logs
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Real audit trail of logins, MRI uploads, PDF creations, Judge AI audits, and profile updates.
          </p>
        </div>

        <button
          type="button"
          onClick={loadLogs}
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

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Total Events</p>
          <p className="mt-1.5 text-2xl font-bold text-[#172033]">{loading ? "…" : logs.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Success</p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700">
            {loading ? "…" : logs.filter((l) => l.status === "SUCCESS").length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Warnings</p>
          <p className="mt-1.5 text-2xl font-bold text-amber-700">
            {loading ? "…" : logs.filter((l) => l.status === "WARN").length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-[#5B6B82]">Errors</p>
          <p className="mt-1.5 text-2xl font-bold text-rose-700">
            {loading ? "…" : logs.filter((l) => l.status === "ERROR").length}
          </p>
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search event type, actor, user ID, table, or message..."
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
          <div className="flex flex-wrap gap-2">
            {["ALL", "SUCCESS", "INFO", "WARN", "ERROR"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "bg-[#2563EB] text-white"
                    : "border border-slate-200 bg-white text-[#475569] hover:bg-slate-50"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-[#172033]">Event Log Stream</h3>
          </div>
          <span className="text-xs text-[#64748B]">{filtered.length} event(s)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-4 py-3">Event Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Table</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-5 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length ? (
                filtered.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-[#64748B]">#{l.id}</td>
                    <td className="px-4 py-3 font-semibold text-[#172033]">{l.event_type}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                          STATUS_STYLES[l.status] || "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{l.actor_code}</td>
                    <td className="px-4 py-3 text-[#475569]">{l.user_id || "-"}</td>
                    <td className="px-4 py-3 text-[#64748B]">{l.target_table || "-"}</td>
                    <td className="max-w-[320px] truncate px-4 py-3 text-[#334155]" title={l.message}>
                      {l.message}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-[#64748B]">
                      {formatDate(l.created_at)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-8 text-center text-[#64748B]">
                    {loading ? "Loading event_logs from Supabase…" : "No matching events found."}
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
