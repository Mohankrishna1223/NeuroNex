import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FilePenLine,
  FileText,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MriReviewState, ReviewDraftNote } from "@/types/mri";

interface ReviewActionsProps {
  scanId: string;
  reviewStatus: MriReviewState;
  draftNote: ReviewDraftNote;
  onUpdateDraftNote: (text: string) => void;
  onSaveDraft: (text: string) => void;
  onMarkReviewed: () => void;
  onProceedToReport: () => void;
}

export function ReviewActions({
  scanId,
  reviewStatus,
  draftNote,
  onUpdateDraftNote,
  onSaveDraft,
  onMarkReviewed,
  onProceedToReport,
}: ReviewActionsProps) {
  const [notesOpen, setNotesOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [localText, setLocalText] = useState(draftNote.text);

  useEffect(() => {
    setLocalText(draftNote.text);
  }, [draftNote.text, notesOpen]);

  const isReviewed = reviewStatus === "Reviewed";

  return (
    <>
      <div className="flex flex-col gap-3 rounded-xl border border-[#E5E9F2] bg-white p-4 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-[#64748B]">
          <p className="font-semibold text-[#172033]">Radiologist Actions</p>
          <p className="mt-0.5">
            {draftNote.savedAt
              ? `Draft saved locally at ${draftNote.savedAt}`
              : "Changes are saved in frontend demo state only."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setNotesOpen(true)}
            className="gap-1.5"
          >
            <FilePenLine className="h-3.5 w-3.5" />
            Add Notes
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSaveDraft(localText)}
            className="gap-1.5"
          >
            <Save className="h-3.5 w-3.5" />
            Save Review Draft
          </Button>

          <Button
            type="button"
            variant={isReviewed ? "secondary" : "default"}
            size="sm"
            disabled={isReviewed}
            onClick={() => setConfirmOpen(true)}
            className="gap-1.5"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isReviewed ? "Reviewed" : "Mark as Reviewed"}
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={onProceedToReport}
            className="gap-1.5 bg-[#101D35] text-white hover:bg-[#1B2C4D]"
          >
            <FileText className="h-3.5 w-3.5" />
            Proceed to Write Report
          </Button>
        </div>
      </div>

      {/* Add Notes Modal */}
      <Dialog open={notesOpen} onOpenChange={setNotesOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <FilePenLine className="h-4 w-4 text-[#2563EB]" />
              Review Notes — {scanId}
            </DialogTitle>
            <DialogDescription>
              Draft preliminary reading observations in local browser state.
            </DialogDescription>
          </DialogHeader>

          <textarea
            value={localText}
            onChange={(e) => {
              setLocalText(e.target.value);
              onUpdateDraftNote(e.target.value);
            }}
            rows={6}
            placeholder="Enter sample review notes or observations..."
            className="w-full rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] p-3 text-sm text-[#172033] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNotesOpen(false)}
            >
              Close
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onSaveDraft(localText);
                setNotesOpen(false);
              }}
              className="gap-1.5"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft Note
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog before marking scan reviewed */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base">
              Confirm Review Completion
            </DialogTitle>
            <DialogDescription className="pt-1 leading-relaxed">
              Mark scan <strong className="font-mono text-[#172033]">{scanId}</strong>{" "}
              as <strong className="text-[#172033]">Reviewed</strong>? This
              updates local frontend state only and does not finalize a clinical
              report.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                onMarkReviewed();
                setConfirmOpen(false);
              }}
              className="gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Confirm &amp; Mark Reviewed
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
