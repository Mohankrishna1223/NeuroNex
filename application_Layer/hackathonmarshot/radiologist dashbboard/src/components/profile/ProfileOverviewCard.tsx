import { Building2, Mail, Pencil, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { AccountInfo, ProfessionalInfo } from "@/types/profile";

interface ProfileOverviewCardProps {
  professional: ProfessionalInfo;
  account: AccountInfo;
  onEditProfile: () => void;
}

export function ProfileOverviewCard({
  professional,
  account,
  onEditProfile,
}: ProfileOverviewCardProps) {
  const initials = professional.fullName
    .replace(/^Dr\.\s*/i, "")
    .replace(/,.*$/, "")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <Card className="overflow-hidden">
      <div className="h-20 bg-[#101D35]" />
      <CardContent className="-mt-10 px-6 pb-6">
        <div className="flex flex-col items-center text-center">
          <Avatar className="h-20 w-20 border-4 border-white shadow-sm">
            <AvatarFallback className="bg-[#2563EB] text-lg font-bold text-white">
              {initials || "AM"}
            </AvatarFallback>
          </Avatar>

          <h2 className="mt-3 text-lg font-semibold text-[#172033]">
            {professional.fullName}
          </h2>
          <p className="text-xs font-medium text-[#2563EB]">
            {professional.designation}
          </p>
          <p className="mt-0.5 text-xs text-[#64748B]">
            {professional.department}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <Badge
              variant={account.accountStatus === "Active" ? "success" : "secondary"}
            >
              {account.accountStatus}
            </Badge>
            <Badge variant="outline" className="font-mono text-[10.5px]">
              {professional.radiologistId}
            </Badge>
          </div>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-[#EDF1F7] pt-4 text-xs text-[#475569]">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-4 w-4 shrink-0 text-[#94A3B8]" />
            <span className="truncate">{professional.institutionName}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail className="h-4 w-4 shrink-0 text-[#94A3B8]" />
            <span className="truncate">{professional.workEmail}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Demo profile · Local state only</span>
          </div>
        </div>

        <Button
          type="button"
          onClick={onEditProfile}
          className="mt-5 w-full gap-1.5"
        >
          <Pencil className="h-4 w-4" />
          Edit Profile
        </Button>
      </CardContent>
    </Card>
  );
}
