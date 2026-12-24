import { Database } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ReliabilityTrendPoint } from "@/types/aiAccuracy";

interface PerformanceTrendsGridProps {
  trends: ReliabilityTrendPoint[];
}

export function PerformanceTrendsGrid({ trends }: PerformanceTrendsGridProps) {
  return (
    <section
      aria-label="Model performance trends"
      className="grid grid-cols-1 gap-4 xl:grid-cols-3"
    >
      {/* Average Processing Duration */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Average Processing Duration</CardTitle>
          <CardDescription>
            Mean execution time per completed request (seconds, demo).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={trends}
                margin={{ top: 8, right: 10, left: -16, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E9F2"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={{ stroke: "#E5E9F2" }}
                  tickLine={false}
                />
                <YAxis
                  unit="s"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v: number) => [`${v.toFixed(1)}s`, "Avg Duration"]}
                  cursor={{ fill: "#F1F5F9" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E5E9F2",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: "11px" }}
                />
                <Bar
                  dataKey="avgDurationSec"
                  name="Avg Duration (s)"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Prediction Failure Trends */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Prediction Failure Trends</CardTitle>
          <CardDescription>
            Count of pipeline processing failures over time (demo).
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1">
          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trends}
                margin={{ top: 8, right: 10, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E5E9F2"
                />
                <XAxis
                  dataKey="label"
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
                  formatter={(v: number) => [`${v} failed`, "Failures"]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E5E9F2",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: "11px" }}
                />
                <Line
                  type="monotone"
                  dataKey="failed"
                  name="Failed Processing"
                  stroke="#EF4444"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#EF4444" }}
                  activeDot={{ r: 5.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Validated Model Accuracy Trend — Informative Empty State */}
      <Card className="flex flex-col border-dashed border-[#CBD5E1] bg-[#F8FAFC]">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>Validated Model Accuracy Trend</CardTitle>
            <Badge variant="secondary" className="text-[10px]">
              Unavailable
            </Badge>
          </div>
          <CardDescription>
            Historical accuracy requires expert-verified ground-truth runs.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-200/80 text-slate-500">
            <Database className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#334155]">
            No Validated Evaluation Data Yet
          </p>
          <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-[#64748B]">
            Accuracy trends are intentionally hidden instead of showing
            fabricated numbers. Supply a verified ground-truth evaluation
            dataset to populate this chart.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
