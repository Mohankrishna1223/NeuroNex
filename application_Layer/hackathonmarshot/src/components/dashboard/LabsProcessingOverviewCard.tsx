import { Info } from "lucide-react";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PROCESSING_STATUS_BREAKDOWN } from "@/data/labsDashboardMockData";

export function LabsProcessingOverviewCard() {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-2">
        <div>
          <CardTitle>MRI Processing Overview</CardTitle>
          <CardDescription>
            Status counts, progress bars, and distribution across 248 demo MRI
            uploads.
          </CardDescription>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-[11.5px] text-[#1E3A8A]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
          <p>
            AI processing completion indicates{" "}
            <strong>technical pipeline status only</strong> — it does not mean a
            scan has been clinically approved or diagnosed.
          </p>
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Progress Bars List */}
        <div className="space-y-3 xl:col-span-6">
          {PROCESSING_STATUS_BREAKDOWN.map((row) => (
            <div key={row.status} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#172033]">{row.status}</span>
                <span className="tabular-nums text-[#475569]">
                  <strong className="font-semibold text-[#172033]">
                    {row.count}
                  </strong>{" "}
                  ({row.pct.toFixed(1)}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF2F7]">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(row.pct, 2)}%`,
                    backgroundColor: row.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Recharts Bar Visualization */}
        <div className="h-[270px] w-full xl:col-span-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={PROCESSING_STATUS_BREAKDOWN}
              margin={{ top: 8, right: 10, left: -16, bottom: 26 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E9F2"
              />
              <XAxis
                dataKey="status"
                tick={{ fontSize: 10, fill: "#64748B" }}
                axisLine={{ stroke: "#E5E9F2" }}
                tickLine={false}
                interval={0}
                angle={-20}
                textAnchor="end"
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(v) => [`${v ?? 0} scans`, "Count"]}
                cursor={{ fill: "#F1F5F9" }}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #E5E9F2",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={32}>
                {PROCESSING_STATUS_BREAKDOWN.map((entry) => (
                  <Cell key={entry.status} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
