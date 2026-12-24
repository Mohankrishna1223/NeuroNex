import { useEffect, useState } from "react";
import { Eye, EyeOff, Info, RotateCcw, Upload } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { SPECIALIZATION_OPTIONS } from "@/data/radiologistsMockData";
import type {
  RadiologistAccountStatus,
  RadiologistRecord,
} from "@/types/radiologists";

interface RadiologistFormDialogProps {
  open: boolean;
  mode: "create" | "edit";
  initialRad: RadiologistRecord | null;
  existingRads: RadiologistRecord[];
  onClose: () => void;
  onSave: (rad: RadiologistRecord, mode: "create" | "edit") => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s()-]{8,20}$/;

function generateNextRadId(existing: RadiologistRecord[]): string {
  const nums = existing
    .map((r) => Number(r.radiologistId.replace(/\D/g, "")))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length > 0 ? Math.max(...nums) : 2040) + 1;
  return `RAD-${next}`;
}

interface FormState {
  fullName: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  mobileNumber: string;
  photoPreviewUrl: string | null;
  radiologistId: string;
  medicalRegNumber: string;
  qualification: string;
  specialization: string;
  experienceYears: string;
  hospitalName: string;
  department: string;
  address: string;
  city: string;
  state: string;
  username: string;
  tempPassword: string;
  confirmPassword: string;
  accountStatus: RadiologistAccountStatus;
}

function buildInitial(
  mode: "create" | "edit",
  initialRad: RadiologistRecord | null,
  existingRads: RadiologistRecord[]
): FormState {
  if (mode === "edit" && initialRad) {
    return {
      fullName: initialRad.fullName,
      dateOfBirth: initialRad.dateOfBirth,
      gender: initialRad.gender,
      email: initialRad.email,
      mobileNumber: initialRad.mobileNumber,
      photoPreviewUrl: initialRad.photoPreviewUrl,
      radiologistId: initialRad.radiologistId,
      medicalRegNumber: initialRad.medicalRegNumber,
      qualification: initialRad.qualification,
      specialization: initialRad.specialization,
      experienceYears: String(initialRad.experienceYears),
      hospitalName: initialRad.hospitalName,
      department: initialRad.department,
      address: initialRad.address,
      city: initialRad.city,
      state: initialRad.state,
      username: initialRad.username,
      tempPassword: "",
      confirmPassword: "",
      accountStatus: initialRad.accountStatus,
    };
  }

  return {
    fullName: "",
    dateOfBirth: "",
    gender: "",
    email: "",
    mobileNumber: "",
    photoPreviewUrl: null,
    radiologistId: generateNextRadId(existingRads),
    medicalRegNumber: "",
    qualification: "MBBS, MD",
    specialization: "Neuroradiology",
    experienceYears: "5",
    hospitalName: "",
    department: "Neuroradiology",
    address: "",
    city: "",
    state: "",
    username: "",
    tempPassword: "",
    confirmPassword: "",
    accountStatus: "Active",
  };
}

export function RadiologistFormDialog({
  open,
  mode,
  initialRad,
  existingRads,
  onClose,
  onSave,
}: RadiologistFormDialogProps) {
  const [form, setForm] = useState<FormState>(() =>
    buildInitial(mode, initialRad, existingRads)
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormState, string>>
  >({});
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(buildInitial(mode, initialRad, existingRads));
      setErrors({});
      setShowPwd(false);
    }
  }, [open, mode, initialRad, existingRads]);

  const setField = <K extends keyof FormState>(key: K, val: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        photoPreviewUrl: "Select a valid image file.",
      }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setField(
        "photoPreviewUrl",
        typeof reader.result === "string" ? reader.result : null
      );
    };
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};

    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    if (!form.dateOfBirth) next.dateOfBirth = "Date of birth is required.";
    if (!form.email.trim()) {
      next.email = "Email address is required.";
    } else if (!EMAIL_RE.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (!form.mobileNumber.trim()) {
      next.mobileNumber = "Mobile number is required.";
    } else if (!PHONE_RE.test(form.mobileNumber.trim())) {
      next.mobileNumber = "Enter a valid mobile number.";
    }

    if (!form.radiologistId.trim())
      next.radiologistId = "Radiologist ID is required.";
    if (!form.medicalRegNumber.trim())
      next.medicalRegNumber = "Medical registration number is required.";
    if (!form.qualification.trim())
      next.qualification = "Qualification is required.";
    const expNum = Number(form.experienceYears);
    if (
      !form.experienceYears.trim() ||
      Number.isNaN(expNum) ||
      expNum < 0 ||
      expNum > 60
    ) {
      next.experienceYears = "Enter valid experience (0–60).";
    }
    if (!form.hospitalName.trim())
      next.hospitalName = "Hospital/organization is required.";
    if (!form.department.trim()) next.department = "Department is required.";
    if (!form.address.trim()) next.address = "Address is required.";
    if (!form.city.trim()) next.city = "City is required.";
    if (!form.state.trim()) next.state = "State is required.";

    const others =
      mode === "edit" && initialRad
        ? existingRads.filter(
            (r) => r.radiologistId !== initialRad.radiologistId
          )
        : existingRads;

    if (
      form.radiologistId.trim() &&
      others.some(
        (r) =>
          r.radiologistId.toLowerCase() ===
          form.radiologistId.trim().toLowerCase()
      )
    ) {
      next.radiologistId = "This Radiologist ID already exists.";
    }
    if (
      form.email.trim() &&
      others.some(
        (r) => r.email.toLowerCase() === form.email.trim().toLowerCase()
      )
    ) {
      next.email = "An account with this email already exists.";
    }

    if (mode === "create") {
      if (!form.username.trim()) next.username = "Username is required.";
      if (!form.tempPassword) {
        next.tempPassword = "Temporary demo password is required.";
      } else if (form.tempPassword.length < 8) {
        next.tempPassword = "Minimum 8 characters required (demo).";
      }
      if (form.confirmPassword !== form.tempPassword) {
        next.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const todayIso = new Date().toISOString().slice(0, 10);

    // Intentionally NEVER persists tempPassword or confirmPassword
    const saved: RadiologistRecord = {
      radiologistId: form.radiologistId.trim(),
      fullName: form.fullName.trim(),
      dateOfBirth: form.dateOfBirth,
      gender: form.gender || "Not specified",
      email: form.email.trim(),
      mobileNumber: form.mobileNumber.trim(),
      photoPreviewUrl: form.photoPreviewUrl,
      medicalRegNumber: form.medicalRegNumber.trim(),
      qualification: form.qualification.trim(),
      specialization: form.specialization,
      experienceYears: Number(form.experienceYears),
      hospitalName: form.hospitalName.trim(),
      department: form.department.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      username:
        mode === "edit" && initialRad
          ? initialRad.username
          : form.username.trim(),
      registrationDate:
        mode === "edit" && initialRad ? initialRad.registrationDate : todayIso,
      lastLogin:
        mode === "edit" && initialRad ? initialRad.lastLogin : "Never (Demo)",
      accountStatus: form.accountStatus,
      assignedScans:
        mode === "edit" && initialRad ? initialRad.assignedScans : 0,
      pendingReviews:
        mode === "edit" && initialRad ? initialRad.pendingReviews : 0,
      underReview: mode === "edit" && initialRad ? initialRad.underReview : 0,
      completedReports:
        mode === "edit" && initialRad ? initialRad.completedReports : 0,
      avgReviewTimeMin:
        mode === "edit" && initialRad ? initialRad.avgReviewTimeMin : 0,
      recentActivity:
        mode === "edit" && initialRad ? initialRad.recentActivity : [],
    };

    onSave(saved, mode);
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
              ? "Register New Radiologist"
              : `Edit Radiologist — ${initialRad?.radiologistId ?? ""}`}
          </DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Provision an authorized radiologist profile (frontend demo only)."
              : "Update contact info, qualifications, specialization, experience, or status."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {mode === "create" && (
            <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-xs text-[#1E3A8A]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              <span>
                <strong>Demo UI Only:</strong> Passwords are validated locally
                and discarded immediately — never stored or sent to any server.
              </span>
            </div>
          )}

          {/* A. Personal Information */}
          <fieldset className="space-y-3 rounded-xl border border-[#E5E9F2] p-4">
            <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              A. Personal Information
            </legend>

            <div className="flex flex-wrap items-center gap-3 pb-1">
              <Avatar className="h-12 w-12 border border-[#E5E9F2]">
                {form.photoPreviewUrl && (
                  <AvatarImage src={form.photoPreviewUrl} alt="Preview" />
                )}
                <AvatarFallback className="bg-[#101D35] text-xs font-semibold text-white">
                  DR
                </AvatarFallback>
              </Avatar>
              <div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DCE2EC] bg-white px-3 py-1.5 text-xs font-medium text-[#172033] hover:bg-[#F5F7FA]">
                  <Upload className="h-3.5 w-3.5" />
                  Profile Photo (Local Preview)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
                {errors.photoPreviewUrl && (
                  <p className="mt-1 text-[11px] text-rose-600">
                    {errors.photoPreviewUrl}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <FieldInput
                label="Full Name"
                required
                value={form.fullName}
                onChange={(v) => setField("fullName", v)}
                error={errors.fullName}
                placeholder="e.g. Dr. Jordan Blake"
              />
              <FieldInput
                label="Date of Birth"
                required
                type="date"
                value={form.dateOfBirth}
                onChange={(v) => setField("dateOfBirth", v)}
                error={errors.dateOfBirth}
              />
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Gender (Optional)
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setField("gender", e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <FieldInput
                label="Email Address"
                required
                type="email"
                value={form.email}
                onChange={(v) => setField("email", v)}
                error={errors.email}
                placeholder="doctor@brainmri.demo"
              />
              <FieldInput
                label="Mobile Number"
                required
                value={form.mobileNumber}
                onChange={(v) => setField("mobileNumber", v)}
                error={errors.mobileNumber}
                placeholder="+1 555-0200"
              />
            </div>
          </fieldset>

          {/* B. Professional Information */}
          <fieldset className="space-y-3 rounded-xl border border-[#E5E9F2] p-4">
            <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              B. Professional Information
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <FieldInput
                label="Radiologist ID"
                required
                value={form.radiologistId}
                onChange={(v) => setField("radiologistId", v)}
                error={errors.radiologistId}
                disabled={mode === "edit"}
              />
              <FieldInput
                label="Medical Registration Number"
                required
                value={form.medicalRegNumber}
                onChange={(v) => setField("medicalRegNumber", v)}
                error={errors.medicalRegNumber}
                placeholder="e.g. MED-IL-91234"
              />
              <FieldInput
                label="Qualification"
                required
                value={form.qualification}
                onChange={(v) => setField("qualification", v)}
                error={errors.qualification}
                placeholder="MBBS, MD, DNB"
              />
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Specialization <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.specialization}
                  onChange={(e) => setField("specialization", e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  {SPECIALIZATION_OPTIONS.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>
              <FieldInput
                label="Years of Experience"
                required
                type="number"
                value={form.experienceYears}
                onChange={(v) => setField("experienceYears", v)}
                error={errors.experienceYears}
              />
              <FieldInput
                label="Hospital / Organization"
                required
                value={form.hospitalName}
                onChange={(v) => setField("hospitalName", v)}
                error={errors.hospitalName}
              />
              <FieldInput
                label="Department"
                required
                value={form.department}
                onChange={(v) => setField("department", v)}
                error={errors.department}
              />
              <FieldInput
                label="Professional Address"
                required
                value={form.address}
                onChange={(v) => setField("address", v)}
                error={errors.address}
              />
              <FieldInput
                label="City"
                required
                value={form.city}
                onChange={(v) => setField("city", v)}
                error={errors.city}
              />
              <FieldInput
                label="State"
                required
                value={form.state}
                onChange={(v) => setField("state", v)}
                error={errors.state}
              />
            </div>
          </fieldset>

          {/* C. Account Information */}
          <fieldset className="space-y-3 rounded-xl border border-[#E5E9F2] p-4">
            <legend className="px-1.5 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              C. Account Information
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <FieldInput
                label="Username"
                required={mode === "create"}
                value={form.username}
                onChange={(v) => setField("username", v)}
                error={errors.username}
                disabled={mode === "edit"}
                placeholder="e.g. jblake_rad"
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
                      e.target.value as RadiologistAccountStatus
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
              onClick={() => {
                setForm(buildInitial(mode, initialRad, existingRads));
                setErrors({});
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </Button>

            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">
                {mode === "create" ? "Register Radiologist" : "Save Changes"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FieldInput({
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
