import { ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ModelAccuracyEvaluationCardProps {
  selectedModelVersion: string;
  selectedDataset: string;
}

export function ModelAccuracyEvaluationCard({
  selectedModelVersion,
  selectedDataset,
}: ModelAccuracyEvaluationCardProps) {
  const fields = [
    { label: "Accuracy", value: "Not Available" },
    { label: "Precision", value: "Not Available" },
    { label: "Recall", value: "Not Available" },
    { label: "F1 Score", value: "Not Available" },
    { label: "Sensitivity", value: "Not Available" },
    { label: "Specificity", value: "Not Available" },
    { label: "Validation Sample Count", value: "0" },
    {
      label: "Evaluation Dataset Name",
      value: selectedDataset === "All" ? "None Supplied" : selectedDataset,
    },
    { label: "Ground-Truth Source", value: "Not Available" },
    {
      label: "Model Version",
      value:
        selectedModelVersion === "All"
          ? "All Versions (Un-evaluated)"
          : selectedModelVersion,
    },
    { label: "Evaluation Date", value: "Not Available" },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Model Accuracy Evaluation</CardTitle>
            <Badge variant="secondary">Not Evaluated</Badge>
          </div>
          <CardDescription>
            Reserved for validated clinical evaluation metrics verified against
            expert-annotated ground truth.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-700">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          <p>
            <strong>Clinical accuracy metrics require comparison against expert-verified ground-truth data.</strong>{" "}
            Because no validated ground-truth dataset is currently supplied, all
            clinical evaluation metrics remain marked{" "}
            <strong>Not Available</strong> rather than displaying fabricated
            values.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {fields.map((field) => (
            <div
              key={field.label}
              className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5"
            >
              <p className="text-[11px] font-medium text-[#64748B]">
                {field.label}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#475569]">
                {field.value}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
