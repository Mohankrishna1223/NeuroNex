import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, AlertCircle, CheckCircle2, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RECENT_AI_SUMMARIES } from "@/data/mockData";
import type { AiDistributionPoint, MriScanRecord } from "@/types/dashboard";

interface AiAnalysisOverviewProps {
  scans: MriScanRecord[];
  onSelectScanByCode: (scanId: string) => void;
}

export function AiAnalysisOverview({
  scans,
  onSelectScanByCode,
}: AiAnalysisOverviewProps) {
  const normalCount = scans.filter((s) => s.aiStatus === "Normal").length;
  const flaggedCount = scans.filter((s) => s.aiStatus === "Flagged").length;
  const processingCount = scans.filter((s) => s.aiStatus === "Processing").length;
  const totalAnalyzed = normalCount + flaggedCount;
  const totalFlaggedSlices = scans.reduce((sum, s) => sum + s.flaggedSlices, 0);
  const awaitingVerification = scans.filter(
    (s) => s.aiStatus === "Flagged" && s.reviewStatus !== "Completed"
  ).length;

  const chartData: AiDistributionPoint[] = [
    { name: "Normal", count: normalCount, color: "#16A34A" },
    { name: "Flagged", count: flaggedCount, color: "#DC2626" },
    { name: "Processing", count: processingCount, color: "#2563EB" },
  ];

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>AI Analysis Overview</CardTitle>
            <CardDescription className="mt-1">
              Automated screening triage metrics and recent summaries.
            </CardDescription>
          </div>
          <Badge variant="outline" className="shrink-0 font-mono text-[10px]">
            Triage v2.4
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        {/* 3 Summary Metrics */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
              <Activity className="h-3.5 w-3.5 text-[#2563EB]" />
              <span className="truncate">Analyzed</span>
            </div>
            <p className="mt-1.5 text-xl font-bold tabular-nums text-[#172033]">
              {totalAnalyzed}
              <span className="text-xs font-normal text-[#94A3B8]">
                /{scans.length}
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
              <Layers className="h-3.5 w-3.5 text-amber-600" />
              <span className="truncate">Flagged Slices</span>
            </div>
            <p className="mt-1.5 text-xl font-bold tabular-nums text-[#172033]">
              {totalFlaggedSlices}
            </p>
          </div>

          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
              <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
              <span className="truncate">Verify Queue</span>
            </div>
            <p className="mt-1.5 text-xl font-bold tabular-nums text-rose-600">
              {awaitingVerification}
            </p>
          </div>
        </div>

        {/* Clean Medical Recharts Bar Chart */}
        <div className="rounded-lg border border-[#EDF1F7] bg-white px-2 pb-1 pt-3">
          <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Screening Classification Breakdown
          </p>
          <div className="h-[145px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 4, right: 12, left: -24, bottom: 0 }}
                barCategoryGap="28%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#EDF1F7"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={{ stroke: "#E5E9F2" }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#F5F7FA" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E5E9F2",
                    boxShadow: "0 4px 12px rgba(16, 29, 53, 0.08)",
                    fontSize: "12px",
                    color: "#172033",
                  }}
                  formatter={(value: number) => [`${value} scans`, "Count"]}
                />
                <Bar dataKey="count" radius={[5, 5, 0, 0]} maxBarSize={44}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent AI Summaries */}
        <div className="flex-1">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
            Recent AI Summaries
          </p>
          <ul className="space-y-2">
            {RECENT_AI_SUMMARIES.map((summary) => (
              <li key={summary.id}>
                <button
                  type="button"
                  onClick={() => onSelectScanByCode(summary.scanId)}
                  className="flex w-full items-start gap-2.5 rounded-lg border border-[#EDF1F7] bg-[#FAFBFD] p-2.5 text-left transition-colors hover:border-[#CBD5E1] hover:bg-white"
                >
                  {summary.severity === "flagged" ? (
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#2563EB]">
                        {summary.scanId}
                      </span>
                      <span className="text-[10px] tabular-nums text-[#94A3B8]">
                        {summary.analyzedAt}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-[#475569]">
                      {summary.finding}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
