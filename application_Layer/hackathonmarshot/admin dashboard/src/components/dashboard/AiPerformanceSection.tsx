import { useState } from "react";
import { Info } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type {
  AiPerformanceSummary,
  PredictionTrendPoint,
  TrendRange,
} from "@/types/admin";

interface AiPerformanceSectionProps {
  summary: AiPerformanceSummary;
  trendDataByRange: Record<TrendRange, PredictionTrendPoint[]>;
}

const RANGE_OPTIONS: { value: TrendRange; label: string }[] = [
  { value: "7D", label: "Last 7 Days" },
  { value: "14D", label: "Last 14 Days" },
  { value: "30D", label: "Last 30 Days" },
];

export function AiPerformanceSection({
  summary,
  trendDataByRange,
}: AiPerformanceSectionProps) {
  const [range, setRange] = useState<TrendRange>("7D");
  const chartData = trendDataByRange[range];

  const metrics = [
    {
      label: "Total Predictions",
      value: summary.totalPredictions.toLocaleString(),
      tone: "text-[#172033]",
    },
    {
      label: "Successful Processing",
      value: summary.successfulPredictions.toLocaleString(),
      tone: "text-emerald-700",
    },
    {
      label: "Failed Processing",
      value: summary.failedPredictions.toLocaleString(),
      tone: "text-rose-700",
    },
    {
      label: "Pending Processing",
      value: summary.pendingPredictions.toLocaleString(),
      tone: "text-amber-700",
    },
    {
      label: "Avg. Processing Time",
      value: `${summary.avgProcessingTimeSec}s`,
      tone: "text-[#172033]",
    },
    {
      label: "Avg. Confidence Score",
      value: `${summary.avgConfidenceScore}%`,
      tone: "text-[#2563EB]",
    },
  ];

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>AI Performance Overview</CardTitle>
          <CardDescription>
            Operational inference pipeline volume and processing outcomes (demo
            data).
          </CardDescription>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E5E9F2] bg-[#F5F7FA] p-0.5"
          role="group"
          aria-label="Chart date range"
        >
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange(opt.value)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                range === opt.value
                  ? "bg-white text-[#172033] shadow-sm"
                  : "text-[#5B6B82] hover:text-[#172033]"
              )}
            >
              {opt.value}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Metric Strip */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2.5"
            >
              <p className="text-[11px] font-medium text-[#64748B]">
                {m.label}
              </p>
              <p className={cn("tabular-nums mt-0.5 text-base font-bold", m.tone)}>
                {m.value}
              </p>
            </div>
          ))}
        </div>

        {/* Important Accuracy Distinction Notice */}
        <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-[#1E3A8A]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <p>
            <strong className="font-semibold">Note:</strong> Prediction success
            rate ({summary.processingSuccessRate}%) tracks technical pipeline
            completion only and is <strong>not</strong> clinical diagnostic
            model accuracy.
          </p>
        </div>

        {/* Trend Visualization */}
        <div className="h-[260px] w-full pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E9F2"
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={{ stroke: "#E5E9F2" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: "#F1F5F9" }}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #E5E9F2",
                  boxShadow: "0 4px 12px rgba(16, 29, 53, 0.08)",
                  fontSize: "12px",
                }}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              />
              <Bar
                dataKey="successful"
                name="Successful processing"
                fill="#10B981"
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="failed"
                name="Failed processing"
                fill="#EF4444"
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="pending"
                name="Pending processing"
                fill="#F59E0B"
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
