import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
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
import { Badge } from "@/components/ui/badge";
import type {
  AnalyticsDateRange,
  AnalyticsTrendPoint,
} from "@/types/aiAnalytics";

interface PredictionTrendsChartProps {
  data: AnalyticsTrendPoint[];
  dateRange: AnalyticsDateRange;
  modelLabel: string;
}

const RANGE_LABEL: Record<AnalyticsDateRange, string> = {
  Today: "today (4-hour intervals)",
  "7D": "last 7 days",
  "30D": "last 30 days",
  "90D": "last 90 days",
};

export function PredictionTrendsChart({
  data,
  dateRange,
  modelLabel,
}: PredictionTrendsChartProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>AI Prediction Trends</CardTitle>
            <Badge variant="outline" className="text-[10.5px]">
              Demo Dataset
            </Badge>
          </div>
          <CardDescription>
            Pipeline execution volume across {RANGE_LABEL[dateRange]} ({modelLabel}).
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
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
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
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
                wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }}
              />
              <Line
                type="monotone"
                dataKey="successful"
                name="Successful predictions"
                stroke="#10B981"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: "#10B981" }}
                activeDot={{ r: 5.5 }}
              />
              <Line
                type="monotone"
                dataKey="failed"
                name="Failed predictions"
                stroke="#EF4444"
                strokeWidth={2}
                dot={{ r: 3, fill: "#EF4444" }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="pending"
                name="Pending predictions"
                stroke="#F59E0B"
                strokeWidth={2}
                dot={{ r: 3, fill: "#F59E0B" }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
