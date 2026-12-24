import { useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ForgotPasswordModal } from "@/components/auth/ForgotPasswordModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { DEMO_ACCOUNTS } from "@/data/mockAuthData";
import type { UserRole } from "@/types/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [identifierError, setIdentifierError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleAutofillDemo = (role: UserRole) => {
    const account = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (!account) return;
    setIdentifier(account.email);
    setPassword(account.demoPassword);
    setIdentifierError(null);
    setPasswordError(null);
    setAuthError(null);
  };

  const validate = (): boolean => {
    let valid = true;

    const trimmedId = identifier.trim();
    if (!trimmedId) {
      setIdentifierError("Email or User ID is required.");
      valid = false;
    } else if (trimmedId.includes("@") && !EMAIL_RE.test(trimmedId)) {
      setIdentifierError("Please enter a valid email address.");
      valid = false;
    } else {
      setIdentifierError(null);
    }

    if (!password) {
      setPasswordError("Password is required.");
      valid = false;
    } else {
      setPasswordError(null);
    }

    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!validate()) return;

    setIsSubmitting(true);
    const result = await login({
      identifier,
      password,
      rememberMe,
    });
    setIsSubmitting(false);

    if (!result.success || !result.session) {
      setAuthError(result.error ?? "Sign in failed. Please check credentials.");
      return;
    }

    navigate(result.session.dashboardPath, { replace: true });
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Email / User ID */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-identifier"
            className="block text-xs font-semibold text-slate-200"
          >
            Email or User ID <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300/70" />
            <Input
              id="login-identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (identifierError) setIdentifierError(null);
                if (authError) setAuthError(null);
              }}
              placeholder="e.g. radiologist@brainmri.demo or RAD-2048"
              className="border-cyan-400/25 bg-[#0A1931]/75 pl-9 text-white placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-cyan-400/25"
            />
          </div>
          {identifierError && (
            <p role="alert" className="text-xs font-medium text-rose-300">
              {identifierError}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold text-slate-200"
          >
            Password <span className="text-rose-400">*</span>
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300/70" />
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError(null);
                if (authError) setAuthError(null);
              }}
              placeholder="Enter password"
              className="border-cyan-400/25 bg-[#0A1931]/75 pl-9 pr-10 text-white placeholder:text-slate-400 focus-visible:border-cyan-400 focus-visible:ring-cyan-400/25"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300/80 transition-colors hover:text-white"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {passwordError && (
            <p role="alert" className="text-xs font-medium text-rose-300">
              {passwordError}
            </p>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <label className="inline-flex cursor-pointer select-none items-center gap-2 text-slate-300">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-cyan-400/40 bg-[#0A1931]/80 text-[#2563EB] focus:ring-cyan-400/30"
            />
            Remember Me
          </label>

          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            className="font-medium text-cyan-300 hover:text-cyan-200 hover:underline"
          >
            Forgot Password?
          </button>
        </div>

        {/* Invalid Credentials Error */}
        {authError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-400/35 bg-rose-950/60 px-3.5 py-2.5 text-xs font-medium text-rose-100"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{authError}</span>
          </div>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className="w-full font-semibold"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing In...
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              Sign In
            </>
          )}
        </Button>

        {/* Compact Demo Credentials Reference */}
        <div className="rounded-xl border border-cyan-400/20 bg-[#050F21]/70 p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-200/80">
              Demo Credentials (Click to Fill)
            </p>
            <span className="rounded border border-amber-400/30 bg-amber-400/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-200">
              Demo Only
            </span>
          </div>
          <div className="space-y-1.5 text-[11px]">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleAutofillDemo(acc.role)}
                className="flex w-full items-center justify-between gap-2 rounded-md border border-transparent px-2 py-1 text-left transition-colors hover:border-cyan-400/30 hover:bg-cyan-400/10"
              >
                <span className="font-semibold capitalize text-white">
                  {acc.role}
                </span>
                <span className="truncate font-mono text-[10.5px] text-cyan-100/80">
                  {acc.email} · {acc.demoPassword}
                </span>
              </button>
            ))}
          </div>
        </div>
      </form>

      <ForgotPasswordModal
        open={forgotOpen}
        onOpenChange={setForgotOpen}
        defaultEmail={identifier.includes("@") ? identifier : ""}
      />
    </>
  );
}
