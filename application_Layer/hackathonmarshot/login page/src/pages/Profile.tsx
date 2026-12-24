import { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  History,
  Info,
  Shield,
  User,
  X,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AccountSettingsCard } from "@/components/profile/AccountSettingsCard";
import { AppearancePreferencesCard } from "@/components/profile/AppearancePreferencesCard";
import {
  CredentialsCard,
  WorkPreferencesCard,
} from "@/components/profile/CredentialsAndWorkCards";
import { NotificationPreferencesCard } from "@/components/profile/NotificationPreferencesCard";
import { PersonalInfoCard } from "@/components/profile/PersonalInfoCard";
import { ProfessionalInfoCard } from "@/components/profile/ProfessionalInfoCard";
import { ProfileOverviewCard } from "@/components/profile/ProfileOverviewCard";
import { RecentAccountActivityCard } from "@/components/profile/RecentAccountActivityCard";
import { INITIAL_NOTIFICATIONS } from "@/data/mockData";
import {
  INITIAL_ACCOUNT_ACTIVITY,
  INITIAL_ACCOUNT_INFO,
  INITIAL_APPEARANCE_PREFS,
  INITIAL_CREDENTIALS,
  INITIAL_NOTIFICATION_PREFS,
  INITIAL_PERSONAL_INFO,
  INITIAL_PROFESSIONAL_INFO,
  INITIAL_WORK_PREFS,
} from "@/data/profileMockData";
import { cn } from "@/lib/utils";
import type { NavItemId, NotificationItem } from "@/types/dashboard";
import type {
  AccountActivityItem,
  AppearancePreferences,
  NotificationPreferences,
  PersonalInfo,
  ProfessionalInfo,
  WorkPreferences,
} from "@/types/profile";

type ProfileTab = "profile" | "account" | "preferences" | "activity";

const NAV_LABELS: Record<NavItemId, string> = {
  dashboard: "Dashboard",
  "assigned-scans": "Assigned Scans",
  "scan-review": "Scan Review",
  "ai-analysis": "AI Analysis",
  reports: "Reports",
  patients: "Patients",
  profile: "Profile",
  logout: "Logout",
};

function nowLabel(): string {
  const now = new Date();
  const date = now.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
  const time = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${date} · ${time}`;
}

export default function Profile() {
  const [activeTab, setActiveTab] = useState<ProfileTab>("profile");
  const [headerSearch, setHeaderSearch] = useState("");
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  const [professional, setProfessional] = useState<ProfessionalInfo>(
    INITIAL_PROFESSIONAL_INFO
  );
  const [personal, setPersonal] = useState<PersonalInfo>(INITIAL_PERSONAL_INFO);
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPreferences>(INITIAL_NOTIFICATION_PREFS);
  const [appearancePrefs, setAppearancePrefs] = useState<AppearancePreferences>(
    INITIAL_APPEARANCE_PREFS
  );
  const [workPrefs, setWorkPrefs] =
    useState<WorkPreferences>(INITIAL_WORK_PREFS);
  const [activities, setActivities] = useState<AccountActivityItem[]>(
    INITIAL_ACCOUNT_ACTIVITY
  );

  const [editProfOpen, setEditProfOpen] = useState(false);
  const [toast, setToast] = useState<{
    kind: "success" | "info";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const recordSessionActivity = (activity: string, description: string) => {
    setActivities((prev) => [
      {
        id: `act-sess-${Date.now()}`,
        activity,
        description,
        date: nowLabel(),
        status: "Completed",
        isSample: false,
      },
      ...prev.slice(0, 7),
    ]);
  };

  const handleSaveProfessional = (next: ProfessionalInfo) => {
    setProfessional(next);
    recordSessionActivity(
      "Profile Updated",
      "Professional information updated locally (demo state)."
    );
    setToast({
      kind: "success",
      text: "Professional information saved locally in React state.",
    });
  };

  const handleSavePersonal = (next: PersonalInfo) => {
    setPersonal(next);
    recordSessionActivity(
      "Profile Updated",
      "Personal information updated locally (demo state)."
    );
    setToast({
      kind: "success",
      text: "Personal information saved locally in React state.",
    });
  };

  const handleSaveNotificationPrefs = () => {
    setToast({
      kind: "success",
      text: "Notification preferences saved locally (demo state).",
    });
  };

  const handleSaveAppearancePrefs = () => {
    setToast({
      kind: "success",
      text: "Appearance preferences saved locally in React state.",
    });
  };

  const handleSaveWorkPrefs = () => {
    setToast({
      kind: "success",
      text: "Work preferences saved locally in React state.",
    });
  };

  const handleSidebarPlaceholder = (id: NavItemId) => {
    if (id === "logout") {
      setToast({
        kind: "info",
        text: "Demo mode: Logout is a frontend-only placeholder action.",
      });
      return;
    }
    if (id === "profile") return;
    setToast({
      kind: "info",
      text: `${NAV_LABELS[id]} placeholder selected.`,
    });
  };

  const handleProfileAction = (action: NavItemId | "preferences") => {
    if (action === "preferences") {
      setActiveTab("preferences");
      return;
    }
    handleSidebarPlaceholder(action);
  };

  const tabs: Array<{
    id: ProfileTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "profile", label: "Profile & Credentials", icon: User },
    { id: "account", label: "Account & Security", icon: Shield },
    { id: "preferences", label: "Notifications & Appearance", icon: Bell },
    { id: "activity", label: "Recent Activity", icon: History },
  ];

  return (
    <DashboardLayout
      headerTitle="My Profile"
      headerSubtitle="Manage your professional information and account preferences."
      searchPlaceholder="Search settings..."
      activeNav="profile"
      onSelectNav={handleSidebarPlaceholder}
      searchQuery={headerSearch}
      onSearchChange={setHeaderSearch}
      notifications={notifications}
      onMarkAsRead={(id) =>
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        )
      }
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      }
      onSelectNotification={() => {
        setToast({
          kind: "info",
          text: "Opened notification preview (demo mode).",
        });
      }}
      onProfileAction={handleProfileAction}
      pendingCount={8}
      flaggedCount={4}
    >
      <div className="space-y-5">
        {toast && (
          <div
            role="status"
            className={
              toast.kind === "success"
                ? "flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900"
                : "flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-medium text-[#1E3A8A]"
            }
          >
            <div className="flex items-center gap-2">
              {toast.kind === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Info className="h-4 w-4 shrink-0 text-[#2563EB]" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded p-0.5 hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Two-column desktop layout */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Section: Profile Overview */}
          <div className="lg:col-span-4 xl:col-span-3">
            <ProfileOverviewCard
              professional={professional}
              account={INITIAL_ACCOUNT_INFO}
              onEditProfile={() => {
                setActiveTab("profile");
                setEditProfOpen(true);
              }}
            />
          </div>

          {/* Right Section: Tabbed Profile Details */}
          <div className="min-w-0 space-y-5 lg:col-span-8 xl:col-span-9">
            <div
              className="flex flex-wrap gap-2 rounded-xl border border-[#E5E9F2] bg-white p-2 shadow-card"
              role="tablist"
              aria-label="Profile settings tabs"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-[#2563EB] text-white shadow-sm"
                        : "text-[#475569] hover:bg-[#F5F7FA] hover:text-[#172033]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {activeTab === "profile" && (
              <div className="space-y-5">
                <ProfessionalInfoCard
                  info={professional}
                  editOpen={editProfOpen}
                  onEditOpenChange={setEditProfOpen}
                  onSave={handleSaveProfessional}
                />
                <PersonalInfoCard
                  info={personal}
                  onSave={handleSavePersonal}
                />
                <CredentialsCard credentials={INITIAL_CREDENTIALS} />
              </div>
            )}

            {activeTab === "account" && (
              <AccountSettingsCard
                account={INITIAL_ACCOUNT_INFO}
                onPasswordDemoSubmit={(_, message) =>
                  setToast({ kind: "success", text: message })
                }
              />
            )}

            {activeTab === "preferences" && (
              <div className="space-y-5">
                <NotificationPreferencesCard
                  prefs={notificationPrefs}
                  onChange={(patch) =>
                    setNotificationPrefs((prev) => ({ ...prev, ...patch }))
                  }
                  onSave={handleSaveNotificationPrefs}
                />
                <AppearancePreferencesCard
                  prefs={appearancePrefs}
                  onChange={(patch) =>
                    setAppearancePrefs((prev) => ({ ...prev, ...patch }))
                  }
                  onSave={handleSaveAppearancePrefs}
                />
                <WorkPreferencesCard
                  prefs={workPrefs}
                  onChange={(patch) =>
                    setWorkPrefs((prev) => ({ ...prev, ...patch }))
                  }
                  onSave={handleSaveWorkPrefs}
                />
              </div>
            )}

            {activeTab === "activity" && (
              <RecentAccountActivityCard items={activities} />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
