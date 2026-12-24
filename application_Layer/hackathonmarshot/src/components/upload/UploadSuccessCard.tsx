import {
  CheckCircle2,
  Copy,
  Eye,
  History,
  UploadCloud,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { LabUploadRecord } from "@/types/labsUpload";

interface UploadSuccessCardProps {
  record: LabUploadRecord;
  onCopyScanId: (scanId: string) => void;
  onViewDetails: (record: LabUploadRecord) => void;
  onUploadAnother: () => void;
}

export function UploadSuccessCard({
  record,
  onCopyScanId,
  onViewDetails,
  onUploadAnother,
}: UploadSuccessCardProps) {
  const navigate = useNavigate();

  return (
    <Card className="p-6 sm:p-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <h3 className="mt-4 text-xl font-bold text-[#172033]">
          MRI Scan Uploaded Successfully.
        </h3>
        <p className="mt-1 text-xs text-[#5B6B82]">
          Frontend demonstration only — files were not sent to any external
          server or real AI model.
        </p>

        {/* Details Grid */}
        <div className="mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">
          <StatTile label="Generated Scan ID" value={record.scanId} mono blue />
          <StatTile label="Patient ID" value={record.patientId} mono />
          <StatTile label="Upload Timestamp" value={record.uploadDateTime} />
          <StatTile label="Number of Files" value={`${record.fileCount} file(s)`} />
          <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3.5 py-2.5">
            <p className="text-[11px] text-[#64748B]">Upload Status</p>
            <div className="mt-1">
              <Badge variant="success">{record.status}</Badge>
            </div>
          </div>
          <div className="rounded-lg border border-blue-200 bg-blue-50/70 px-3.5 py-2.5">
            <p className="text-[11px] text-[#1E3A8A]">Next Workflow Stage</p>
            <p className="mt-0.5 text-xs font-bold text-[#2563EB]">
              {record.nextStage}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCopyScanId(record.scanId)}
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Scan ID
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetails(record)}
          >
            <Eye className="h-3.5 w-3.5" />
            View Scan Details
          </Button>
          <Button size="sm" onClick={onUploadAnother}>
            <UploadCloud className="h-3.5 w-3.5" />
            Upload Another Scan
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate("/labs/scan-history")}
          >
            <History className="h-3.5 w-3.5" />
            Go to Scan History
          </Button>
        </div>
      </div>
    </Card>
  );
}

function StatTile({
  label,
  value,
  mono,
  blue,
}: {
  label: string;
  value: string;
  mono?: boolean;
  blue?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3.5 py-2.5">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p
        className={`mt-0.5 text-xs font-bold ${blue ? "text-[#2563EB]" : "text-[#172033]"} ${mono ? "font-mono" : ""}`}
      >
        {value}
      </p>
    </div>
  );
}
