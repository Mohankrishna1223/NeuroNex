import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LabRecord } from "@/types/labs";

interface LabStatusConfirmDialogProps {
  lab: LabRecord | null;
  targetStatus: "Active" | "Inactive" | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LabStatusConfirmDialog({
  lab,
  targetStatus,
  onCancel,
  onConfirm,
}: LabStatusConfirmDialogProps) {
  const isDeactivating = targetStatus === "Inactive";

  return (
    <Dialog
      open={Boolean(lab && targetStatus)}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                isDeactivating
                  ? "bg-amber-50 text-amber-600"
                  : "bg-emerald-50 text-emerald-600"
              }`}
            >
              {isDeactivating ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <CheckCircle2 className="h-5 w-5" />
              )}
            </div>
            <div>
              <DialogTitle>
                {isDeactivating
                  ? "Deactivate Lab Account?"
                  : "Activate Lab Account?"}
              </DialogTitle>
              <DialogDescription className="mt-1">
                {lab && (
                  <>
                    You are about to set{" "}
                    <strong className="text-[#172033]">
                      {lab.labName} ({lab.labId})
                    </strong>{" "}
                    to <strong>{targetStatus}</strong> in local demo state. No
                    real authentication permissions are changed.
                  </>
                )}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <DialogFooter className="gap-2 pt-2 sm:gap-0">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            variant={isDeactivating ? "destructive" : "default"}
            onClick={onConfirm}
          >
            {isDeactivating ? "Confirm Deactivate" : "Confirm Activate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
