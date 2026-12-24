import { useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Save,
  Shield,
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
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { AccountInfo } from "@/types/profile";

interface AccountSettingsCardProps {
  account: AccountInfo;
  onPasswordDemoSubmit: (ok: boolean, message: string) => void;
}

function getStrength(password: string): {
  label: string;
  score: number;
  barColor: string;
  textColor: string;
} {
  if (!password) {
    return { label: "None", score: 0, barColor: "bg-slate-200", textColor: "text-[#64748B]" };
  }
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) {
    return { label: "Weak", score: 25, barColor: "bg-rose-500", textColor: "text-rose-600" };
  }
  if (score === 2) {
    return { label: "Fair", score: 50, barColor: "bg-amber-500", textColor: "text-amber-700" };
  }
  if (score === 3) {
    return { label: "Good", score: 75, barColor: "bg-[#2563EB]", textColor: "text-[#2563EB]" };
  }
  return { label: "Strong", score: 100, barColor: "bg-emerald-600", textColor: "text-emerald-700" };
}

export function AccountSettingsCard({
  account,
  onPasswordDemoSubmit,
}: AccountSettingsCardProps) {
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const strength = getStrength(newPwd);

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPwd || !newPwd || !confirmPwd) {
      setFormError("Please complete all three password fields.");
      return;
    }
    if (newPwd.length < 8) {
      setFormError("New password must be at least 8 characters long.");
      return;
    }
    if (newPwd !== confirmPwd) {
      setFormError("New password and confirm password do not match.");
      return;
    }

    setFormError(null);
    // Frontend demo only: clear fields immediately without storing passwords anywhere
    setCurrentPwd("");
    setNewPwd("");
    setConfirmPwd("");
    onPasswordDemoSubmit(
      true,
      "Password validation passed (demonstration only — no actual account password was changed or stored)."
    );
  };

  return (
    <div className="space-y-5">
      {/* A. Account Information */}
      <Card>
        <CardHeader className="border-b border-[#EDF1F7] pb-3">
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#2563EB]" />
            Account Information
          </CardTitle>
          <CardDescription>
            Static demonstration account identifiers.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3.5 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-[#64748B]">Account ID</dt>
              <dd className="mt-0.5 font-mono font-semibold text-[#172033]">
                {account.accountId}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Username</dt>
              <dd className="mt-0.5 font-mono font-medium text-[#172033]">
                {account.username}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Registered Email</dt>
              <dd className="mt-0.5 font-medium text-[#172033]">
                {account.registeredEmail}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Account Status</dt>
              <dd className="mt-1">
                <Badge variant="success">{account.accountStatus}</Badge>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[#64748B]">Last Login</dt>
              <dd className="mt-0.5 font-medium tabular-nums text-[#172033]">
                {account.lastLogin}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* B. Password Settings (Demonstration Only) */}
      <Card>
        <CardHeader className="border-b border-[#EDF1F7] pb-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#2563EB]" />
                Password Settings
              </CardTitle>
              <CardDescription className="mt-1">
                Demonstration-only validation UI. No password is updated or
                stored.
              </CardDescription>
            </div>
            <Badge variant="warning" className="text-[10px]">
              Demo Only
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Frontend demonstration only — this form validates inputs locally
              and never changes or stores a real password.
            </span>
          </div>

          {formError && (
            <div className="mb-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSavePassword} className="space-y-3.5 text-xs">
            <div>
              <label className="mb-1 block font-medium text-[#475569]">
                Current Password
              </label>
              <div className="relative">
                <Input
                  type={showCurrent ? "text" : "password"}
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  placeholder="Enter sample current password"
                  autoComplete="off"
                  className="pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033]"
                  aria-label={showCurrent ? "Hide current password" : "Show current password"}
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-medium text-[#475569]">
                  New Password
                </label>
                <div className="relative">
                  <Input
                    type={showNew ? "text" : "password"}
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    placeholder="Min. 8 characters"
                    autoComplete="new-password"
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033]"
                    aria-label={showNew ? "Hide new password" : "Show new password"}
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-[#475569]">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                    className="pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#172033]"
                    aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Password Strength Indicator */}
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#64748B]">Password Strength</span>
                <span className={cn("font-semibold", strength.textColor)}>
                  {strength.label}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F7]">
                <div
                  className={cn("h-full transition-all", strength.barColor)}
                  style={{ width: `${strength.score}%` }}
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <Button type="submit" size="sm" className="gap-1.5">
                <Save className="h-3.5 w-3.5" />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
