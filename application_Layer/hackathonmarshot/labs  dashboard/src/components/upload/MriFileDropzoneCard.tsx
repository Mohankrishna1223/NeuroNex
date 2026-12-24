import { useRef, useState } from "react";
import {
  AlertCircle,
  FileArchive,
  FileCheck2,
  Trash2,
  UploadCloud,
  X,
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
import { formatBytes } from "@/data/labsUploadMockData";
import { cn } from "@/lib/utils";
import type { SelectedMriFileMeta } from "@/types/labsUpload";

interface MriFileDropzoneCardProps {
  files: SelectedMriFileMeta[];
  onAddFiles: (newFiles: SelectedMriFileMeta[]) => void;
  onRemoveFile: (id: string) => void;
  onClearAll: () => void;
  uploadProgress: number | null;
  error?: string;
}

function detectFormat(fileName: string): string | null {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".nii.gz")) return "NIfTI (.nii.gz)";
  if (lower.endsWith(".nii")) return "NIfTI (.nii)";
  if (lower.endsWith(".dcm")) return "DICOM (.dcm)";
  if (lower.endsWith(".zip")) return "ZIP (DICOM Archive)";
  return null;
}

export function MriFileDropzoneCard({
  files,
  onAddFiles,
  onRemoveFile,
  onClearAll,
  uploadProgress,
  error,
}: MriFileDropzoneCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [formatErrors, setFormatErrors] = useState<string[]>([]);

  const processFileList = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const accepted: SelectedMriFileMeta[] = [];
    const rejected: string[] = [];

    Array.from(fileList).forEach((file) => {
      const fmt = detectFormat(file.name);
      if (!fmt) {
        rejected.push(file.name);
        return;
      }
      accepted.push({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        sizeBytes: file.size,
        sizeDisplay: formatBytes(file.size),
        format: fmt,
      });
    });

    setFormatErrors(rejected);
    if (accepted.length > 0) {
      onAddFiles(accepted);
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
              3
            </span>
            <CardTitle>Upload MRI Files</CardTitle>
          </div>
          <CardDescription className="mt-1">
            Drag and drop DICOM (.dcm), ZIP archives containing DICOM files, or
            NIfTI (.nii, .nii.gz). Files remain local in this demo — never sent
            externally.
          </CardDescription>
        </div>

        {files.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setFormatErrors([]);
              onClearAll();
            }}
            className="text-xs text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All
          </Button>
        )}
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            processFileList(e.dataTransfer.files);
          }}
          className={cn(
            "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-9 text-center transition-colors",
            dragging
              ? "border-[#2563EB] bg-[#EFF6FF]"
              : "border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#2563EB]/60"
          )}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#2563EB]">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#172033]">
            Drag and drop MRI scan files here
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Supported: <span className="font-mono">.dcm</span>,{" "}
            <span className="font-mono">.zip</span>,{" "}
            <span className="font-mono">.nii</span>,{" "}
            <span className="font-mono">.nii.gz</span> (multiple selection
            enabled)
          </p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
            className="mt-4 bg-white"
          >
            Browse Files
          </Button>

          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".dcm,.zip,.nii,.gz"
            onChange={(e) => processFileList(e.target.files)}
            className="hidden"
          />
        </div>

        {/* Unsupported Format Validation Error */}
        {formatErrors.length > 0 && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">
                Unsupported file format skipped ({formatErrors.length}):
              </p>
              <p className="mt-0.5 font-mono text-[11px]">
                {formatErrors.join(", ")} — only .dcm, .zip, .nii, and .nii.gz
                are allowed.
              </p>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-600">
            {error}
          </p>
        )}

        {/* Simulated Upload Progress Bar */}
        {uploadProgress !== null && (
          <div className="space-y-1.5 rounded-lg border border-blue-200 bg-blue-50/70 p-3">
            <div className="flex items-center justify-between text-xs font-medium text-[#1E3A8A]">
              <span>Simulated Upload Progress (Demo)</span>
              <span className="tabular-nums font-bold">{uploadProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-[#2563EB] transition-all duration-150"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* File List / Empty State */}
        {files.length === 0 ? (
          <div className="rounded-lg border border-[#EDF1F7] bg-white px-4 py-5 text-center text-xs text-[#64748B]">
            No MRI files selected yet. Select at least one supported file to
            proceed.
          </div>
        ) : (
          <ul className="divide-y divide-[#EDF1F7] rounded-xl border border-[#E5E9F2] bg-white">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    {file.format.includes("ZIP") ? (
                      <FileArchive className="h-4 w-4" />
                    ) : (
                      <FileCheck2 className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#172033]">
                      {file.name}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#64748B]">
                      <span className="tabular-nums">{file.sizeDisplay}</span>
                      <span>•</span>
                      <Badge
                        variant="outline"
                        className="px-1.5 py-0 text-[10px]"
                      >
                        {file.format}
                      </Badge>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveFile(file.id)}
                  aria-label={`Remove ${file.name}`}
                  className="rounded-lg p-1.5 text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
