import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { KeyRound, RefreshCw, ShieldAlert, Stethoscope, UserPlus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ChasingSpinner, Skeleton } from "@/components/ui/loading";
import { useAuth } from "@/context/AuthContext";

const API_BASE = (import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

interface UserRow {
  id: number;
  user_code: string;
  full_name: string;
  role: string;
  email?: string | null;
  is_active: boolean;
  created_at: string;
}

export default function AdminUserManagement() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Modal state for editing a user's email & password with admin verification
  const [targetUser, setTargetUser] = useState<UserRow | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [adminIdentifier, setAdminIdentifier] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Modal state for adding a new patient with login credentials
  const [addOpen, setAddOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [newPatientEmail, setNewPatientEmail] = useState("");
  const [newPatientPassword, setNewPatientPassword] = useState("");
  const [newPatientConfirm, setNewPatientConfirm] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAge, setNewAge] = useState("");
  const [newGender, setNewGender] = useState("");
  const [addAdminId, setAddAdminId] = useState("");
  const [addAdminPw, setAddAdminPw] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [addSubmitting, setAddSubmitting] = useState(false);

  // Modal state for adding a new doctor with login credentials
  const [addDocOpen, setAddDocOpen] = useState(false);
  const [docCode, setDocCode] = useState("");
  const [docName, setDocName] = useState("");
  const [docEmail, setDocEmail] = useState("");
  const [docPassword, setDocPassword] = useState("");
  const [docConfirm, setDocConfirm] = useState("");
  const [docSpec, setDocSpec] = useState("Diagnostic Radiology");
  const [docHospital, setDocHospital] = useState("");
  const [docLicense, setDocLicense] = useState("");
  const [docPhone, setDocPhone] = useState("");
  const [docAdminId, setDocAdminId] = useState("");
  const [docAdminPw, setDocAdminPw] = useState("");
  const [docError, setDocError] = useState<string | null>(null);
  const [docSubmitting, setDocSubmitting] = useState(false);

  const openAddDoctorModal = () => {
    const adminRow =
      users.find((u) => u.user_code === user?.userId) ||
      users.find((u) => u.role === "admin") ||
      null;
    setDocCode("");
    setDocName("");
    setDocEmail("");
    setDocPassword("");
    setDocConfirm("");
    setDocSpec("Diagnostic Radiology");
    setDocHospital("");
    setDocLicense("");
    setDocPhone("");
    setDocAdminId(adminRow?.user_code || user?.userId || "admin001");
    setDocAdminPw("");
    setDocError(null);
    setAddDocOpen(true);
  };

  const handleCreateDoctor = async (e: FormEvent) => {
    e.preventDefault();
    setDocError(null);
    if (!docCode.trim() || !docName.trim() || !docEmail.trim()) {
      setDocError("Doctor User ID, full name, and email are required.");
      return;
    }
    if (docPassword.length < 6) {
      setDocError("Password must be at least 6 characters long.");
      return;
    }
    if (docPassword !== docConfirm) {
      setDocError("Password and confirmation do not match.");
      return;
    }
    if (!docAdminId.trim() || !docAdminPw) {
      setDocError("Enter your Admin ID/email and current password to verify.");
      return;
    }
    setDocSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/admin/doctors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          admin_identifier: docAdminId.trim(),
          admin_password: docAdminPw,
          user_code: docCode.trim(),
          full_name: docName.trim(),
          email: docEmail.trim(),
          password: docPassword,
          confirm_password: docConfirm,
          specialization: docSpec.trim() || "Diagnostic Radiology",
          hospital_name: docHospital.trim() || null,
          license_number: docLicense.trim() || null,
          phone: docPhone.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setDocError(data?.detail || `Failed to add doctor (HTTP ${res.status}).`);
        return;
      }
      setFeedback({
        type: "success",
        message: `Created doctor '${docCode.trim()}' (${docEmail.trim()}) with login credentials.`,
      });
      setAddDocOpen(false);
      loadUsers();
    } catch {
      setDocError("Could not reach the backend API. Make sure uvicorn is running on port 8000.");
    } finally {
      setDocSubmitting(false);
    }
  };

  const openAddModal = () => {
    const adminRow =
      users.find((u) => u.user_code === user?.userId) ||
      users.find((u) => u.role === "admin") ||
      null;
    setNewCode("");
    setNewName("");
    setNewPatientEmail("");
    setNewPatientPassword("");
    setNewPatientConfirm("");
    setNewPhone("");
    setNewAge("");
    setNewGender("");
    setAddAdminId(adminRow?.user_code || user?.userId || "admin001");
    setAddAdminPw("");
    setAddError(null);
    setAddOpen(true);
  };

  const handleCreatePatient = async (e: FormEvent) => {
    e.preventDefault();
    setAddError(null);
    if (!newCode.trim() || !newName.trim() || !newPatientEmail.trim()) {
      setAddError("User ID, full name, and email are required.");
      return;
    }
    if (newPatientPassword.length < 6) {
      setAddError("Password must be at least 6 characters long.");
      return;
    }
    if (newPatientPassword !== newPatientConfirm) {
      setAddError("Password and confirmation do not match.");
      return;
    }
    if (!addAdminId.trim() || !addAdminPw) {
      setAddError("Enter your Admin ID/email and current password to verify.");
      return;
    }
    setAddSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/admin/patients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          admin_identifier: addAdminId.trim(),
          admin_password: addAdminPw,
          user_code: newCode.trim(),
          full_name: newName.trim(),
          email: newPatientEmail.trim(),
          password: newPatientPassword,
          confirm_password: newPatientConfirm,
          phone: newPhone.trim() || null,
          age: newAge.trim() ? Number(newAge.trim()) : null,
          gender: newGender || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAddError(data?.detail || `Failed to add patient (HTTP ${res.status}).`);
        return;
      }
      setFeedback({
        type: "success",
        message: `Created patient '${newCode.trim()}' (${newPatientEmail.trim()}) with login credentials.`,
      });
      setAddOpen(false);
      loadUsers();
    } catch {
      setAddError("Could not reach the backend API. Make sure uvicorn is running on port 8000.");
    } finally {
      setAddSubmitting(false);
    }
  };

  const loadUsers = useCallback(() => {
    setLoading(true);
    fetch(`${API_BASE}/users`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: UserRow[]) => {
        if (Array.isArray(data)) setUsers(data);
      })
      .catch(() => {
        setFeedback({
          type: "error",
          message: `Could not load users from backend at ${API_BASE}.`,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openEditModal = (row: UserRow) => {
    const adminRow =
      users.find((u) => u.user_code === user?.userId) ||
      users.find((u) => u.role === "admin") ||
      null;
    setTargetUser(row);
    setNewEmail(row.email || "");
    setNewPassword("");
    setConfirmPassword("");
    setAdminIdentifier(adminRow?.user_code || user?.userId || "admin001");
    setAdminPassword("");
    setModalError(null);
  };

  const closeEditModal = () => {
    if (submitting) return;
    setTargetUser(null);
    setModalError(null);
  };

  const handleUpdateCredentials = async (e: FormEvent) => {
    e.preventDefault();
    if (!targetUser) return;
    setModalError(null);

    const emailTrim = newEmail.trim();
    const emailChanged = emailTrim !== (targetUser.email || "").trim() && emailTrim !== "";
    const passwordChanged = newPassword !== "";

    if (!emailChanged && !passwordChanged) {
      setModalError("Change the email address and/or enter a new password.");
      return;
    }
    if (passwordChanged && newPassword.length < 6) {
      setModalError("New password must be at least 6 characters long.");
      return;
    }
    if (passwordChanged && newPassword !== confirmPassword) {
      setModalError("New password and confirmation do not match.");
      return;
    }
    if (!adminIdentifier.trim() || !adminPassword) {
      setModalError("Enter your Admin ID/email and current password to verify this change.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(
        `${API_BASE}/admin/users/${encodeURIComponent(targetUser.user_code)}/credentials`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            admin_identifier: adminIdentifier.trim(),
            admin_password: adminPassword,
            new_email: emailChanged ? emailTrim : null,
            new_password: passwordChanged ? newPassword : null,
            confirm_password: passwordChanged ? confirmPassword : null,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setModalError(data?.detail || `Update failed (HTTP ${res.status}).`);
        return;
      }

      const fieldsLabel = Array.isArray(data?.updated_fields)
        ? data.updated_fields
            .map((f: string) => (f === "password_hash" ? "password" : f))
            .join(" & ")
        : "credentials";
      setFeedback({
        type: "success",
        message: `Updated ${fieldsLabel} for ${targetUser.user_code} after admin verification.`,
      });
      setTargetUser(null);
      loadUsers();
    } catch {
      setModalError("Could not reach the backend API. Make sure uvicorn is running on port 8000.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              User Management
            </h2>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-700"
            >
              Live Supabase Users
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Manage user email addresses and passwords with mandatory admin password re-verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#1D4ED8]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Patient
          </button>
          <button
            type="button"
            onClick={openAddDoctorModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Stethoscope className="h-3.5 w-3.5" />
            Add Doctor
          </button>
          <button
            type="button"
            onClick={loadUsers}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#172033] hover:bg-slate-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-3 rounded p-0.5 hover:bg-black/5"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-bold text-[#172033]">
            Registered Supabase Users ({loading ? "…" : users.length})
          </h3>
          <p className="mt-0.5 text-[11.5px] text-[#64748B]">
            Admin password re-verification is required before changing any user&apos;s email or password.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-[#64748B]">
              <tr>
                <th className="px-5 py-3">User Code</th>
                <th className="px-4 py-3">Full Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && users.length === 0 ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <tr key={idx}>
                    <td className="px-5 py-3.5"><Skeleton className="h-3.5 w-20" /></td>
                    <td className="px-4 py-3.5"><Skeleton className="h-3.5 w-32" /></td>
                    <td className="px-4 py-3.5"><Skeleton className="h-3.5 w-16" /></td>
                    <td className="px-4 py-3.5"><Skeleton className="h-3.5 w-44" /></td>
                    <td className="px-4 py-3.5"><Skeleton className="h-5 w-14 rounded-full" /></td>
                    <td className="px-5 py-3.5 text-right"><Skeleton className="ml-auto h-7 w-28 rounded-lg" /></td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-xs text-[#64748B]">
                    No users found in Supabase.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-[#172033]">{u.user_code}</td>
                    <td className="px-4 py-3 text-[#334155]">{u.full_name}</td>
                    <td className="px-4 py-3 uppercase text-[#475569]">{u.role}</td>
                    <td className="px-4 py-3 text-[#64748B]">{u.email || "-"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                          u.is_active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {u.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(u)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#172033] shadow-sm transition hover:border-[#2563EB]/40 hover:bg-[#2563EB]/5 hover:text-[#2563EB]"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        Edit Credentials
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {targetUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-credentials-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="edit-credentials-title" className="text-base font-bold text-[#172033]">
                  Update User Credentials
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {targetUser.full_name} ({targetUser.user_code}) ·{" "}
                  <span className="uppercase">{targetUser.role}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditModal}
                disabled={submitting}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateCredentials} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                  New Email Address
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder={targetUser.email || "user@example.com"}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
                <p className="mt-1 text-[10.5px] text-[#64748B]">
                  Leave unchanged to keep the current email. Syncs to linked patient/doctor profile.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Optional (min 6 chars)"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none transition focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <div className="mb-2.5 flex items-center gap-1.5 text-[11.5px] font-bold text-amber-900">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  Admin Verification Required
                </div>
                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-amber-900">
                      Admin User ID / Email
                    </label>
                    <input
                      type="text"
                      value={adminIdentifier}
                      onChange={(e) => setAdminIdentifier(e.target.value)}
                      required
                      className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-[#172033] outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-amber-900">
                      Current Admin Password
                    </label>
                    <input
                      type="password"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="Re-enter your admin password to confirm"
                      required
                      className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-[#172033] outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                    />
                  </div>
                </div>
              </div>

              {modalError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] font-medium text-rose-700">
                  {modalError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={submitting}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {submitting && (
                    <ChasingSpinner
                      size={14}
                      trackColor="rgba(255,255,255,0.3)"
                      strokeColor="#ffffff"
                    />
                  )}
                  Verify &amp; Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-patient-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="add-patient-title" className="text-base font-bold text-[#172033]">
                  Add Patient with Login Credentials
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Creates both a login account in <code>users</code> and a linked profile in <code>patients</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !addSubmitting && setAddOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePatient} className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Patient User ID *
                  </label>
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="e.g. user002"
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Patient full name"
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newPatientEmail}
                  onChange={(e) => setNewPatientEmail(e.target.value)}
                  placeholder="patient@gmail.com"
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={newPatientPassword}
                    onChange={(e) => setNewPatientPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    value={newPatientConfirm}
                    onChange={(e) => setNewPatientConfirm(e.target.value)}
                    placeholder="Repeat password"
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Age
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={130}
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Gender
                  </label>
                  <select
                    value={newGender}
                    onChange={(e) => setNewGender(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-[#172033]"
                  >
                    <option value="">Optional</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <div className="mb-2.5 flex items-center gap-1.5 text-[11.5px] font-bold text-amber-900">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  Admin Verification Required
                </div>
                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-amber-900">
                      Admin User ID / Email
                    </label>
                    <input
                      type="text"
                      value={addAdminId}
                      onChange={(e) => setAddAdminId(e.target.value)}
                      required
                      className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-[#172033] outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-amber-900">
                      Current Admin Password
                    </label>
                    <input
                      type="password"
                      value={addAdminPw}
                      onChange={(e) => setAddAdminPw(e.target.value)}
                      placeholder="Re-enter your admin password to confirm"
                      required
                      className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-[#172033] outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {addError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] font-medium text-rose-700">
                  {addError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => !addSubmitting && setAddOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {addSubmitting && (
                    <ChasingSpinner
                      size={14}
                      trackColor="rgba(255,255,255,0.3)"
                      strokeColor="#ffffff"
                    />
                  )}
                  Verify &amp; Create Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {addDocOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-doctor-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="add-doctor-title" className="text-base font-bold text-[#172033]">
                  Add Doctor with Login Credentials
                </h3>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  Creates both a login account in <code>users</code> and a linked profile in <code>doctors</code>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !docSubmitting && setAddDocOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDoctor} className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Doctor User ID *
                  </label>
                  <input
                    type="text"
                    value={docCode}
                    onChange={(e) => setDocCode(e.target.value)}
                    placeholder="e.g. doc002"
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="Dr. Full Name"
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={docEmail}
                  onChange={(e) => setDocEmail(e.target.value)}
                  placeholder="doctor@neuronex.local"
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={docPassword}
                    onChange={(e) => setDocPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    value={docConfirm}
                    onChange={(e) => setDocConfirm(e.target.value)}
                    placeholder="Repeat password"
                    required
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={docSpec}
                    onChange={(e) => setDocSpec(e.target.value)}
                    placeholder="Diagnostic Radiology"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Hospital / Centre
                  </label>
                  <input
                    type="text"
                    value={docHospital}
                    onChange={(e) => setDocHospital(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    License Number
                  </label>
                  <input
                    type="text"
                    value={docLicense}
                    onChange={(e) => setDocLicense(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11.5px] font-semibold text-[#334155]">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={docPhone}
                    onChange={(e) => setDocPhone(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#172033] outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <div className="mb-2.5 flex items-center gap-1.5 text-[11.5px] font-bold text-amber-900">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  Admin Verification Required
                </div>
                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-amber-900">
                      Admin User ID / Email
                    </label>
                    <input
                      type="text"
                      value={docAdminId}
                      onChange={(e) => setDocAdminId(e.target.value)}
                      required
                      className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-[#172033] outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-amber-900">
                      Current Admin Password
                    </label>
                    <input
                      type="password"
                      value={docAdminPw}
                      onChange={(e) => setDocAdminPw(e.target.value)}
                      placeholder="Re-enter your admin password to confirm"
                      required
                      className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs text-[#172033] outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {docError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11.5px] font-medium text-rose-700">
                  {docError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => !docSubmitting && setAddDocOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={docSubmitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                >
                  {docSubmitting && (
                    <ChasingSpinner
                      size={14}
                      trackColor="rgba(255,255,255,0.3)"
                      strokeColor="#ffffff"
                    />
                  )}
                  Verify &amp; Create Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
