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
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  EXCEPTION_SUMMARY,
  WORKFLOW_CHART_DATA,
} from "@/data/scanManagementMockData";

export function ScanWorkflowChartCard() {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <CardTitle>Scan Workflow Overview</CardTitle>
          <CardDescription>
            Stage-by-stage distribution across the 8 MRI review milestones
            (illustrative demo counts).
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {EXCEPTION_SUMMARY.map((ex) => (
            <Badge key={ex.label} variant={ex.tone} className="text-[11px]">
              {ex.label}: {ex.count}
            </Badge>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={WORKFLOW_CHART_DATA}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E9F2"
              />
              <XAxis
                dataKey="stage"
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
                formatter={(v: number) => [`${v} scans`, "Count"]}
                cursor={{ fill: "#F1F5F9" }}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #E5E9F2",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={42}>
                {WORKFLOW_CHART_DATA.map((entry) => (
                  <Cell key={entry.stage} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
