import { useEffect, useState } from "react";
import {
  Bell,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  Pencil,
  Save,
  Settings2,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { EditAdminProfileDialog } from "@/components/profile/EditAdminProfileDialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  INITIAL_ADMIN_PROFILE,
  INITIAL_ADMIN_RECENT_ACTIVITY,
  INITIAL_NOTIFICATION_PREFS,
} from "@/data/adminProfileMockData";
import { cn, formatClinicalDate } from "@/lib/utils";
import type {
  AdminNotificationPrefs,
  AdminProfileData,
} from "@/types/adminProfile";

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function getPasswordStrength(pwd: string): {
  label: string;
  score: number;
  barColor: string;
} {
  if (!pwd) return { label: "—", score: 0, barColor: "bg-slate-200" };
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (score <= 1) return { label: "Weak", score: 25, barColor: "bg-rose-500" };
  if (score === 2) return { label: "Fair", score: 50, barColor: "bg-amber-500" };
  if (score === 3) return { label: "Good", score: 75, barColor: "bg-[#2563EB]" };
  return { label: "Strong", score: 100, barColor: "bg-emerald-500" };
}

export default function AdminProfile() {
  const [profile, setProfile] = useState<AdminProfileData>(
    INITIAL_ADMIN_PROFILE
  );
  const [editOpen, setEditOpen] = useState(false);

  // Account Settings editable preferences
  const [preferredLanguage, setPreferredLanguage] = useState(
    INITIAL_ADMIN_PROFILE.preferredLanguage
  );
  const [timeZone, setTimeZone] = useState(INITIAL_ADMIN_PROFILE.timeZone);

  // Notification preferences
  const [notifPrefs, setNotifPrefs] = useState<AdminNotificationPrefs>(
    INITIAL_NOTIFICATION_PREFS
  );

  // Password form (never persisted; cleared immediately on submit)
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4000);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const strength = getPasswordStrength(newPwd);

  const handleSaveProfile = (updated: Partial<AdminProfileData>) => {
    setProfile((prev) => ({ ...prev, ...updated }));
    setEditOpen(false);
    setToastMsg("Admin profile updated in local React state (demo).");
  };

  const handleSaveAccountPrefs = () => {
    setProfile((prev) => ({
      ...prev,
      preferredLanguage,
      timeZone,
    }));
    setToastMsg("Account preferences saved locally (demo).");
  };

  const handleCancelAccountPrefs = () => {
    setPreferredLanguage(profile.preferredLanguage);
    setTimeZone(profile.timeZone);
    setToastMsg("Unsaved account preference changes discarded.");
  };

  const handleSaveNotifPrefs = () => {
    setToastMsg("Notification preferences saved locally (demo).");
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPwd || !newPwd || !confirmPwd) {
      setPwdError("All password fields are required.");
      return;
    }
    if (newPwd.length < 8) {
      setPwdError("New password must be at least 8 characters long.");
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError("New password and confirmation do not match.");
      return;
    }

    setPwdError(null);
    // Clear immediately — never store passwords
    setCurrentPwd("");
    setNewPwd("");
    setConfirmPwd("");
    setShowPwd(false);
    setProfile((prev) => ({
      ...prev,
      lastPasswordUpdate: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }),
    }));
    setToastMsg(
      "Demo password check passed and fields cleared. No real password was changed or stored."
    );
  };

  const toggleNotif = (key: keyof AdminNotificationPrefs) => {
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const notifItems: Array<{
    key: keyof AdminNotificationPrefs;
    label: string;
    description: string;
  }> = [
    {
      key: "aiFailureAlerts",
      label: "AI Prediction Failure Alerts",
      description: "Notify when an automated pipeline job fails processing.",
    },
    {
      key: "newScanUploadAlerts",
      label: "New Scan Upload Alerts",
      description: "Notify when Labs upload new MRI studies.",
    },
    {
      key: "scanAssignmentAlerts",
      label: "Scan Assignment Alerts",
      description: "Notify when studies wait in unassigned routing queues.",
    },
    {
      key: "reportFinalizationAlerts",
      label: "Report Finalization Alerts",
      description: "Notify when a radiologist finalizes a structured report.",
    },
    {
      key: "systemErrorAlerts",
      label: "System Error Alerts",
      description: "Notify on simulated service or metadata warnings.",
    },
    {
      key: "staffActivityAlerts",
      label: "Staff Account Activity Alerts",
      description: "Notify on new registrations or status changes.",
    },
  ];

  return (
    <div className="space-y-5">
      {toastMsg && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800 shadow-sm"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {toastMsg}
          </span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="rounded p-0.5 hover:bg-emerald-100"
            aria-label="Dismiss message"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Page Title */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
            Admin Profile &amp; Account Settings
          </h2>
          <Badge variant="outline" className="text-[11px] font-medium">
            Demo Profile Only
          </Badge>
        </div>
        <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
          Manage administrator profile details, notification alerts, and local
          account preferences.
        </p>
      </div>

      {/* 1. Profile Overview Header Card */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-[#E5E9F2]">
              <AvatarFallback className="bg-[#101D35] text-lg font-bold text-white">
                {getInitials(profile.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-bold text-[#172033]">
                  {profile.fullName}
                </h3>
                <Badge variant="success">{profile.accountStatus}</Badge>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[#2563EB]">
                {profile.role} ·{" "}
                <span className="font-mono text-[#5B6B82]">
                  {profile.adminId}
                </span>
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                <Mail className="h-3.5 w-3.5" />
                {profile.email}
              </p>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => setEditOpen(true)}
            className="self-start sm:self-center"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </Button>
        </div>
      </Card>

      {/* Main 2-Column Content Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* 2. Personal Information */}
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-[#2563EB]" />
              <div>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>
                  Contact and demographic demo information.
                </CardDescription>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
              className="h-8 text-xs"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoTile label="Full Name" value={profile.fullName} />
            <InfoTile label="Admin ID" value={profile.adminId} mono />
            <InfoTile label="Email Address" value={profile.email} />
            <InfoTile label="Mobile Number" value={profile.mobileNumber} />
            <InfoTile label="Gender" value={profile.gender} />
            <InfoTile
              label="Date of Birth"
              value={formatClinicalDate(profile.dateOfBirth)}
            />
            <div className="sm:col-span-2">
              <InfoTile label="Address" value={profile.address} />
            </div>
            <InfoTile label="City" value={profile.city} />
            <InfoTile label="State" value={profile.state} />
            <div className="sm:col-span-2">
              <InfoTile label="Country" value={profile.country} />
            </div>
          </CardContent>
        </Card>

        {/* 3. Professional Information */}
        <Card>
          <CardHeader className="flex flex-row items-start gap-2">
            <Briefcase className="mt-0.5 h-4 w-4 text-[#2563EB]" />
            <div>
              <CardTitle>Professional Information</CardTitle>
              <CardDescription>
                Hospital administration role and onboarding metadata.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <InfoTile label="Role" value={profile.role} />
            <InfoTile label="Employee ID" value={profile.employeeId} mono />
            <div className="sm:col-span-2">
              <InfoTile label="Department" value={profile.department} />
            </div>
            <div className="sm:col-span-2">
              <InfoTile
                label="Organization / Hospital Name"
                value={profile.organization}
              />
            </div>
            <InfoTile
              label="Joining Date"
              value={formatClinicalDate(profile.joiningDate)}
            />
            <InfoTile
              label="Account Created Date"
              value={formatClinicalDate(profile.accountCreatedDate)}
            />
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2.5">
                <span className="text-xs text-[#64748B]">Account Status</span>
                <Badge variant="success">{profile.accountStatus}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4. Account Settings */}
        <Card>
          <CardHeader className="flex flex-row items-start gap-2">
            <Settings2 className="mt-0.5 h-4 w-4 text-[#2563EB]" />
            <div>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>
                Core identifiers and editable local interface preferences.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <InfoTile label="Username" value={profile.username} mono />
              <InfoTile label="Registered Email" value={profile.email} />
              <InfoTile label="Account Status" value={profile.accountStatus} />
              <InfoTile label="Last Login (Demo)" value={profile.lastLogin} />
              <div className="sm:col-span-2">
                <InfoTile
                  label="Last Password Update (Demo)"
                  value={profile.lastPasswordUpdate}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-[#EDF1F7] pt-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Preferred Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
                >
                  <option>English (US)</option>
                  <option>English (UK)</option>
                  <option>English (IN)</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Time Zone
                </label>
                <select
                  value={timeZone}
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033]"
                >
                  <option>America/Chicago (UTC-6)</option>
                  <option>America/New_York (UTC-5)</option>
                  <option>Europe/London (UTC+0)</option>
                  <option>Asia/Kolkata (UTC+5:30)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancelAccountPrefs}
              >
                Cancel
              </Button>
              <Button size="sm" onClick={handleSaveAccountPrefs}>
                <Save className="h-3.5 w-3.5" />
                Save Preferences
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 5. Password Settings (Demo Only) */}
        <Card>
          <CardHeader className="flex flex-row items-start gap-2">
            <Lock className="mt-0.5 h-4 w-4 text-[#2563EB]" />
            <div>
              <CardTitle>Password Settings</CardTitle>
              <CardDescription>
                Demonstration UI only — no passwords are stored or updated.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handlePasswordSubmit}
              className="space-y-3.5"
              noValidate
            >
              <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/75 px-3 py-2 text-xs text-[#1E3A8A]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                <span>
                  Frontend demo only: submitted passwords are never persisted in
                  localStorage, sessionStorage, or any backend.
                </span>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Current Password
                </label>
                <div className="relative">
                  <Input
                    type={showPwd ? "text" : "password"}
                    value={currentPwd}
                    onChange={(e) => {
                      setCurrentPwd(e.target.value);
                      if (pwdError) setPwdError(null);
                    }}
                    placeholder="Enter current password (demo)"
                    className="pr-9 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => !p)}
                    aria-label={showPwd ? "Hide passwords" : "Show passwords"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                  >
                    {showPwd ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  New Password
                </label>
                <Input
                  type={showPwd ? "text" : "password"}
                  value={newPwd}
                  onChange={(e) => {
                    setNewPwd(e.target.value);
                    if (pwdError) setPwdError(null);
                  }}
                  placeholder="Minimum 8 characters"
                  className="text-xs"
                />
                {/* Password Strength Indicator */}
                <div className="pt-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#64748B]">Strength</span>
                    <span className="font-semibold text-[#334155]">
                      {strength.label}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2F7]">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        strength.barColor
                      )}
                      style={{ width: `${strength.score}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-[#334155]">
                  Confirm New Password
                </label>
                <Input
                  type={showPwd ? "text" : "password"}
                  value={confirmPwd}
                  onChange={(e) => {
                    setConfirmPwd(e.target.value);
                    if (pwdError) setPwdError(null);
                  }}
                  placeholder="Re-enter new password"
                  className="text-xs"
                />
              </div>

              {pwdError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-600"
                >
                  {pwdError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setCurrentPwd("");
                    setNewPwd("");
                    setConfirmPwd("");
                    setPwdError(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* 6. Notification Preferences */}
      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[#2563EB]" />
            <div>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Toggle local administrative alert categories (no external email
                or push services connected).
              </CardDescription>
            </div>
          </div>
          <Button size="sm" onClick={handleSaveNotifPrefs}>
            <Save className="h-3.5 w-3.5" />
            Save Preferences
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {notifItems.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 rounded-xl border border-[#EDF1F7] bg-[#F8FAFC] px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[#172033]">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">
                  {item.description}
                </p>
              </div>
              <Switch
                checked={notifPrefs[item.key]}
                onCheckedChange={() => toggleNotif(item.key)}
                aria-label={item.label}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 7. Recent Admin Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Admin Activity</CardTitle>
          <CardDescription>
            Illustrative snapshot of recent administrative actions (demo data).
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Activity</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INITIAL_ADMIN_RECENT_ACTIVITY.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="whitespace-nowrap font-semibold text-[#172033]">
                    {item.activity}
                  </TableCell>
                  <TableCell className="text-xs text-[#5B6B82]">
                    {item.detail}
                  </TableCell>
                  <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                    {item.date}
                  </TableCell>
                  <TableCell className="tabular-nums whitespace-nowrap text-xs text-[#475569]">
                    {item.time}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge
                      variant={
                        item.status === "Completed"
                          ? "success"
                          : item.status === "Reviewed"
                            ? "default"
                            : "secondary"
                      }
                    >
                      {item.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <EditAdminProfileDialog
        open={editOpen}
        profile={profile}
        onCancel={() => setEditOpen(false)}
        onSave={handleSaveProfile}
      />
    </div>
  );
}

function InfoTile({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[#EDF1F7] bg-[#F8FAFC] px-3 py-2">
      <p className="text-[11px] text-[#64748B]">{label}</p>
      <p
        className={cn(
          "mt-0.5 break-words text-xs font-semibold text-[#172033]",
          mono && "font-mono"
        )}
      >
        {value}
      </p>
    </div>
  );
}
