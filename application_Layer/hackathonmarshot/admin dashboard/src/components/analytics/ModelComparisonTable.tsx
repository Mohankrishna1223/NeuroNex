import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { ModelComparisonRow } from "@/types/aiAnalytics";

interface ModelComparisonTableProps {
  rows: ModelComparisonRow[];
}

const STATUS_VARIANT: Record<
  ModelComparisonRow["status"],
  "success" | "default" | "secondary"
> = {
  Active: "success",
  Previous: "default",
  Deprecated: "secondary",
};

export function ModelComparisonTable({ rows }: ModelComparisonTableProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Model Version Operational Comparison</CardTitle>
            <Badge variant="outline" className="text-[10.5px]">
              Demo Telemetry
            </Badge>
          </div>
          <CardDescription>
            Operational throughput, latency, and raw confidence across deployed
            model versions. This is not a clinical accuracy comparison.
          </CardDescription>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-[11px] font-medium text-[#1E3A8A]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
          Processing metrics only
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Model Name</TableHead>
              <TableHead>Model Version</TableHead>
              <TableHead>Total Predictions</TableHead>
              <TableHead>Successful Processing</TableHead>
              <TableHead>Failed Processing</TableHead>
              <TableHead>Avg. Processing Time</TableHead>
              <TableHead>Avg. Confidence Score</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.version}>
                <TableCell className="font-semibold text-[#172033]">
                  {row.modelName}
                </TableCell>
                <TableCell className="font-mono text-xs text-[#2563EB]">
                  {row.version}
                </TableCell>
                <TableCell className="tabular-nums font-medium">
                  {row.totalPredictions.toLocaleString()}
                </TableCell>
                <TableCell className="tabular-nums text-emerald-700">
                  {row.successfulProcessing.toLocaleString()}
                </TableCell>
                <TableCell className="tabular-nums text-rose-700">
                  {row.failedProcessing.toLocaleString()}
                </TableCell>
                <TableCell className="tabular-nums text-[#475569]">
                  {row.avgProcessingTimeSec.toFixed(1)}s
                </TableCell>
                <TableCell className="tabular-nums font-medium text-[#172033]">
                  {row.avgConfidenceScore.toFixed(1)}%
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_VARIANT[row.status]}>
                    {row.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
