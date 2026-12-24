import { useEffect, useState } from "react";
import { AlertCircle, Briefcase, Pencil, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatClinicalDate } from "@/lib/utils";
import type { ProfessionalInfo } from "@/types/profile";

interface ProfessionalInfoCardProps {
  info: ProfessionalInfo;
  editOpen: boolean;
  onEditOpenChange: (open: boolean) => void;
  onSave: (next: ProfessionalInfo) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ProfessionalInfoCard({
  info,
  editOpen,
  onEditOpenChange,
  onSave,
}: ProfessionalInfoCardProps) {
  const [form, setForm] = useState<ProfessionalInfo>(info);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editOpen) {
      setForm(info);
      setError(null);
    }
  }, [editOpen, info]);

  const handleSave = () => {
    if (
      !form.fullName.trim() ||
      !form.designation.trim() ||
      !form.department.trim() ||
      !form.institutionName.trim()
    ) {
      setError(
        "Full Name, Designation, Department, and Institution Name are required."
      );
      return;
    }
    if (!EMAIL_RE.test(form.workEmail.trim())) {
      setError("Please enter a valid work email address.");
      return;
    }
    onSave({
      ...form,
      fullName: form.fullName.trim(),
      designation: form.designation.trim(),
      department: form.department.trim(),
      specialization: form.specialization.trim(),
      institutionName: form.institutionName.trim(),
      workEmail: form.workEmail.trim(),
      workPhone: form.workPhone.trim(),
    });
    onEditOpenChange(false);
  };

  const fields = [
    { label: "Full Name", value: info.fullName },
    { label: "Radiologist ID", value: info.radiologistId, mono: true },
    { label: "Professional Designation", value: info.designation },
    { label: "Department", value: info.department },
    { label: "Specialization", value: info.specialization },
    { label: "Years of Experience", value: `${info.yearsOfExperience} years` },
    { label: "Hospital / Institution", value: info.institutionName },
    { label: "Work Email", value: info.workEmail },
    { label: "Work Phone", value: info.workPhone, mono: true },
    { label: "Joining Date", value: formatClinicalDate(info.joiningDate) },
  ];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-[#EDF1F7] pb-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#2563EB]" />
              Professional Information
            </CardTitle>
            <CardDescription className="mt-1">
              Fictional demonstration radiologist profile details.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onEditOpenChange(true)}
            className="h-8 gap-1.5 text-xs"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
        </CardHeader>

        <CardContent className="pt-4">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3.5 text-xs sm:grid-cols-2">
            {fields.map((field) => (
              <div key={field.label}>
                <dt className="text-[#64748B]">{field.label}</dt>
                <dd
                  className={
                    field.mono
                      ? "mt-0.5 font-mono font-semibold text-[#172033]"
                      : "mt-0.5 font-medium text-[#172033]"
                  }
                >
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={onEditOpenChange}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">
              Edit Professional Information
            </DialogTitle>
            <DialogDescription>
              Updates local React demonstration state only.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Full Name *
              </label>
              <Input
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Radiologist ID
              </label>
              <Input
                value={form.radiologistId}
                readOnly
                className="bg-[#F5F7FA] text-[#64748B]"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Designation *
              </label>
              <Input
                value={form.designation}
                onChange={(e) =>
                  setForm({ ...form, designation: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Department *
              </label>
              <Input
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Specialization
              </label>
              <Input
                value={form.specialization}
                onChange={(e) =>
                  setForm({ ...form, specialization: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Years of Experience
              </label>
              <Input
                type="number"
                min={0}
                max={60}
                value={form.yearsOfExperience}
                onChange={(e) =>
                  setForm({
                    ...form,
                    yearsOfExperience: Math.max(0, Number(e.target.value) || 0),
                  })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block font-medium text-[#475569]">
                Hospital / Institution Name *
              </label>
              <Input
                value={form.institutionName}
                onChange={(e) =>
                  setForm({ ...form, institutionName: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Work Email *
              </label>
              <Input
                type="email"
                value={form.workEmail}
                onChange={(e) =>
                  setForm({ ...form, workEmail: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Work Phone
              </label>
              <Input
                value={form.workPhone}
                onChange={(e) =>
                  setForm({ ...form, workPhone: e.target.value })
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEditOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSave}
              className="gap-1.5"
            >
              <Save className="h-3.5 w-3.5" />
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
