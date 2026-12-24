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
import type { AccuracyModelRow } from "@/types/aiAccuracy";

interface ModelAccuracyComparisonTableProps {
  rows: AccuracyModelRow[];
}

export function ModelAccuracyComparisonTable({
  rows,
}: ModelAccuracyComparisonTableProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Model Version Comparison</CardTitle>
          <Badge variant="outline" className="text-[10.5px]">
            Demo Operational Data
          </Badge>
        </div>
        <CardDescription>
          Pipeline reliability by model version. Models without verified
          ground-truth datasets are marked <strong>Not Evaluated</strong> — no
          fabricated accuracy rankings are shown.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Model Name</TableHead>
              <TableHead>Model Version</TableHead>
              <TableHead>Total Prediction Requests</TableHead>
              <TableHead>Successful Processing</TableHead>
              <TableHead>Failed Processing</TableHead>
              <TableHead>Avg. Processing Time</TableHead>
              <TableHead>Validated Accuracy</TableHead>
              <TableHead>Validation Dataset</TableHead>
              <TableHead>Evaluation Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="py-8 text-center text-xs text-[#64748B]"
                >
                  No model versions match the active filters or search query.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.version}>
                  <TableCell className="font-semibold text-[#172033]">
                    {row.modelName}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#2563EB]">
                    {row.version}
                  </TableCell>
                  <TableCell className="tabular-nums font-medium">
                    {row.totalRequests.toLocaleString()}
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
                  <TableCell className="text-xs font-medium text-[#64748B]">
                    {row.validatedAccuracy}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs text-[#475569]">
                    {row.validationDataset}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.evaluationStatus === "Pending Setup"
                          ? "warning"
                          : "secondary"
                      }
                    >
                      {row.evaluationStatus}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
