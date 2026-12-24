import { Search, X } from "lucide-react";
import { ActivityAndTasksSection } from "@/components/dashboard/ActivityAndTasksSection";
import { AiPerformanceSection } from "@/components/dashboard/AiPerformanceSection";
import { KpiCardsGrid } from "@/components/dashboard/KpiCardsGrid";
import { RecentAiPredictionsTable } from "@/components/dashboard/RecentAiPredictionsTable";
import { RecentScanActivityTable } from "@/components/dashboard/RecentScanActivityTable";
import { ScanWorkflowSection } from "@/components/dashboard/ScanWorkflowSection";
import { StaffOverviewSection } from "@/components/dashboard/StaffOverviewSection";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  AI_PERFORMANCE_SUMMARY,
  AI_TREND_DATA,
  INITIAL_PENDING_TASKS,
  KPI_STATS,
  LABS_STAFF_SUMMARY,
  RADIOLOGIST_STAFF_SUMMARY,
  RECENT_AI_PREDICTIONS,
  RECENT_SCAN_ACTIVITY,
  SYSTEM_ACTIVITY_TIMELINE,
  WORKFLOW_STAGES,
} from "@/data/adminMockData";

interface AdminDashboardProps {
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
}

export default function AdminDashboard({
  globalSearch,
  onGlobalSearchChange,
}: AdminDashboardProps) {
  return (
    <div className="space-y-5">
      {/* Page Title Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              Admin Dashboard
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Illustrative Demo Data
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Hospital MRI workflow oversight, staff rosters, and operational AI
            pipeline metrics.
          </p>
        </div>

        {/* Mobile Global Search */}
        <div className="relative md:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <Input
            type="search"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Search Scan ID, Prediction ID..."
            aria-label="Search dashboard"
            className="h-9 bg-white pl-9 pr-8 text-xs"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => onGlobalSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#172033]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 1. KPI Summary Cards */}
      <KpiCardsGrid stats={KPI_STATS} />

      {/* 2. AI Performance Overview + Scan Workflow Overview */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <AiPerformanceSection
            summary={AI_PERFORMANCE_SUMMARY}
            trendDataByRange={AI_TREND_DATA}
          />
        </div>
        <div className="xl:col-span-4">
          <ScanWorkflowSection stages={WORKFLOW_STAGES} />
        </div>
      </div>

      {/* 3. Labs & Radiologist Staff Overview */}
      <StaffOverviewSection
        labs={LABS_STAFF_SUMMARY}
        radiologists={RADIOLOGIST_STAFF_SUMMARY}
      />

      {/* 4. Recent AI Prediction Activity Table */}
      <RecentAiPredictionsTable
        records={RECENT_AI_PREDICTIONS}
        globalSearch={globalSearch}
      />

      {/* 5. Recent Scan Activity Table */}
      <RecentScanActivityTable
        records={RECENT_SCAN_ACTIVITY}
        globalSearch={globalSearch}
      />

      {/* 6. Recent System Activity Timeline & Pending Tasks */}
      <ActivityAndTasksSection
        events={SYSTEM_ACTIVITY_TIMELINE}
        tasks={INITIAL_PENDING_TASKS}
      />
    </div>
  );
}
