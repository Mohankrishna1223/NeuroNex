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
import type {
  RadiologistAccountStatus,
  RadiologistRecord,
} from "@/types/radiologists";

interface RadiologistStatusDialogProps {
  radiologist: RadiologistRecord | null;
  targetStatus: RadiologistAccountStatus | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function RadiologistStatusDialog({
  radiologist,
  targetStatus,
  onCancel,
  onConfirm,
}: RadiologistStatusDialogProps) {
  const isDeactivating = targetStatus === "Inactive";

  return (
    <Dialog
      open={Boolean(radiologist && targetStatus)}
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <DialogContent className="sm:max-w-[460px]">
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
                  ? "Deactivate Radiologist Account?"
                  : "Activate Radiologist Account?"}
              </DialogTitle>
              <DialogDescription className="mt-1 leading-relaxed">
                {radiologist && isDeactivating && (
                  <>
                    Setting{" "}
                    <strong className="text-[#172033]">
                      {radiologist.fullName} ({radiologist.radiologistId})
                    </strong>{" "}
                    to Inactive prevents new scan assignments in this demo
                    interface. All previous scan history and reports remain
                    visible.
                  </>
                )}
                {radiologist && !isDeactivating && (
                  <>
                    Activating{" "}
                    <strong className="text-[#172033]">
                      {radiologist.fullName} ({radiologist.radiologistId})
                    </strong>{" "}
                    restores eligibility for radiologist scan assignment queues
                    (demo state only).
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
