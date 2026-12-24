import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  FilePenLine,
  HelpCircle,
  Save,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type {
  AiObservationItem,
  AnalysisPlane,
  VerificationStatus,
} from "@/types/aiAnalysis";

interface RadiologistVerificationProps {
  observations: AiObservationItem[];
  onUpdateStatus: (id: string, status: VerificationStatus) => void;
  onSaveNote: (id: string, note: string) => void;
  onInspectSlice: (plane: AnalysisPlane, sliceIndex: number) => void;
}

const STATUS_VARIANT: Record<
  VerificationStatus,
  "warning" | "success" | "danger" | "default"
> = {
  Pending: "warning",
  Accepted: "success",
  Rejected: "danger",
  "Further Review Required": "default",
};

export function RadiologistVerification({
  observations,
  onUpdateStatus,
  onSaveNote,
  onInspectSlice,
}: RadiologistVerificationProps) {
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const acceptedCount = observations.filter(
    (o) => o.verificationStatus === "Accepted"
  ).length;
  const rejectedCount = observations.filter(
    (o) => o.verificationStatus === "Rejected"
  ).length;
  const pendingCount = observations.filter(
    (o) =>
      o.verificationStatus === "Pending" ||
      o.verificationStatus === "Further Review Required"
  ).length;

  const openNoteEditor = (obs: AiObservationItem) => {
    setEditingNoteId(obs.id);
    setNoteDraft(obs.radiologistNote);
  };

  const commitNote = (id: string) => {
    onSaveNote(id, noteDraft.trim());
    setEditingNoteId(null);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#2563EB]" />
              Radiologist Verification
            </CardTitle>
            <CardDescription className="mt-1">
              Independently inspect each MRI slice before accepting or rejecting
              any illustrative AI suggestion.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700">
              {pendingCount} pending
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700">
              {acceptedCount} accepted
            </span>
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-rose-700">
              {rejectedCount} rejected
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="divide-y divide-[#EDF1F7] p-0">
        {observations.map((obs) => {
          const isEditing = editingNoteId === obs.id;
          const planeLabel =
            obs.plane.charAt(0).toUpperCase() + obs.plane.slice(1);

          return (
            <div key={obs.id} className="space-y-3 p-4 sm:px-5">
              <div className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#172033]">
                      {planeLabel} Slice {obs.sliceNumber}
                    </span>
                    <Badge variant={STATUS_VARIANT[obs.verificationStatus]}>
                      {obs.verificationStatus}
                    </Badge>
                    <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10.5px] font-medium text-[#475569]">
                      {obs.category}
                    </span>
                    <span className="font-mono text-[11px] text-[#64748B]">
                      Score: {obs.confidenceScore}% (demo)
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    {obs.description}
                  </p>

                  {obs.radiologistNote && !isEditing && (
                    <div className="mt-1.5 rounded-md border border-blue-200 bg-blue-50/50 px-3 py-1.5 text-xs text-[#1E3A8A]">
                      <span className="font-semibold">Radiologist Note: </span>
                      {obs.radiologistNote}
                      {obs.updatedAt && (
                        <span className="ml-2 text-[10.5px] text-blue-600/80">
                          (saved {obs.updatedAt})
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      onInspectSlice(obs.plane, obs.sliceNumber - 1)
                    }
                    className="h-7 gap-1 px-2 text-[11px]"
                    title="Inspect this slice in the MRI viewer above"
                  >
                    <Eye className="h-3 w-3" />
                    Inspect
                  </Button>

                  <Button
                    type="button"
                    variant={
                      obs.verificationStatus === "Accepted"
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() => onUpdateStatus(obs.id, "Accepted")}
                    className={cn(
                      "h-7 gap-1 px-2.5 text-[11px]",
                      obs.verificationStatus === "Accepted" &&
                        "bg-emerald-600 text-white hover:bg-emerald-700"
                    )}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Accept AI Suggestion
                  </Button>

                  <Button
                    type="button"
                    variant={
                      obs.verificationStatus === "Rejected"
                        ? "destructive"
                        : "outline"
                    }
                    size="sm"
                    onClick={() => onUpdateStatus(obs.id, "Rejected")}
                    className="h-7 gap-1 px-2.5 text-[11px]"
                  >
                    <XCircle className="h-3 w-3" />
                    Reject AI Suggestion
                  </Button>

                  <Button
                    type="button"
                    variant={
                      obs.verificationStatus === "Further Review Required"
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() =>
                      onUpdateStatus(obs.id, "Further Review Required")
                    }
                    className="h-7 gap-1 px-2.5 text-[11px]"
                  >
                    <HelpCircle className="h-3 w-3" />
                    Needs Further Review
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openNoteEditor(obs)}
                    className="h-7 gap-1 px-2.5 text-[11px]"
                  >
                    <FilePenLine className="h-3 w-3" />
                    Add Radiologist Notes
                  </Button>
                </div>
              </div>

              {/* Inline Note Editor */}
              {isEditing && (
                <div className="space-y-2 rounded-lg border border-[#DCE2EC] bg-[#FAFBFD] p-3">
                  <textarea
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    rows={2}
                    placeholder="Record independent radiologist verification notes (saved locally)..."
                    className="w-full rounded-md border border-[#DCE2EC] bg-white p-2 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingNoteId(null)}
                      className="h-7 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => commitNote(obs.id)}
                      className="h-7 gap-1 text-xs"
                    >
                      <Save className="h-3 w-3" />
                      Save Note
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
