import { Database, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { EvaluationDatasetMeta } from "@/types/aiAccuracy";

interface EvaluationDatasetSectionProps {
  datasets: EvaluationDatasetMeta[];
}

export function EvaluationDatasetSection({
  datasets,
}: EvaluationDatasetSectionProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Evaluation Dataset Information</CardTitle>
          <Badge variant="outline" className="text-[10.5px]">
            Illustrative Metadata Only
          </Badge>
        </div>
        <CardDescription>
          Status of reference ground-truth evaluation cohorts. No real patient
          validation dataset exists in this demo environment.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {datasets.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#CBD5E1] py-8 text-center text-xs text-[#64748B]">
            No evaluation dataset placeholders match the active filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {datasets.map((ds) => (
              <div
                key={ds.id}
                className="rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-slate-600">
                      <Database className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#172033]">
                        {ds.datasetName}
                      </p>
                      <p className="mt-0.5 text-[11px] font-mono text-[#2563EB]">
                        Target model: {ds.modelVersionEvaluated}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      ds.evaluationStatus === "Pending Setup"
                        ? "warning"
                        : "secondary"
                    }
                  >
                    {ds.evaluationStatus}
                  </Badge>
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-lg border border-[#E5E9F2] bg-white px-3 py-2">
                    <p className="text-[11px] text-[#64748B]">
                      Validation Samples
                    </p>
                    <p className="tabular-nums mt-0.5 font-semibold text-[#172033]">
                      {ds.validationSamples}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E5E9F2] bg-white px-3 py-2">
                    <p className="text-[11px] text-[#64748B]">
                      Ground-Truth Availability
                    </p>
                    <p className="mt-0.5 font-semibold text-[#475569]">
                      {ds.groundTruthAvailability}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E5E9F2] bg-white px-3 py-2">
                    <p className="text-[11px] text-[#64748B]">
                      Expert Verification
                    </p>
                    <p className="mt-0.5 font-semibold text-[#475569]">
                      {ds.expertVerificationStatus}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E5E9F2] bg-white px-3 py-2">
                    <p className="text-[11px] text-[#64748B]">Evaluation Date</p>
                    <p className="mt-0.5 font-semibold text-[#475569]">
                      {ds.evaluationDate}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-[#5B6B82]">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span>{ds.notes}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
