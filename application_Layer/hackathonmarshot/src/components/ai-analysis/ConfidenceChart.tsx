import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AnalysisPlaneData } from "@/types/aiAnalysis";

interface ConfidenceChartProps {
  planeData: AnalysisPlaneData;
}

export function ConfidenceChart({ planeData }: ConfidenceChartProps) {
  const slicePoints = planeData.slices.map((s) => ({
    slice: `S${s.sliceNumber}`,
    sliceNumber: s.sliceNumber,
    confidence: s.confidenceScore,
    isFlagged: s.isFlagged,
  }));

  const distribution = [
    {
      range: "0–50%",
      count: planeData.slices.filter((s) => s.confidenceScore < 50).length,
      color: "#94A3B8",
    },
    {
      range: "50–70%",
      count: planeData.slices.filter(
        (s) => s.confidenceScore >= 50 && s.confidenceScore < 70
      ).length,
      color: "#2563EB",
    },
    {
      range: "70–85%",
      count: planeData.slices.filter(
        (s) => s.confidenceScore >= 70 && s.confidenceScore < 85
      ).length,
      color: "#D97706",
    },
    {
      range: "85–100%",
      count: planeData.slices.filter((s) => s.confidenceScore >= 85).length,
      color: "#DC2626",
    },
  ];

  const flaggedPoints = slicePoints.filter((p) => p.isFlagged);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>
              Confidence Score Visualization ({planeData.label})
            </CardTitle>
            <CardDescription className="mt-1">
              Slice-wise model output scores with sample flagged slice markers.
            </CardDescription>
          </div>
          <Badge variant="outline" className="font-mono text-[10px]">
            Illustrative Data
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Line Chart: Slice-wise confidence */}
          <div className="lg:col-span-8">
            <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              <span>Slice-Wise Model Confidence (%)</span>
              <span className="inline-flex items-center gap-1.5 font-normal normal-case text-[#64748B]">
                <span className="h-2 w-2 rounded-full bg-rose-600" />
                Flagged slice marker
              </span>
            </div>
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={slicePoints}
                  margin={{ top: 10, right: 16, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#EDF1F7" />
                  <XAxis
                    dataKey="slice"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={{ stroke: "#E5E9F2" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E5E9F2",
                      fontSize: "12px",
                      color: "#172033",
                    }}
                    formatter={(value: number) => [
                      `${value}% (illustrative)`,
                      "Confidence",
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="confidence"
                    stroke="#2563EB"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#2563EB", strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                  {flaggedPoints.map((pt) => (
                    <ReferenceDot
                      key={pt.slice}
                      x={pt.slice}
                      y={pt.confidence}
                      r={5}
                      fill="#DC2626"
                      stroke="#FFFFFF"
                      strokeWidth={1.5}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart: Confidence distribution */}
          <div className="lg:col-span-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Score Distribution
            </p>
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={distribution}
                  margin={{ top: 10, right: 8, left: -24, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#EDF1F7"
                  />
                  <XAxis
                    dataKey="range"
                    tick={{ fontSize: 10.5, fill: "#64748B" }}
                    axisLine={{ stroke: "#E5E9F2" }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F5F7FA" }}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E5E9F2",
                      fontSize: "12px",
                    }}
                    formatter={(value: number) => [`${value} slices`, "Count"]}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={36}>
                    {distribution.map((entry) => (
                      <Cell key={entry.range} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Mandatory Explanation Note */}
        <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-2.5 text-xs text-[#1E3A8A]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <p className="leading-relaxed">
            Model confidence represents the model&apos;s estimated confidence in
            its output. It does not represent diagnostic certainty. All charts
            shown use illustrative static demonstration data.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
