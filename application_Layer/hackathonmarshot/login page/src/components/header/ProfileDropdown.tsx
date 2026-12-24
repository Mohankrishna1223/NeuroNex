import {
  ChevronDown,
  LogOut,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { RADIOLOGIST_PROFILE } from "@/data/mockData";
import type { NavItemId } from "@/types/dashboard";

interface ProfileDropdownProps {
  onAction: (action: NavItemId | "preferences") => void;
}

export function ProfileDropdown({ onAction }: ProfileDropdownProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleMenuAction = (action: NavItemId | "preferences") => {
    if (action === "logout") {
      logout();
      navigate("/login", { replace: true });
      return;
    }
    onAction(action);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2.5 rounded-lg border border-transparent px-1.5 py-1 text-left transition-colors hover:border-[#E5E9F2] hover:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          aria-label="Open profile menu"
        >
          <Avatar className="h-8 w-8 border border-[#DCE2EC]">
            <AvatarFallback className="bg-[#101D35] text-xs font-semibold text-white">
              {RADIOLOGIST_PROFILE.initials}
            </AvatarFallback>
          </Avatar>
          <div className="hidden min-w-0 sm:block">
            <p className="truncate text-[13px] font-semibold leading-tight text-[#172033]">
              {RADIOLOGIST_PROFILE.shortName}
            </p>
            <p className="truncate text-[11px] leading-tight text-[#64748B]">
              Radiology
            </p>
          </div>
          <ChevronDown className="hidden h-3.5 w-3.5 text-[#64748B] sm:block" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-0.5 py-0.5">
            <p className="text-[13px] font-semibold text-[#172033]">
              {RADIOLOGIST_PROFILE.name}
            </p>
            <p className="text-xs text-[#64748B]">
              {RADIOLOGIST_PROFILE.email}
            </p>
            <p className="pt-1 text-[11px] font-medium text-[#2563EB]">
              {RADIOLOGIST_PROFILE.shift}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onAction("profile")}>
          <User className="h-4 w-4 text-[#64748B]" />
          <span>My Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onAction("preferences")}>
          <Settings className="h-4 w-4 text-[#64748B]" />
          <span>Display Preferences</span>
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span className="text-xs text-[#64748B]">
            Hospital ID: {RADIOLOGIST_PROFILE.hospitalId}
          </span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleMenuAction("logout")}
          className="text-rose-600 focus:bg-rose-50 focus:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
