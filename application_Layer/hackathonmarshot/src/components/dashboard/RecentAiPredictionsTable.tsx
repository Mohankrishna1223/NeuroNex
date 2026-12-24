import { useState } from "react";
import { Eye, ExternalLink, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AiPredictionRecord, ProcessingStatus } from "@/types/admin";

interface RecentAiPredictionsTableProps {
  records: AiPredictionRecord[];
  globalSearch: string;
}

const STATUS_BADGE: Record<
  ProcessingStatus,
  "success" | "default" | "warning" | "danger"
> = {
  Successful: "success",
  Processing: "default",
  Pending: "warning",
  Failed: "danger",
};

export function RecentAiPredictionsTable({
  records,
  globalSearch,
}: RecentAiPredictionsTableProps) {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<AiPredictionRecord | null>(null);

  const query = globalSearch.trim().toLowerCase();
  const filtered = query
    ? records.filter(
        (r) =>
          r.predictionId.toLowerCase().includes(query) ||
          r.scanId.toLowerCase().includes(query) ||
          r.modelVersion.toLowerCase().includes(query) ||
          r.processingStatus.toLowerCase().includes(query)
      )
    : records;

  return (
    <>
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle>Recent AI Prediction Activity</CardTitle>
              <Badge variant="warning" className="text-[10.5px]">
                Demo Data Only
              </Badge>
            </div>
            <CardDescription>
              Latest pipeline execution logs. Sample outputs are not real
              clinical findings.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/admin/ai-prediction-logs")}
          >
            View All Logs
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Prediction ID</TableHead>
                <TableHead>Scan ID</TableHead>
                <TableHead>Model Version</TableHead>
                <TableHead>Prediction Date</TableHead>
                <TableHead>Processing Duration</TableHead>
                <TableHead>Confidence Score</TableHead>
                <TableHead>Processing Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="py-8 text-center text-xs text-[#64748B]"
                  >
                    No prediction records match &ldquo;{globalSearch}&rdquo;.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((row) => (
                  <TableRow key={row.predictionId}>
                    <TableCell className="font-mono text-xs font-semibold text-[#172033]">
                      {row.predictionId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#2563EB]">
                      {row.scanId}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#475569]">
                      {row.modelVersion}
                    </TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                      {row.predictionDate}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs text-[#475569]">
                      {row.processingDuration}
                    </TableCell>
                    <TableCell className="tabular-nums text-xs font-medium text-[#172033]">
                      {row.confidenceScore !== null
                        ? `${row.confidenceScore.toFixed(1)}%`
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={STATUS_BADGE[row.processingStatus]}>
                        {row.processingStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(row)}
                          className="h-7 px-2.5 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Details
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            navigate("/admin/scan-management", {
                              state: { scanId: row.scanId },
                            })
                          }
                          className="h-7 px-2 text-xs text-[#2563EB] hover:bg-blue-50 hover:text-[#1D4ED8]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View Scan
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Prediction Details Modal */}
      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>AI Prediction Execution Details</DialogTitle>
            <DialogDescription>
              Technical pipeline metadata for demonstration record{" "}
              <span className="font-mono font-semibold text-[#172033]">
                {selected?.predictionId}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Demo data only. This output does not represent a clinical
                  finding or diagnostic accuracy metric.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <DetailItem label="Prediction ID" value={selected.predictionId} mono />
                <DetailItem label="Scan ID" value={selected.scanId} mono />
                <DetailItem label="Model Version" value={selected.modelVersion} mono />
                <DetailItem label="Modality" value={selected.inputModality} />
                <DetailItem label="Prediction Date" value={selected.predictionDate} />
                <DetailItem
                  label="Processing Duration"
                  value={selected.processingDuration}
                />
                <DetailItem
                  label="Confidence Score"
                  value={
                    selected.confidenceScore !== null
                      ? `${selected.confidenceScore.toFixed(1)}%`
                      : "N/A"
                  }
                />
                <DetailItem label="Compute Node" value={selected.computeNode} mono />
              </div>

              <div className="rounded-lg border border-[#E5E9F2] bg-[#F8FAFC] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Pipeline Log Note
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                  {selected.pipelineNote}
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            {selected && (
              <Button
                variant="outline"
                onClick={() => {
                  const scanId = selected.scanId;
                  setSelected(null);
                  navigate("/admin/scan-management", { state: { scanId } });
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Scan Record
              </Button>
            )}
            <Button onClick={() => setSelected(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function DetailItem({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-white px-3 py-2">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p
        className={`mt-0.5 font-semibold text-[#172033] ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
