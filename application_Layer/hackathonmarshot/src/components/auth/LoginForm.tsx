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
      </form>

      <ForgotPasswordModal
        open={forgotOpen}
        onOpenChange={setForgotOpen}
        defaultEmail={identifier.includes("@") ? identifier : ""}
      />
    </>
  );
}
