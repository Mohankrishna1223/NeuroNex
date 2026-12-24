import { useEffect, useState } from "react";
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
import type { AdminProfileData } from "@/types/adminProfile";

interface EditAdminProfileDialogProps {
  open: boolean;
  profile: AdminProfileData;
  onCancel: () => void;
  onSave: (updated: Partial<AdminProfileData>) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s()-]{8,20}$/;

interface EditState {
  fullName: string;
  email: string;
  mobileNumber: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  city: string;
  state: string;
  country: string;
}

function fromProfile(p: AdminProfileData): EditState {
  return {
    fullName: p.fullName,
    email: p.email,
    mobileNumber: p.mobileNumber,
    gender: p.gender,
    dateOfBirth: p.dateOfBirth,
    address: p.address,
    city: p.city,
    state: p.state,
    country: p.country,
  };
}

export function EditAdminProfileDialog({
  open,
  profile,
  onCancel,
  onSave,
}: EditAdminProfileDialogProps) {
  const [form, setForm] = useState<EditState>(() => fromProfile(profile));
  const [errors, setErrors] = useState<
    Partial<Record<keyof EditState, string>>
  >({});

  useEffect(() => {
    if (open) {
      setForm(fromProfile(profile));
      setErrors({});
    }
  }, [open, profile]);

  const setField = <K extends keyof EditState>(key: K, val: EditState[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof EditState, string>> = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required.";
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
    if (!form.dateOfBirth) next.dateOfBirth = "Date of birth is required.";
    if (!form.address.trim()) next.address = "Address is required.";
    if (!form.city.trim()) next.city = "City is required.";
    if (!form.state.trim()) next.state = "State is required.";
    if (!form.country.trim()) next.country = "Country is required.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      mobileNumber: form.mobileNumber.trim(),
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim(),
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onCancel();
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Personal Information</DialogTitle>
          <DialogDescription>
            Update demonstration profile details. Changes are stored in local
            React state only.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldInput
              label="Full Name"
              required
              value={form.fullName}
              onChange={(v) => setField("fullName", v)}
              error={errors.fullName}
            />
            <FieldInput
              label="Email Address"
              required
              type="email"
              value={form.email}
              onChange={(v) => setField("email", v)}
              error={errors.email}
            />
            <FieldInput
              label="Mobile Number"
              required
              value={form.mobileNumber}
              onChange={(v) => setField("mobileNumber", v)}
              error={errors.mobileNumber}
            />
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[#334155]">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) => setField("gender", e.target.value)}
                className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="Not specified">Not specified</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <FieldInput
              label="Date of Birth"
              required
              type="date"
              value={form.dateOfBirth}
              onChange={(v) => setField("dateOfBirth", v)}
              error={errors.dateOfBirth}
            />
            <FieldInput
              label="Country"
              required
              value={form.country}
              onChange={(v) => setField("country", v)}
              error={errors.country}
            />
            <div className="sm:col-span-2">
              <FieldInput
                label="Address"
                required
                value={form.address}
                onChange={(v) => setField("address", v)}
                error={errors.address}
              />
            </div>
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

          <DialogFooter className="gap-2 pt-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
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
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  type?: string;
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
