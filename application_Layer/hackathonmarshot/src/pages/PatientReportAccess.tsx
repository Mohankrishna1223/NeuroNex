import { useEffect, useState } from "react";
import {
  AlertCircle,
  Brain,
  Calendar,
  CheckCircle2,
  Clock,
  FileEdit,
  Hash,
  Lock,
  ShieldCheck,
  X,
} from "lucide-react";
import { PatientReportViewer } from "@/components/patient-report/PatientReportViewer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  DEMO_ACCESS_HINTS,
  DEMO_PATIENT_REPORTS,
  type PatientReportRecord,
} from "@/data/patientReportMockData";

type StatusNotice =
  | { kind: "error"; message: string }
  | { kind: "pending"; message: string }
  | { kind: "draft"; message: string }
  | null;

export default function PatientReportAccess() {
  const [scanId, setScanId] = useState("");
  const [dob, setDob] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    scanId?: string;
    dob?: string;
  }>({});
  const [statusNotice, setStatusNotice] = useState<StatusNotice>(null);
  const [verifiedReport, setVerifiedReport] =
    useState<PatientReportRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusNotice(null);

    const trimmedScanId = scanId.trim().toUpperCase();
    const nextErrors: { scanId?: string; dob?: string } = {};

    if (!trimmedScanId) {
      nextErrors.scanId = "Scan ID is required.";
    }
    if (!dob) {
      nextErrors.dob = "Registered date of birth is required for verification.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // Never reveal whether Scan ID or DOB existed on failed verification
    const match = DEMO_PATIENT_REPORTS.find(
      (r) =>
        r.scanId.toUpperCase() === trimmedScanId && r.verificationDob === dob
    );

    if (!match) {
      setStatusNotice({
        kind: "error",
        message: "No matching report was found.",
      });
      return;
    }

    if (match.reportStatus === "Pending Review") {
      setStatusNotice({
        kind: "pending",
        message: "Your report is not ready yet.",
      });
      return;
    }

    if (match.reportStatus === "Draft") {
      setStatusNotice({
        kind: "draft",
        message: "Your report is currently being prepared.",
      });
      return;
    }

    setVerifiedReport(match);
  };

  const handleClearAndExit = () => {
    setVerifiedReport(null);
    setScanId("");
    setDob("");
    setFieldErrors({});
    setStatusNotice(null);
  };

  const handleCopyScanId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setToastMsg(`Copied ${id} to clipboard.`);
    } catch {
      setToastMsg(`Scan ID: ${id}`);
    }
  };

  if (verifiedReport) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] text-[#172033]">
        {toastMsg && (
          <div
            role="status"
            className="no-print fixed right-4 top-4 z-50 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{toastMsg}</span>
            <button
              type="button"
              onClick={() => setToastMsg(null)}
              aria-label="Dismiss message"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
        <PatientReportViewer
          report={verifiedReport}
          onCopyScanId={handleCopyScanId}
          onBackToSearch={() => {
            setVerifiedReport(null);
            setStatusNotice(null);
          }}
          onExit={handleClearAndExit}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F5F7FA] px-4 py-10 text-[#172033]">
      <div className="w-full max-w-[480px] space-y-4">
        {/* Portal Card */}
        <Card className="overflow-hidden border-[#E5E9F2] bg-white shadow-md">
          <div className="border-b border-[#E5E9F2] bg-[#101D35] px-6 py-5 text-center text-white">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB]">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <p className="mt-2.5 text-sm font-semibold tracking-tight text-slate-200">
              Brain MRI Review Assistant
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-white">
              Access Your MRI Report
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              Enter your Scan ID and complete verification to securely access
              your finalized MRI report.
            </p>
          </div>

          <div className="p-6 sm:p-7">
            <form onSubmit={handleVerify} className="space-y-4" noValidate>
              {/* Scan ID */}
              <div className="space-y-1.5">
                <label
                  htmlFor="patient-scan-id"
                  className="block text-xs font-semibold text-[#172033]"
                >
                  Scan ID <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                  <Input
                    id="patient-scan-id"
                    type="text"
                    value={scanId}
                    onChange={(e) => {
                      setScanId(e.target.value);
                      if (fieldErrors.scanId)
                        setFieldErrors((p) => ({ ...p, scanId: undefined }));
                      if (statusNotice) setStatusNotice(null);
                    }}
                    placeholder="e.g. SCN-2026-0244"
                    className="pl-9 font-mono text-xs uppercase"
                  />
                </div>
                {fieldErrors.scanId && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {fieldErrors.scanId}
                  </p>
                )}
              </div>

              {/* Date of Birth Verification */}
              <div className="space-y-1.5">
                <label
                  htmlFor="patient-dob"
                  className="block text-xs font-semibold text-[#172033]"
                >
                  Registered Date of Birth{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
                  <Input
                    id="patient-dob"
                    type="date"
                    value={dob}
                    onChange={(e) => {
                      setDob(e.target.value);
                      if (fieldErrors.dob)
                        setFieldErrors((p) => ({ ...p, dob: undefined }));
                      if (statusNotice) setStatusNotice(null);
                    }}
                    className="pl-9 text-xs"
                  />
                </div>
                {fieldErrors.dob && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {fieldErrors.dob}
                  </p>
                )}
              </div>

              {/* Status Feedback */}
              {statusNotice?.kind === "error" && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{statusNotice.message}</span>
                </div>
              )}

              {statusNotice?.kind === "pending" && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
                >
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>{statusNotice.message}</span>
                </div>
              )}

              {statusNotice?.kind === "draft" && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-medium text-[#1E3A8A]"
                >
                  <FileEdit className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                  <span>{statusNotice.message}</span>
                </div>
              )}

              <Button type="submit" size="lg" className="w-full font-semibold">
                <ShieldCheck className="h-4 w-4" />
                Verify &amp; Access Report
              </Button>
            </form>

            {/* Privacy Notice */}
            <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#E5E9F2] bg-[#F8FAFC] px-3 py-2.5 text-[11px] text-[#5B6B82]">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
              <span>
                Your medical report is confidential. Access is restricted to
                verified users. (Frontend demo safeguard — no data is stored in
                browser storage.)
              </span>
            </div>

            {/* Compact Demo Lookup Reference */}
            <div className="mt-4 rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Demo Records (Click to Fill)
                </p>
                <Badge variant="warning" className="px-1.5 py-0 text-[9.5px]">
                  Demo Only
                </Badge>
              </div>
              <div className="space-y-1.5 text-[11px]">
                {DEMO_ACCESS_HINTS.map((hint) => (
                  <button
                    key={hint.scanId}
                    type="button"
                    onClick={() => {
                      setScanId(hint.scanId);
                      setDob(hint.dob);
                      setFieldErrors({});
                      setStatusNotice(null);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-md border border-transparent px-2 py-1 text-left transition-colors hover:border-[#DCE2EC] hover:bg-white"
                  >
                    <span className="font-mono font-semibold text-[#2563EB]">
                      {hint.scanId}
                    </span>
                    <span className="font-mono text-[10.5px] text-[#475569]">
                      DOB: {hint.dob} · {hint.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        <p className="px-2 text-center text-[11px] text-[#64748B]">
          Frontend demonstration only. No patient accounts, registration, or
          real medical records exist in this portal.
        </p>
      </div>
    </div>
  );
}
