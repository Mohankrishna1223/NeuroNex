import { CheckCircle2, FlaskConical, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import { ROLE_OPTIONS } from "@/data/mockAuthData";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/auth";

interface RoleSelectorProps {
  selectedRole: UserRole | null;
  onSelectRole: (role: UserRole) => void;
  error?: string | null;
}

const ROLE_ICONS: Record<
  UserRole,
  React.ComponentType<{ className?: string }>
> = {
  admin: ShieldCheck,
  labs: FlaskConical,
  radiologist: Stethoscope,
  patient: UserRound,
};

export function RoleSelector({
  selectedRole,
  onSelectRole,
  error,
}: RoleSelectorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[#172033]">
          Select Your Role <span className="text-rose-500">*</span>
        </span>
        {selectedRole && (
          <span className="text-[11px] font-medium capitalize text-[#2563EB]">
            Selected: {selectedRole}
          </span>
        )}
      </div>

      <div
        role="radiogroup"
        aria-label="Select user role"
        className="grid grid-cols-1 gap-2 sm:grid-cols-3"
      >
        {ROLE_OPTIONS.map((option) => {
          const Icon = ROLE_ICONS[option.id];
          const isSelected = selectedRole === option.id;

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectRole(option.id)}
              className={cn(
                "relative flex flex-col items-start rounded-xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/30",
                isSelected
                  ? "border-[#2563EB] bg-blue-50/75 ring-1 ring-[#2563EB]/25"
                  : "border-[#DCE2EC] bg-white hover:border-[#94A3B8] hover:bg-[#FAFBFD]"
              )}
            >
              {isSelected && (
                <CheckCircle2 className="absolute right-2.5 top-2.5 h-4 w-4 text-[#2563EB]" />
              )}
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg",
                  isSelected
                    ? "bg-[#2563EB] text-white"
                    : "bg-[#EEF2F7] text-[#475569]"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <p
                className={cn(
                  "mt-2 text-xs font-semibold leading-tight",
                  isSelected ? "text-[#1E3A8A]" : "text-[#172033]"
                )}
              >
                {option.label}
              </p>
              <p className="mt-0.5 text-[10.5px] leading-snug text-[#64748B]">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
