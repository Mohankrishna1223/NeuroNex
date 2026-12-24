import { FileCheck2, ImageOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ScanHistoryItem } from "@/data/scanHistoryMockData";

interface MriFilesPreviewDialogProps {
  item: ScanHistoryItem | null;
  onClose: () => void;
}

export function MriFilesPreviewDialog({
  item,
  onClose,
}: MriFilesPreviewDialogProps) {
  return (
    <Dialog
      open={Boolean(item)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            MRI Files Preview —{" "}
            <span className="font-mono text-[#2563EB]">{item?.scanId}</span>
          </DialogTitle>
          <DialogDescription>
            Local demonstration asset metadata only. No real patient images are
            displayed here.
          </DialogDescription>
        </DialogHeader>

        {item && (
          <div className="space-y-4">
            {/* Professional Empty State — no unrelated placeholder image used */}
            <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-200/80 text-slate-500">
                <ImageOff className="h-6 w-6" />
              </div>
              <p className="mt-3 text-xs font-semibold text-[#334155]">
                No Local Demo MRI Slice Image Attached
              </p>
              <p className="mx-auto mt-1 max-w-sm text-[11px] text-[#64748B]">
                Only genuine MRI assets are permitted in preview mode. Files
                uploaded in this session are tracked as metadata only.
              </p>
              <Badge variant="outline" className="mt-3 text-[10px]">
                Demo Asset Status
              </Badge>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                File Metadata ({item.fileCount} slices · {item.totalSizeDisplay})
              </p>
              <ul className="divide-y divide-[#EDF1F7] rounded-lg border border-[#E5E9F2]">
                {item.fileNames.map((name) => (
                  <li
                    key={name}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2 font-mono text-[#172033]">
                      <FileCheck2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span className="truncate">{name}</span>
                    </span>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      {item.fileFormats[0]}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button size="sm" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
