import { useState } from "react";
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
import {
  DAILY_UPLOAD_TRENDS,
  PROCESSING_PERFORMANCE_STATS,
} from "@/data/labsDashboardMockData";
import { cn } from "@/lib/utils";

export function LabsAnalyticsSection() {
  const [range, setRange] = useState<"7D" | "14D">("7D");
  const data = DAILY_UPLOAD_TRENDS[range];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Upload Analytics</CardTitle>
          <CardDescription>
            Daily upload trends, technical processing metrics, and upload
            success rate (demo data — not clinical accuracy).
          </CardDescription>
        </div>
        <div
          className="inline-flex rounded-lg border border-[#E5E9F2] bg-[#F5F7FA] p-0.5"
          role="group"
          aria-label="Analytics range"
        >
          {(["7D", "14D"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium",
                range === r
                  ? "bg-white text-[#172033] shadow-sm"
                  : "text-[#5B6B82] hover:text-[#172033]"
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="h-[250px] w-full xl:col-span-8">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E9F2"
              />
              <XAxis
                dataKey="day"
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
                  fontSize: "12px",
                }}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="successful" name="Successful" fill="#10B981" radius={[3, 3, 0, 0]} maxBarSize={20} />
              <Bar dataKey="pending" name="Pending" fill="#F59E0B" radius={[3, 3, 0, 0]} maxBarSize={20} />
              <Bar dataKey="failed" name="Failed" fill="#EF4444" radius={[3, 3, 0, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:col-span-4 xl:content-center">
          <StatBox
            label="Successful Processing"
            value={String(PROCESSING_PERFORMANCE_STATS.successfulCount)}
            tone="text-emerald-700"
          />
          <StatBox
            label="Failed Processing"
            value={String(PROCESSING_PERFORMANCE_STATS.failedCount)}
            tone="text-rose-700"
          />
          <StatBox
            label="Pending Processing"
            value={String(PROCESSING_PERFORMANCE_STATS.pendingCount)}
            tone="text-amber-700"
          />
          <StatBox
            label="Avg. Duration"
            value={`${PROCESSING_PERFORMANCE_STATS.avgDurationSec}s`}
            tone="text-[#172033]"
          />
          <div className="col-span-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-center">
            <p className="text-[11px] font-medium text-emerald-800">
              Technical Upload Success Rate (Demo)
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-emerald-700">
              {PROCESSING_PERFORMANCE_STATS.uploadSuccessRatePct.toFixed(1)}%
            </p>
            <p className="mt-0.5 text-[10.5px] text-emerald-800/80">
              Not clinical model accuracy
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function StatBox({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p className={cn("tabular-nums mt-0.5 text-xl font-bold", tone)}>
        {value}
      </p>
    </div>
  );
}
