import { Calendar, Eye, Layers, Scan } from "lucide-react";
import mriAxialFlair from "@/assets/mri-axial-flair.jpg";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn, formatClinicalDate } from "@/lib/utils";
import type { MriScanRecord } from "@/types/dashboard";

interface MriPreviewCardProps {
  scan: MriScanRecord;
  onViewScan: (scan: MriScanRecord) => void;
}

export function MriPreviewCard({ scan, onViewScan }: MriPreviewCardProps) {
  const isT1cVariant = scan.imageVariant === "t1c";

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>MRI Preview</CardTitle>
            <CardDescription className="mt-1">
              Selected series · {scan.scanType}
            </CardDescription>
          </div>
          <Badge
            variant={
              scan.reviewStatus === "Pending"
                ? "warning"
                : scan.reviewStatus === "In Review"
                  ? "default"
                  : "success"
            }
          >
            {scan.reviewStatus}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        {/* Clinical DICOM-style grayscale canvas */}
        <div className="relative overflow-hidden rounded-lg border border-[#1E293B] bg-black">
          <div className="aspect-square max-h-[280px] w-full overflow-hidden bg-black">
            <img
              src={mriAxialFlair}
              alt={`Grayscale axial brain MRI scan for ${scan.scanId}`}
              className={cn(
                "h-full w-full object-contain transition-all duration-200",
                isT1cVariant
                  ? "brightness-[1.06] contrast-[1.18] grayscale"
                  : "brightness-[1.0] contrast-[1.05] grayscale"
              )}
            />
          </div>

          {/* Subtle radiological orientation labels */}
          <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 font-mono text-[10px] font-medium tracking-widest text-slate-400">
            A
          </span>
          <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-mono text-[10px] font-medium tracking-widest text-slate-400">
            P
          </span>
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-medium text-slate-400">
            R
          </span>
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[10px] font-medium text-slate-400">
            L
          </span>

          {/* Minimal clinical corner readouts */}
          <div className="pointer-events-none absolute left-2.5 top-2 font-mono text-[10px] leading-tight text-slate-300/90">
            <p>{scan.modalityFieldStrength} MRI</p>
            <p className="text-slate-400">
              Slice {Math.ceil(scan.sliceCount / 2)}/{scan.sliceCount}
            </p>
          </div>
          <div className="pointer-events-none absolute bottom-2 right-2.5 text-right font-mono text-[10px] leading-tight text-slate-400">
            <p>W: 1240</p>
            <p>L: 610</p>
          </div>
        </div>

        {/* Metadata Grid */}
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] p-3 text-xs">
          <div>
            <dt className="text-[11px] font-medium text-[#64748B]">
              Patient ID
            </dt>
            <dd className="mt-0.5 font-mono font-semibold text-[#172033]">
              {scan.patientId}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-[#64748B]">Scan ID</dt>
            <dd className="mt-0.5 font-mono font-semibold text-[#2563EB]">
              {scan.scanId}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
              <Calendar className="h-3 w-3" />
              Scan Date
            </dt>
            <dd className="mt-0.5 font-medium tabular-nums text-[#172033]">
              {formatClinicalDate(scan.scanDate)}
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
              <Layers className="h-3 w-3" />
              Flagged Slices
            </dt>
            <dd
              className={cn(
                "mt-0.5 font-semibold tabular-nums",
                scan.flaggedSlices > 0 ? "text-rose-600" : "text-emerald-700"
              )}
            >
              {scan.flaggedSlices} / {scan.sliceCount}
            </dd>
          </div>
        </dl>

        {/* Short AI Preview Note */}
        <p className="line-clamp-2 text-xs leading-relaxed text-[#5B6B82]">
          <span className="font-semibold text-[#172033]">Note: </span>
          {scan.aiSummary}
        </p>

        <Button onClick={() => onViewScan(scan)} className="mt-auto w-full">
          <Eye className="h-4 w-4" />
          View Scan
        </Button>

        <p className="flex items-center justify-center gap-1.5 text-[10px] text-[#94A3B8]">
          <Scan className="h-3 w-3" />
          Sample grayscale axial preview · Non-diagnostic demo
        </p>
      </CardContent>
    </Card>
  );
}
