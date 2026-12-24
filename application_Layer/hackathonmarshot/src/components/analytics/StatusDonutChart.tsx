import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface StatusDonutChartProps {
  successful: number;
  failed: number;
  pending: number;
}

const SLICE_COLORS = ["#10B981", "#EF4444", "#F59E0B"];

export function StatusDonutChart({
  successful,
  failed,
  pending,
}: StatusDonutChartProps) {
  const total = successful + failed + pending;

  const data = [
    { name: "Successfully Processed", value: successful, color: SLICE_COLORS[0] },
    { name: "Failed", value: failed, color: SLICE_COLORS[1] },
    { name: "Pending", value: pending, color: SLICE_COLORS[2] },
  ];

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Prediction Status Distribution</CardTitle>
        <CardDescription>
          Breakdown of pipeline execution outcomes (demo data).
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <div className="relative h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={88}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => {
                  const pct = total > 0 ? ((value / total) * 100).toFixed(1) : "0.0";
                  return [`${value.toLocaleString()} (${pct}%)`];
                }}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #E5E9F2",
                  boxShadow: "0 4px 12px rgba(16, 29, 53, 0.08)",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>

          {/* Center Total Label */}
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="tabular-nums text-2xl font-bold text-[#172033]">
              {total.toLocaleString()}
            </span>
            <span className="text-[11px] font-medium text-[#64748B]">
              Predictions
            </span>
          </div>
        </div>

        {/* Legend with Counts and Percentages */}
        <ul className="space-y-2 border-t border-[#F1F5F9] pt-3 text-xs">
          {data.map((entry) => {
            const pct = total > 0 ? ((entry.value / total) * 100).toFixed(1) : "0.0";
            return (
              <li
                key={entry.name}
                className="flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2 text-[#334155]">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}
                </span>
                <span className="tabular-nums font-semibold text-[#172033]">
                  {entry.value.toLocaleString()}{" "}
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
