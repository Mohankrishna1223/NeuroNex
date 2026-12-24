import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { REPORT_STATUS_DISTRIBUTION } from "@/data/reportsOverviewMockData";

export function ReportStatusDonutCard() {
  const total = REPORT_STATUS_DISTRIBUTION.reduce(
    (sum, item) => sum + item.count,
    0
  );

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Report Status Overview</CardTitle>
        <CardDescription>
          Distribution across report lifecycle stages (demo data).
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="relative h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={REPORT_STATUS_DISTRIBUTION}
                dataKey="count"
                nameKey="status"
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={88}
                paddingAngle={2}
                strokeWidth={0}
              >
                {REPORT_STATUS_DISTRIBUTION.map((entry) => (
                  <Cell key={entry.status} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => {
                  const pct =
                    total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";
                  return [`${value} (${pct}%)`];
                }}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #E5E9F2",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-nums text-2xl font-bold text-[#172033]">
              {total}
            </span>
            <span className="text-[11px] font-medium text-[#64748B]">
              Total Reports
            </span>
          </div>
        </div>

        <ul className="space-y-2 border-t border-[#F1F5F9] pt-3 text-xs">
          {REPORT_STATUS_DISTRIBUTION.map((entry) => {
            const pct =
              total > 0 ? ((entry.count / total) * 100).toFixed(1) : "0.0";
            return (
              <li
                key={entry.status}
                className="flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2 text-[#334155]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.status}
                </span>
                <span className="tabular-nums font-semibold text-[#172033]">
                  {entry.count}{" "}
                  <span className="font-normal text-[#64748B]">({pct}%)</span>
                </span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
