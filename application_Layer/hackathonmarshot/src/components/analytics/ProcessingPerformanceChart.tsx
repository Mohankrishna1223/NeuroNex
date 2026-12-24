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
import type { ProcessingTimeDayPoint } from "@/types/aiAnalytics";

interface ProcessingPerformanceChartProps {
  data: ProcessingTimeDayPoint[];
}

export function ProcessingPerformanceChart({
  data,
}: ProcessingPerformanceChartProps) {
  const avgOverall = (
    data.reduce((sum, d) => sum + d.avgSec, 0) / Math.max(1, data.length)
  ).toFixed(1);
  const fastestOverall = Math.min(...data.map((d) => d.fastestSec)).toFixed(1);
  const slowestOverall = Math.max(...data.map((d) => d.slowestSec)).toFixed(1);

  return (
    <Card className="h-full">
      <CardHeader className="space-y-3">
        <div>
          <CardTitle>Processing Performance</CardTitle>
          <CardDescription>
            Daily average, fastest, and slowest inference durations (seconds, demo).
          </CardDescription>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2">
            <p className="text-[11px] text-[#64748B]">Average</p>
            <p className="tabular-nums text-base font-bold text-[#2563EB]">
              {avgOverall}s
            </p>
          </div>
          <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 px-3 py-2">
            <p className="text-[11px] text-emerald-700">Fastest</p>
            <p className="tabular-nums text-base font-bold text-emerald-700">
              {fastestOverall}s
            </p>
          </div>
          <div className="rounded-lg border border-amber-100 bg-amber-50/70 px-3 py-2">
            <p className="text-[11px] text-amber-700">Slowest</p>
            <p className="tabular-nums text-base font-bold text-amber-700">
              {slowestOverall}s
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[250px] w-full">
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
                unit="s"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value}s`]}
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
                dataKey="fastestSec"
                name="Fastest (s)"
                fill="#10B981"
                radius={[3, 3, 0, 0]}
                maxBarSize={18}
              />
              <Bar
                dataKey="avgSec"
                name="Average (s)"
                fill="#2563EB"
                radius={[3, 3, 0, 0]}
                maxBarSize={18}
              />
              <Bar
                dataKey="slowestSec"
                name="Slowest (s)"
                fill="#F59E0B"
                radius={[3, 3, 0, 0]}
                maxBarSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
