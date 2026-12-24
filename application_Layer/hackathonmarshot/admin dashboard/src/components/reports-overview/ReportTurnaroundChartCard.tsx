import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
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
import { cn } from "@/lib/utils";
import type {
  ReportDateRange,
  ReportTurnaroundPoint,
} from "@/types/reportsOverview";

interface ReportTurnaroundChartCardProps {
  dateRange: ReportDateRange;
  onDateRangeChange: (range: ReportDateRange) => void;
  data: ReportTurnaroundPoint[];
}

const RANGES: { value: ReportDateRange; label: string }[] = [
  { value: "7D", label: "Last 7 Days" },
  { value: "30D", label: "Last 30 Days" },
  { value: "90D", label: "Last 90 Days" },
];

export function ReportTurnaroundChartCard({
  dateRange,
  onDateRangeChange,
  data,
}: ReportTurnaroundChartCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Report Turnaround Analytics</CardTitle>
            <Badge variant="outline" className="text-[10.5px]">
              Illustrative Demo Analytics
            </Badge>
          </div>
          <CardDescription>
            Daily completed reports, pending volume, and average turnaround time
            (hours).
          </CardDescription>
        </div>

        <div
          className="inline-flex rounded-lg border border-[#E5E9F2] bg-[#F5F7FA] p-0.5"
          role="group"
          aria-label="Turnaround chart date range"
        >
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => onDateRangeChange(r.value)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                dateRange === r.value
                  ? "bg-white text-[#172033] shadow-sm"
                  : "text-[#5B6B82] hover:text-[#172033]"
              )}
            >
              {r.value}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[285px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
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
                yAxisId="left"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                unit="h"
                domain={[0, 6]}
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #E5E9F2",
                  fontSize: "12px",
                }}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              />
              <Bar
                yAxisId="left"
                dataKey="completedPerDay"
                name="Reports Completed"
                fill="#10B981"
                radius={[3, 3, 0, 0]}
                maxBarSize={24}
              />
              <Bar
                yAxisId="left"
                dataKey="pendingPerDay"
                name="Pending Reports"
                fill="#F59E0B"
                radius={[3, 3, 0, 0]}
                maxBarSize={24}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="avgTurnaroundHrs"
                name="Avg. Turnaround (hrs)"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#2563EB" }}
                activeDot={{ r: 5.5 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
