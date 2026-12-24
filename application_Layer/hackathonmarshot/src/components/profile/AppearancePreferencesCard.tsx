import { Monitor, Moon, Palette, Save, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import type {
  AppearancePreferences,
  OrientationPreference,
  ThemePreference,
} from "@/types/profile";

interface AppearancePreferencesCardProps {
  prefs: AppearancePreferences;
  onChange: (patch: Partial<AppearancePreferences>) => void;
  onSave: () => void;
}

const THEMES: Array<{
  id: ThemePreference;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "light", label: "Light Mode", icon: Sun },
  { id: "dark", label: "Dark Mode", icon: Moon },
  { id: "system", label: "System Default", icon: Monitor },
];

const ORIENTATIONS: OrientationPreference[] = ["Axial", "Coronal", "Sagittal"];

export function AppearancePreferencesCard({
  prefs,
  onChange,
  onSave,
}: AppearancePreferencesCardProps) {
  return (
    <Card>
      <CardHeader className="border-b border-[#EDF1F7] pb-3">
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-[#2563EB]" />
          Appearance Preferences
        </CardTitle>
        <CardDescription>
          Stored in local React state only; does not alter the default clinical
          theme permanently.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 pt-4 text-xs">
        {/* Theme Selector */}
        <div>
          <p className="mb-2 font-semibold text-[#172033]">Theme</p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {THEMES.map((t) => {
              const Icon = t.icon;
              const isActive = prefs.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChange({ theme: t.id })}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors",
                    isActive
                      ? "border-[#2563EB] bg-blue-50 text-[#2563EB] ring-1 ring-[#2563EB]/20"
                      : "border-[#DCE2EC] bg-white text-[#475569] hover:bg-[#F5F7FA]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
          {prefs.theme !== "light" && (
            <p className="mt-2 text-[11px] text-[#64748B]">
              Note: Full dark-mode skinning is not enabled across existing pages
              in this demo; selection is saved in local state for preview.
            </p>
          )}
        </div>

        {/* Display Toggles */}
        <div className="space-y-3 border-t border-[#EDF1F7] pt-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium text-[#172033]">
                Compact View
              </p>
              <p className="text-xs text-[#64748B]">
                Tighter spacing on data cards and lists (local preference).
              </p>
            </div>
            <Switch
              checked={prefs.compactView}
              onCheckedChange={(checked) => onChange({ compactView: checked })}
              aria-label="Toggle Compact View"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium text-[#172033]">
                Show Dashboard Statistics
              </p>
              <p className="text-xs text-[#64748B]">
                Display KPI summary cards at the top of the workspace.
              </p>
            </div>
            <Switch
              checked={prefs.showDashboardStats}
              onCheckedChange={(checked) =>
                onChange({ showDashboardStats: checked })
              }
              aria-label="Toggle Show Dashboard Statistics"
            />
          </div>
        </div>

        {/* Default MRI Viewing Orientation */}
        <div className="border-t border-[#EDF1F7] pt-4">
          <p className="mb-2 font-semibold text-[#172033]">
            Default MRI Viewing Orientation
          </p>
          <div className="inline-flex rounded-lg border border-[#DCE2EC] bg-[#F8FAFC] p-1">
            {ORIENTATIONS.map((orientation) => {
              const isActive = prefs.defaultOrientation === orientation;
              return (
                <button
                  key={orientation}
                  type="button"
                  onClick={() => onChange({ defaultOrientation: orientation })}
                  className={cn(
                    "rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-[#2563EB] text-white shadow-sm"
                      : "text-[#475569] hover:text-[#172033]"
                  )}
                >
                  {orientation}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end border-t border-[#EDF1F7] pt-3">
          <Button type="button" size="sm" onClick={onSave} className="gap-1.5">
            <Save className="h-3.5 w-3.5" />
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
