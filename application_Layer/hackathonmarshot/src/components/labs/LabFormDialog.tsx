import { useEffect, useState } from "react";
import { Eye, EyeOff, Info, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { LAB_TYPES } from "@/data/labsMockData";
import type { LabAccountStatus, LabRecord, LabType } from "@/types/labs";

interface LabFormDialogProps {
  open: boolean;
  mode: "create" | "edit";
  initialLab: LabRecord | null;
  existingLabs: LabRecord[];
  onClose: () => void;
  onSave: (lab: LabRecord, mode: "create" | "edit") => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s()-]{8,20}$/;

function generateNextLabId(existing: LabRecord[]): string {
  const nums = existing
    .map((l) => Number(l.labId.replace(/\D/g, "")))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length > 0 ? Math.max(...nums) : 1000) + 1;
  return `LAB-${next}`;
}

interface FormState {
  labId: string;
  labName: string;
  labType: LabType;
  institutionName: string;
  branchName: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  staffId: string;
  staffName: string;
  email: string;
  mobileNumber: string;
  designation: string;
  department: string;
  username: string;
  tempPassword: string;
  confirmPassword: string;
  accountStatus: LabAccountStatus;
}

function buildInitialState(
  mode: "create" | "edit",
  initialLab: LabRecord | null,
  existingLabs: LabRecord[]
): FormState {
  if (mode === "edit" && initialLab) {
    return {
      labId: initialLab.labId,
      labName: initialLab.labName,
      labType: initialLab.labType,
      institutionName: initialLab.institutionName,
      branchName: initialLab.branchName,
      address: initialLab.address,
      city: initialLab.city,
      state: initialLab.state,
      postalCode: initialLab.postalCode,
      staffId: initialLab.staffId,
      staffName: initialLab.staffName,
      email: initialLab.email,
      mobileNumber: initialLab.mobileNumber,
      designation: initialLab.designation,
      department: initialLab.department,
      username: initialLab.username,
      tempPassword: "",
      confirmPassword: "",
      accountStatus: initialLab.accountStatus,
    };
  }

  return {
    labId: generateNextLabId(existingLabs),
    labName: "",
    labType: "Diagnostic Center",
    institutionName: "",
    branchName: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    staffId: `STF-L${100 + existingLabs.length + 1}`,
    staffName: "",
    email: "",
    mobileNumber: "",
    designation: "MRI Technologist",
    department: "Diagnostic MRI",
    username: "",
    tempPassword: "",
    confirmPassword: "",
    accountStatus: "Active",
  };
}

export function LabFormDialog({
  open,
  mode,
  initialLab,
  existingLabs,
  onClose,
  onSave,
}: LabFormDialogProps) {
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(mode, initialLab, existingLabs)
  );
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {}
  );
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(buildInitialState(mode, initialLab, existingLabs));
      setErrors({});
      setShowPwd(false);
    }
  }, [open, mode, initialLab, existingLabs]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleReset = () => {
    setForm(buildInitialState(mode, initialLab, existingLabs));
    setErrors({});
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (!form.labName.trim()) nextErrors.labName = "Lab Name is required.";
    if (!form.labId.trim()) nextErrors.labId = "Lab ID is required.";
    if (!form.institutionName.trim())
      nextErrors.institutionName = "Institution name is required.";
    if (!form.branchName.trim())
      nextErrors.branchName = "Branch name is required.";
    if (!form.address.trim()) nextErrors.address = "Address is required.";
    if (!form.city.trim()) nextErrors.city = "City is required.";
    if (!form.state.trim()) nextErrors.state = "State is required.";
    if (!form.postalCode.trim())
      nextErrors.postalCode = "Postal code is required.";
    if (!form.staffId.trim()) nextErrors.staffId = "Staff ID is required.";
    if (!form.staffName.trim())
      nextErrors.staffName = "Staff full name is required.";
    if (!form.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_RE.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!form.mobileNumber.trim()) {
      nextErrors.mobileNumber = "Mobile number is required.";
    } else if (!PHONE_RE.test(form.mobileNumber.trim())) {
      nextErrors.mobileNumber = "Enter a valid mobile number.";
    }
    if (!form.designation.trim())
      nextErrors.designation = "Designation is required.";
    if (!form.department.trim())
      nextErrors.department = "Department is required.";

    // Duplicate Lab ID & Email checks
    const otherLabs =
      mode === "edit" && initialLab
        ? existingLabs.filter((l) => l.labId !== initialLab.labId)
        : existingLabs;

    if (
      form.labId.trim() &&
      otherLabs.some(
        (l) => l.labId.toLowerCase() === form.labId.trim().toLowerCase()
      )
    ) {
      nextErrors.labId = "This Lab ID already exists.";
    }

    if (
      form.email.trim() &&
      otherLabs.some(
        (l) => l.email.toLowerCase() === form.email.trim().toLowerCase()
      )
    ) {
      nextErrors.email = "An account with this email already exists.";
    }

    if (mode === "create") {
      if (!form.username.trim()) nextErrors.username = "Username is required.";
      if (!form.tempPassword) {
        nextErrors.tempPassword = "Temporary demo password is required.";
      } else if (form.tempPassword.length < 8) {
        nextErrors.tempPassword = "Minimum 8 characters required (demo).";
      }
      if (form.confirmPassword !== form.tempPassword) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const todayIso = new Date().toISOString().slice(0, 10);

    // Intentionally NEVER persists tempPassword or confirmPassword
    const savedRecord: LabRecord = {
      labId: form.labId.trim(),
      labName: form.labName.trim(),
      labType: form.labType,
      institutionName: form.institutionName.trim(),
      branchName: form.branchName.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      staffId: form.staffId.trim(),
      staffName: form.staffName.trim(),
      email: form.email.trim(),
      mobileNumber: form.mobileNumber.trim(),
      designation: form.designation.trim(),
      department: form.department.trim(),
      username:
        mode === "edit" && initialLab
          ? initialLab.username
          : form.username.trim(),
      registrationDate:
        mode === "edit" && initialLab ? initialLab.registrationDate : todayIso,
      lastLogin:
        mode === "edit" && initialLab ? initialLab.lastLogin : "Never (Demo)",
      accountStatus: form.accountStatus,
      totalUploads:
        mode === "edit" && initialLab ? initialLab.totalUploads : 0,
      todaysUploads:
        mode === "edit" && initialLab ? initialLab.todaysUploads : 0,
      successfulUploads:
        mode === "edit" && initialLab ? initialLab.successfulUploads : 0,
      failedUploads:
        mode === "edit" && initialLab ? initialLab.failedUploads : 0,
      recentScanIds:
        mode === "edit" && initialLab ? initialLab.recentScanIds : [],
    };

    onSave(savedRecord, mode);
    setForm((prev) => ({ ...prev, tempPassword: "", confirmPassword: "" }));
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {mode === "create"
              ? "Register New Lab"
              : `Edit Lab Details — ${initialLab?.labId ?? ""}`}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Provision an authorized laboratory staff account for MRI uploads (frontend demo only)."
              : "Update laboratory details, contact information, location, or account status."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {mode === "create" && (
            <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-xs text-[#1E3A8A]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              <span>
                <strong>Demo UI Only:</strong> Temporary passwords are validated
                locally and immediately discarded — never stored or transmitted.
              </span>
            </div>
          )}

          {/* Section 1: Laboratory Information */}
          <fieldset className="space-y-3 rounded-xl border border-[#E5E9F2] p-4">
            <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Laboratory Information
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <FormInput
                label="Lab Name"
                required
                value={form.labName}
                onChange={(v) => setField("labName", v)}
                error={errors.labName}
                placeholder="e.g. Westside MRI Desk"
              />
              <FormInput
                label="Lab ID"
                required
                value={form.labId}
                onChange={(v) => setField("labId", v)}
                error={errors.labId}
                disabled={mode === "edit"}
              />
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Lab Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.labType}
                  onChange={(e) =>
                    setField("labType", e.target.value as LabType)
                  }
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  {LAB_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <FormInput
                label="Hospital / Diagnostic Center"
                required
                value={form.institutionName}
                onChange={(v) => setField("institutionName", v)}
                error={errors.institutionName}
                placeholder="e.g. Metro Care Network"
              />
              <FormInput
                label="Branch Name"
                required
                value={form.branchName}
                onChange={(v) => setField("branchName", v)}
                error={errors.branchName}
                placeholder="e.g. North Wing"
              />
              <FormInput
                label="Address"
                required
                value={form.address}
                onChange={(v) => setField("address", v)}
                error={errors.address}
                placeholder="Street address"
              />
              <FormInput
                label="City"
                required
                value={form.city}
                onChange={(v) => setField("city", v)}
                error={errors.city}
              />
              <FormInput
                label="State"
                required
                value={form.state}
                onChange={(v) => setField("state", v)}
                error={errors.state}
              />
              <FormInput
                label="Postal Code"
                required
                value={form.postalCode}
                onChange={(v) => setField("postalCode", v)}
                error={errors.postalCode}
              />
            </div>
          </fieldset>

          {/* Section 2: Authorized Staff Information */}
          <fieldset className="space-y-3 rounded-xl border border-[#E5E9F2] p-4">
            <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Authorized Staff Information
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <FormInput
                label="Staff Full Name"
                required
                value={form.staffName}
                onChange={(v) => setField("staffName", v)}
                error={errors.staffName}
                placeholder="e.g. Alex Rivera"
              />
              <FormInput
                label="Staff ID"
                required
                value={form.staffId}
                onChange={(v) => setField("staffId", v)}
                error={errors.staffId}
              />
              <FormInput
                label="Email Address"
                required
                type="email"
                value={form.email}
                onChange={(v) => setField("email", v)}
                error={errors.email}
                placeholder="name@hospital.demo"
              />
              <FormInput
                label="Mobile Number"
                required
                value={form.mobileNumber}
                onChange={(v) => setField("mobileNumber", v)}
                error={errors.mobileNumber}
                placeholder="+1 555-0100"
              />
              <FormInput
                label="Designation"
                required
                value={form.designation}
                onChange={(v) => setField("designation", v)}
                error={errors.designation}
              />
              <FormInput
                label="Department"
                required
                value={form.department}
                onChange={(v) => setField("department", v)}
                error={errors.department}
              />
            </div>
          </fieldset>

          {/* Section 3: Account Information */}
          <fieldset className="space-y-3 rounded-xl border border-[#E5E9F2] p-4">
            <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Account Information
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <FormInput
                label="Username"
                required={mode === "create"}
                value={form.username}
                onChange={(v) => setField("username", v)}
                error={errors.username}
                disabled={mode === "edit"}
                placeholder="e.g. westside_lab"
              />

              {mode === "create" && (
                <>
                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#334155]">
                      Temporary Password (Demo){" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Input
                        type={showPwd ? "text" : "password"}
                        value={form.tempPassword}
                        onChange={(e) =>
                          setField("tempPassword", e.target.value)
                        }
                        placeholder="Min 8 chars"
                        className="pr-9 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPwd((p) => !p)}
                        aria-label={showPwd ? "Hide password" : "Show password"}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                      >
                        {showPwd ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    {errors.tempPassword && (
                      <p className="text-[11px] font-medium text-rose-600">
                        {errors.tempPassword}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-[#334155]">
                      Confirm Password <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      type={showPwd ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={(e) =>
                        setField("confirmPassword", e.target.value)
                      }
                      placeholder="Re-enter password"
                      className="text-xs"
                    />
                    {errors.confirmPassword && (
                      <p className="text-[11px] font-medium text-rose-600">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Account Status <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.accountStatus}
                  onChange={(e) =>
                    setField(
                      "accountStatus",
                      e.target.value as LabAccountStatus
                    )
                  }
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </fieldset>

          <DialogFooter className="gap-2 pt-1 sm:justify-between sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleReset}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                {mode === "create" ? "Register Lab" : "Save Changes"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FormInput({
  label,
  value,
  onChange,
  error,
  required,
  type = "text",
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-[#334155]">
        {label} {required && <span className="text-rose-500">*</span>}
      </label>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="text-xs"
      />
      {error && (
        <p role="alert" className="text-[11px] font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
