import { Bell, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import type { NotificationPreferences } from "@/types/profile";

interface NotificationPreferencesCardProps {
  prefs: NotificationPreferences;
  onChange: (patch: Partial<NotificationPreferences>) => void;
  onSave: () => void;
}

const ITEMS: Array<{
  key: keyof NotificationPreferences;
  label: string;
  description: string;
}> = [
  {
    key: "newScanAssigned",
    label: "New MRI Scan Assigned",
    description: "Alert when a new brain MRI study is added to your queue.",
  },
  {
    key: "aiAnalysisCompleted",
    label: "AI Analysis Completed",
    description: "Notify when preliminary automated screening finishes.",
  },
  {
    key: "reportPendingFinalization",
    label: "Report Pending Finalization",
    description: "Reminder for reports awaiting final sign-off.",
  },
  {
    key: "reportFinalized",
    label: "Report Finalized",
    description: "Confirmation notice when a report is marked finalized.",
  },
  {
    key: "patientRecordUpdated",
    label: "Patient Record Updated",
    description: "Notify on changes to assigned sample patient records.",
  },
  {
    key: "systemNotifications",
    label: "System Notifications",
    description: "Interface notices and scheduled maintenance banners.",
  },
  {
    key: "emailNotifications",
    label: "Email Notifications",
    description: "Demonstration toggle only — no external emails are sent.",
  },
];

export function NotificationPreferencesCard({
  prefs,
  onChange,
  onSave,
}: NotificationPreferencesCardProps) {
  return (
    <Card>
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#2563EB]" />
          Notification Preferences
        </CardTitle>
        <CardDescription>
          Manage local UI notification toggles. No external push/email services
          are connected.
        </CardDescription>
      </CardHeader>

      <CardContent className="divide-y divide-[#EDF1F7] p-0">
        {ITEMS.map((item) => {
          const enabled = prefs[item.key];
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 px-5 py-3.5"
            >
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-[#172033]">
                  {item.label}
                </p>
                <p className="text-xs text-[#64748B]">{item.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <span
                  className={
                    enabled
                      ? "hidden text-[11px] font-semibold text-emerald-700 sm:inline"
                      : "hidden text-[11px] font-medium text-[#94A3B8] sm:inline"
                  }
                >
                  {enabled ? "Enabled" : "Disabled"}
                </span>
                <Switch
                  checked={enabled}
                  onCheckedChange={(checked) =>
                    onChange({ [item.key]: checked })
                  }
                  aria-label={`Toggle ${item.label}`}
                />
              </div>
            </div>
          );
        })}

        <div className="flex justify-end bg-[#FAFBFD] px-5 py-3.5">
          <Button type="button" size="sm" onClick={onSave} className="gap-1.5">
            <Save className="h-3.5 w-3.5" />
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
