import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, UserPlus } from "lucide-react";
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
import { cn } from "@/lib/utils";
import type {
  AssignableRadiologist,
  ManagedScanRecord,
  ScanPriority,
} from "@/types/scanManagement";

interface AssignRadiologistDialogProps {
  scan: ManagedScanRecord | null;
  radiologists: AssignableRadiologist[];
  onClose: () => void;
  onAssign: (
    scanId: string,
    radiologist: AssignableRadiologist,
    priority: ScanPriority,
    notes: string
  ) => void;
}

const PRIORITIES: ScanPriority[] = ["Low", "Medium", "High", "Urgent"];

export function AssignRadiologistDialog({
  scan,
  radiologists,
  onClose,
  onAssign,
}: AssignRadiologistDialogProps) {
  const [selectedRadId, setSelectedRadId] = useState<string>("");
  const [priority, setPriority] = useState<ScanPriority>("Medium");
  const [notes, setNotes] = useState("");
  const [confirmStep, setConfirmStep] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (scan) {
      setSelectedRadId(scan.radiologistId ?? "");
      setPriority(scan.priority);
      setNotes(scan.assignmentNotes ?? "");
      setConfirmStep(false);
      setError(null);
    }
  }, [scan]);

  const selectedRad = radiologists.find(
    (r) => r.radiologistId === selectedRadId
  );

  const handleProceed = () => {
    if (!selectedRad) {
      setError("Please select an active radiologist.");
      return;
    }
    if (selectedRad.accountStatus !== "Active") {
      setError("Inactive radiologists cannot receive new assignments.");
      return;
    }
    setError(null);
    setConfirmStep(true);
  };

  const handleConfirm = () => {
    if (!scan || !selectedRad) return;
    onAssign(scan.scanId, selectedRad, priority, notes.trim());
  };

  return (
    <Dialog
      open={Boolean(scan)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-[#2563EB]" />
            Assign Radiologist
          </DialogTitle>
          <DialogDescription>
            {scan && (
              <>
                Route scan{" "}
                <span className="font-mono font-semibold text-[#172033]">
                  {scan.scanId}
                </span>{" "}
                ({scan.patientId}) to an active specialist. Demo state only.
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        {scan && !confirmStep && (
          <div className="space-y-4">
            {/* Available Radiologists List */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-[#334155]">
                Select Radiologist <span className="text-rose-500">*</span>
              </p>
              <div className="max-h-56 space-y-1.5 overflow-y-auto rounded-xl border border-[#E5E9F2] p-2">
                {radiologists.map((rad) => {
                  const isInactive = rad.accountStatus === "Inactive";
                  const isSelected = rad.radiologistId === selectedRadId;
                  return (
                    <button
                      key={rad.radiologistId}
                      type="button"
                      disabled={isInactive}
                      onClick={() => {
                        setSelectedRadId(rad.radiologistId);
                        setError(null);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                        isInactive
                          ? "cursor-not-allowed border-[#EDF1F7] bg-slate-50 opacity-60"
                          : isSelected
                            ? "border-[#2563EB] bg-blue-50/70"
                            : "border-transparent hover:border-[#DCE2EC] hover:bg-[#F8FAFC]"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#172033]">
                          {rad.fullName}{" "}
                          <span className="font-mono text-[10.5px] font-normal text-[#64748B]">
                            ({rad.radiologistId})
                          </span>
                        </p>
                        <p className="text-[11px] text-[#5B6B82]">
                          {rad.specialization}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="tabular-nums text-[11px] font-medium text-[#475569]">
                          {rad.currentWorkload} open
                        </span>
                        <Badge
                          variant={isInactive ? "secondary" : "success"}
                          className="text-[10px]"
                        >
                          {isInactive ? "Unavailable" : "Active"}
                        </Badge>
                      </div>
                    </button>
                  );
                })}
              </div>
              {error && (
                <p
                  role="alert"
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-600"
                >
                  <AlertCircle className="h-3.5 w-3.5" />
                  {error}
                </p>
              )}
            </div>

            {/* Priority & Notes */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#334155]">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as ScanPriority)}
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[#334155]">
                Assignment Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add routing context (do not enter clinical diagnosis)..."
                className="w-full rounded-lg border border-[#DCE2EC] bg-white px-3 py-2 text-xs text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>
          </div>
        )}

        {/* Confirmation Step */}
        {scan && confirmStep && selectedRad && (
          <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-[#1E3A8A]">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              <div>
                <p className="font-semibold">Confirm Radiologist Assignment</p>
                <p className="mt-1 leading-relaxed">
                  Assign{" "}
                  <strong className="font-mono">{scan.scanId}</strong> to{" "}
                  <strong>
                    {selectedRad.fullName} ({selectedRad.radiologistId})
                  </strong>{" "}
                  with <strong>{priority}</strong> priority? Review status will
                  update to <strong>Assigned</strong>.
                </p>
              </div>
            </div>
            {notes.trim() && (
              <p className="border-t border-blue-200 pt-2 text-[11.5px]">
                <strong>Notes:</strong> {notes.trim()}
              </p>
            )}
          </div>
        )}

        <DialogFooter className="gap-2 pt-2 sm:gap-0">
          {!confirmStep ? (
            <>
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleProceed}>Review Assignment</Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => setConfirmStep(false)}
              >
                Back
              </Button>
              <Button onClick={handleConfirm}>Confirm Assignment</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
