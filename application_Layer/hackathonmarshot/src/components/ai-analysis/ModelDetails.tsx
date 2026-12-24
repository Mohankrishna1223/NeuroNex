import { Cpu } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ModelMetadata } from "@/types/aiAnalysis";

interface ModelDetailsProps {
  model: ModelMetadata;
}

export function ModelDetails({ model }: ModelDetailsProps) {
  const rows = [
    { label: "Model Name", value: model.modelName },
    { label: "Model Version", value: model.modelVersion, mono: true },
    { label: "Analysis Date", value: model.analysisDate },
    { label: "Processing Duration", value: model.processingDuration },
    { label: "MRI Modality", value: model.mriModality },
    {
      label: "Slices Analyzed",
      value: `${model.slicesAnalyzed} slices`,
      mono: true,
    },
    { label: "Analysis Status", value: model.analysisStatus },
  ];

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#2563EB]" />
              Analysis Details
            </CardTitle>
            <CardDescription className="mt-1">
              Static demonstration run metadata.
            </CardDescription>
          </div>
          <Badge variant="secondary" className="text-[10px]">
            Mock
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        <dl className="divide-y divide-[#F1F5F9] text-xs">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 px-5 py-2.5"
            >
              <dt className="text-[#64748B]">{row.label}</dt>
              <dd
                className={
                  row.mono
                    ? "text-right font-mono font-semibold text-[#172033]"
                    : "text-right font-medium text-[#172033]"
                }
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
