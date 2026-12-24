import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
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
import type { ReliabilityTrendPoint } from "@/types/aiAccuracy";

interface ProcessingSuccessSectionProps {
  successful: number;
  failed: number;
  pending: number;
  trends: ReliabilityTrendPoint[];
}

export function ProcessingSuccessSection({
  successful,
  failed,
  pending,
  trends,
}: ProcessingSuccessSectionProps) {
  const completedTotal = successful + failed;
  const successRate =
    completedTotal > 0 ? (successful / completedTotal) * 100 : 0;
  const failureRate = completedTotal > 0 ? (failed / completedTotal) * 100 : 0;

  const donutData = [
    { name: "Successful processing", value: successful, color: "#10B981" },
    { name: "Failed processing", value: failed, color: "#EF4444" },
  ];

  return (
    <Card>
      <CardHeader className="space-y-3">
        <div>
          <CardTitle>Processing Success Rate Calculation</CardTitle>
          <CardDescription>
            Technical execution completion rate calculated dynamically from
            completed demo requests (pending requests excluded).
          </CardDescription>
        </div>

        {/* Formula Callout */}
        <div className="rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-3.5 text-xs">
          <p className="font-semibold text-[#172033]">
            Processing Success Rate = (Successfully Processed Predictions ÷
            Total Completed Processing Requests) × 100
          </p>
          <p className="mt-1 tabular-nums text-[#5B6B82]">
            = ({successful.toLocaleString()} ÷{" "}
            <span className="font-semibold text-[#172033]">
              {completedTotal.toLocaleString()}
            </span>
            ) × 100 ={" "}
            <span className="font-bold text-emerald-700">
              {successRate.toFixed(1)}%
            </span>{" "}
            <span className="text-[#94A3B8]">
              · Denominator excludes {pending.toLocaleString()} pending requests
            </span>
          </p>
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Donut & Breakdown */}
        <div className="flex flex-col justify-between gap-4 xl:col-span-5">
          <div className="relative h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {donutData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [
                    `${value.toLocaleString()} completed`,
                  ]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E5E9F2",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="tabular-nums text-2xl font-bold text-emerald-700">
                {successRate.toFixed(1)}%
              </span>
              <span className="text-[11px] font-medium text-[#64748B]">
                Success Rate
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-lg border border-emerald-100 bg-emerald-50/70 p-2.5">
              <p className="text-[11px] font-medium text-emerald-700">
                Successful
              </p>
              <p className="tabular-nums mt-0.5 text-lg font-bold text-emerald-700">
                {successful.toLocaleString()}
              </p>
              <p className="tabular-nums text-[10.5px] text-emerald-700/80">
                Rate: {successRate.toFixed(1)}%
              </p>
            </div>
            <div className="rounded-lg border border-rose-100 bg-rose-50/70 p-2.5">
              <p className="text-[11px] font-medium text-rose-700">Failed</p>
              <p className="tabular-nums mt-0.5 text-lg font-bold text-rose-700">
                {failed.toLocaleString()}
              </p>
              <p className="tabular-nums text-[10.5px] text-rose-700/80">
                Failure Rate: {failureRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        {/* Success Rate Trend Chart */}
        <div className="flex flex-col xl:col-span-7">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Processing Success Rate Trend (Demo)
          </p>
          <div className="h-[270px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trends}
                margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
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
                  domain={[94, 100]}
                  unit="%"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number) => [`${value.toFixed(1)}%`, "Success Rate"]}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #E5E9F2",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="successRatePct"
                  name="Processing Success Rate"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#10B981" }}
                  activeDot={{ r: 5.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
