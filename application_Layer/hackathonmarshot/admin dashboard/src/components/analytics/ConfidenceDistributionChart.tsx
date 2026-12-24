import { Info } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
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
import type { ConfidenceBucket } from "@/types/aiAnalytics";

interface ConfidenceDistributionChartProps {
  data: ConfidenceBucket[];
}

export function ConfidenceDistributionChart({
  data,
}: ConfidenceDistributionChartProps) {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-2.5">
        <div>
          <CardTitle>AI Confidence Distribution</CardTitle>
          <CardDescription>
            Number of demo predictions grouped by raw model confidence score band.
          </CardDescription>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11.5px] text-amber-900">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          <p>
            <strong>Important:</strong> A model confidence score is{" "}
            <strong>not</strong> clinical accuracy or medical correctness. This
            distribution is for administrative monitoring only.
          </p>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E9F2"
              />
              <XAxis
                dataKey="range"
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
                formatter={(value: number) => [
                  `${value.toLocaleString()} predictions`,
                  "Volume",
                ]}
                cursor={{ fill: "#F1F5F9" }}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #E5E9F2",
                  boxShadow: "0 4px 12px rgba(16, 29, 53, 0.08)",
                  fontSize: "12px",
                }}
              />
              <Bar
                dataKey="count"
                name="Predictions"
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
