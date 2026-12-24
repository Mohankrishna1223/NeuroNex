import { useEffect, useState } from "react";
import { AlertCircle, Pencil, Save, User } from "lucide-react";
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
import type { PersonalInfo } from "@/types/profile";

interface PersonalInfoCardProps {
  info: PersonalInfo;
  onSave: (next: PersonalInfo) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s()-]{6,20}$/;

export function PersonalInfoCard({ info, onSave }: PersonalInfoCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState<PersonalInfo>(info);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editOpen) {
      setForm(info);
      setError(null);
    }
  }, [editOpen, info]);

  const handleSave = () => {
    if (!form.fullName.trim()) {
      setError("Full Name is required.");
      return;
    }
    if (!EMAIL_RE.test(form.email.trim())) {
      setError("Please enter a valid personal email address.");
      return;
    }
    if (!PHONE_RE.test(form.contactNumber.trim())) {
      setError("Please enter a valid contact phone number format.");
      return;
    }
    onSave({
      ...form,
      fullName: form.fullName.trim(),
      contactNumber: form.contactNumber.trim(),
      email: form.email.trim(),
      city: form.city.trim(),
      country: form.country.trim(),
    });
    setEditOpen(false);
  };

  const fields = [
    { label: "Full Name", value: info.fullName },
    { label: "Date of Birth", value: formatClinicalDate(info.dateOfBirth) },
    { label: "Gender", value: info.gender },
    { label: "Contact Number", value: info.contactNumber, mono: true },
    { label: "Email Address", value: info.email },
    { label: "City", value: info.city },
    { label: "Country", value: info.country },
  ];

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-[#EDF1F7] pb-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#2563EB]" />
              Personal Information
            </CardTitle>
            <CardDescription className="mt-1">
              Fictional demonstration personal details stored locally.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditOpen(true)}
            className="h-8 gap-1.5 text-xs"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Personal Information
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
                      ? "mt-0.5 font-mono font-medium text-[#172033]"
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

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">
              Edit Personal Information
            </DialogTitle>
            <DialogDescription>
              Email and phone formats are validated locally in React state.
            </DialogDescription>
          </DialogHeader>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="sm:col-span-2">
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
                Date of Birth
              </label>
              <Input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) =>
                  setForm({ ...form, dateOfBirth: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) =>
                  setForm({
                    ...form,
                    gender: e.target.value as PersonalInfo["gender"],
                  })
                }
                className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-3 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Contact Number *
              </label>
              <Input
                value={form.contactNumber}
                onChange={(e) =>
                  setForm({ ...form, contactNumber: e.target.value })
                }
                placeholder="+91 98000 02048"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Email Address *
              </label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                City
              </label>
              <Input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Country
              </label>
              <Input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(false)}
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
