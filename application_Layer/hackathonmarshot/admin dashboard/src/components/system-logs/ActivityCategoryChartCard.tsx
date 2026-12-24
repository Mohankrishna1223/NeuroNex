import {
  Bar,
  BarChart,
  CartesianGrid,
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
import { ACTIVITY_CATEGORY_OPTIONS } from "@/data/systemLogsMockData";
import type { SystemActivityRecord } from "@/types/systemLogs";

interface ActivityCategoryChartCardProps {
  records: SystemActivityRecord[];
  activeRole: string;
}

export function ActivityCategoryChartCard({
  records,
  activeRole,
}: ActivityCategoryChartCardProps) {
  const categories = ACTIVITY_CATEGORY_OPTIONS.filter((c) => c !== "All");
  const data = categories.map((cat) => ({
    category: cat.replace("Account Status Changes", "Acct Status").replace("Radiologist Reviews", "Rad. Reviews").replace("Report Finalization", "Reports"),
    fullName: cat,
    count: records.filter((r) => r.category === cat).length,
  }));

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Activity Category Overview</CardTitle>
          <CardDescription>
            Distribution of matching demo events across all 9 system audit
            categories ({activeRole === "All" ? "All Roles" : activeRole}).
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-[10.5px]">
          {records.length} Matching Events
        </Badge>
      </CardHeader>

      <CardContent>
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, left: -16, bottom: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#E5E9F2"
              />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 10.5, fill: "#64748B" }}
                axisLine={{ stroke: "#E5E9F2" }}
                tickLine={false}
                interval={0}
                angle={-18}
                textAnchor="end"
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(v: number) => [`${v} events`, "Count"]}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.fullName ?? ""
                }
                cursor={{ fill: "#F1F5F9" }}
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid #E5E9F2",
                  fontSize: "12px",
                }}
              />
              <Bar
                dataKey="count"
                name="Events"
                fill="#2563EB"
                radius={[4, 4, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
