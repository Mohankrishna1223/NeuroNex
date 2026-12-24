import { useMemo, useState } from "react";
import { Download, Info, RefreshCw } from "lucide-react";
import { AnalyticsKpiGrid } from "@/components/analytics/AnalyticsKpiGrid";
import { ConfidenceDistributionChart } from "@/components/analytics/ConfidenceDistributionChart";
import { ModelComparisonTable } from "@/components/analytics/ModelComparisonTable";
import { PredictionTrendsChart } from "@/components/analytics/PredictionTrendsChart";
import { ProcessingPerformanceChart } from "@/components/analytics/ProcessingPerformanceChart";
import { RecentAnalyticsActivityTable } from "@/components/analytics/RecentAnalyticsActivityTable";
import { ScanTypeAnalyticsSection } from "@/components/analytics/ScanTypeAnalyticsSection";
import { StatusDonutChart } from "@/components/analytics/StatusDonutChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AI_ANALYTICS_RECORDS,
  ANALYTICS_SNAPSHOTS,
  DATE_RANGE_OPTIONS,
  MODEL_COMPARISON_ROWS,
  MODEL_VERSION_OPTIONS,
} from "@/data/aiAnalyticsMockData";
import type {
  AnalyticsDateRange,
  AnalyticsKpiCardData,
  AnalyticsModelFilter,
} from "@/types/aiAnalytics";

interface AiAnalyticsProps {
  globalSearch: string;
}

const MODEL_MULTIPLIER: Record<AnalyticsModelFilter, number> = {
  All: 1,
  "mri-seg-v2.4.1": 0.59,
  "mri-seg-v2.4.0": 0.31,
  "mri-seg-v2.3.2": 0.1,
};

function scaleInt(value: number, factor: number): number {
  if (factor === 1) return value;
  return Math.max(0, Math.round(value * factor));
}

export default function AiAnalytics({ globalSearch }: AiAnalyticsProps) {
  const [dateRange, setDateRange] = useState<AnalyticsDateRange>("7D");
  const [modelVersion, setModelVersion] = useState<AnalyticsModelFilter>("All");
  const [scanTypeFilter, setScanTypeFilter] = useState<string>("All");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [tableSearch, setTableSearch] = useState<string>("");
  const [refreshTick, setRefreshTick] = useState<number>(0);
  const [lastRefreshed, setLastRefreshed] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      setRefreshTick((t) => t + 1);
      setLastRefreshed(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
      setIsRefreshing(false);
    }, 350);
  };

  const activeSnapshot = useMemo(() => {
    const base = ANALYTICS_SNAPSHOTS[dateRange];
    const factor = MODEL_MULTIPLIER[modelVersion];
    // Tiny deterministic ripple on refresh (never alters default initial 7D/All numbers)
    const jitter = refreshTick === 0 ? 0 : (refreshTick % 2 === 0 ? -1 : 1);

    if (factor === 1 && jitter === 0) {
      return base;
    }

    const successful = Math.max(0, scaleInt(base.successful, factor) + jitter);
    const failed = scaleInt(base.failed, factor);
    const pending = scaleInt(base.pending, factor);
    const total = successful + failed + pending;

    const timeOffset =
      modelVersion === "mri-seg-v2.4.1"
        ? -0.3
        : modelVersion === "mri-seg-v2.4.0"
          ? 0.3
          : modelVersion === "mri-seg-v2.3.2"
            ? 1.1
            : 0;
    const confOffset =
      modelVersion === "mri-seg-v2.4.1"
        ? 0.8
        : modelVersion === "mri-seg-v2.4.0"
          ? -0.8
          : modelVersion === "mri-seg-v2.3.2"
            ? -2.5
            : 0;

    return {
      ...base,
      total,
      successful,
      failed,
      pending,
      avgProcessingTimeSec: Number(
        Math.max(1.5, base.avgProcessingTimeSec + timeOffset).toFixed(1)
      ),
      avgConfidenceScore: Number(
        Math.min(99.5, Math.max(70, base.avgConfidenceScore + confOffset)).toFixed(1)
      ),
      trend: base.trend.map((pt) => ({
        ...pt,
        successful: scaleInt(pt.successful, factor),
        failed: scaleInt(pt.failed, factor),
        pending: scaleInt(pt.pending, factor),
      })),
      processingTimes: base.processingTimes.map((pt) => ({
        ...pt,
        avgSec: Number(Math.max(1.8, pt.avgSec + timeOffset).toFixed(1)),
        fastestSec: Number(Math.max(1.2, pt.fastestSec + timeOffset * 0.6).toFixed(1)),
        slowestSec: Number(Math.max(3.0, pt.slowestSec + timeOffset * 1.2).toFixed(1)),
      })),
      confidenceDistribution: base.confidenceDistribution.map((b) => ({
        ...b,
        count: scaleInt(b.count, factor),
      })),
      scanTypeBreakdown: base.scanTypeBreakdown.map((item) => {
        const s = scaleInt(item.successful, factor);
        const f = scaleInt(item.failed, factor);
        const p = scaleInt(item.pending, factor);
        const t = s + f + p;
        return {
          ...item,
          successful: s,
          failed: f,
          pending: p,
          total: t,
          percentage: total > 0 ? Number(((t / total) * 100).toFixed(1)) : 0,
        };
      }),
    };
  }, [dateRange, modelVersion, refreshTick]);

  const kpiItems: AnalyticsKpiCardData[] = [
    {
      id: "total-predictions",
      label: "Total AI Predictions",
      value: activeSnapshot.total.toLocaleString(),
      comparison: activeSnapshot.comparisonTotal,
      trend: "up",
      trendTone: "info",
      iconKey: "total",
    },
    {
      id: "successfully-processed",
      label: "Successfully Processed",
      value: activeSnapshot.successful.toLocaleString(),
      comparison: activeSnapshot.comparisonSuccess,
      trend: "up",
      trendTone: "success",
      iconKey: "success",
    },
    {
      id: "failed-predictions",
      label: "Failed Predictions",
      value: activeSnapshot.failed.toLocaleString(),
      comparison: activeSnapshot.comparisonFailed,
      trend: "down",
      trendTone: "danger",
      iconKey: "failed",
    },
    {
      id: "pending-predictions",
      label: "Pending Predictions",
      value: activeSnapshot.pending.toLocaleString(),
      comparison: activeSnapshot.comparisonPending,
      trend: "neutral",
      trendTone: "warning",
      iconKey: "pending",
    },
    {
      id: "avg-processing-time",
      label: "Average Processing Time",
      value: `${activeSnapshot.avgProcessingTimeSec.toFixed(1)}s`,
      comparison: activeSnapshot.comparisonTime,
      trend: "down",
      trendTone: "success",
      iconKey: "time",
    },
    {
      id: "avg-confidence",
      label: "Average Confidence Score",
      value: `${activeSnapshot.avgConfidenceScore.toFixed(1)}%`,
      comparison: activeSnapshot.comparisonConfidence,
      trend: "up",
      trendTone: "info",
      iconKey: "confidence",
    },
  ];

  const effectiveSearch = (tableSearch || globalSearch).trim().toLowerCase();

  const filteredRecords = useMemo(() => {
    return AI_ANALYTICS_RECORDS.filter((rec) => {
      const matchesRange = rec.rangeBucket.includes(dateRange);
      const matchesModel =
        modelVersion === "All" || rec.modelVersion === modelVersion;
      const matchesType =
        scanTypeFilter === "All" || rec.scanType === scanTypeFilter;
      const matchesStatus =
        statusFilter === "All" || rec.processingStatus === statusFilter;
      const matchesQuery =
        !effectiveSearch ||
        rec.predictionId.toLowerCase().includes(effectiveSearch) ||
        rec.scanId.toLowerCase().includes(effectiveSearch);
      return (
        matchesRange &&
        matchesModel &&
        matchesType &&
        matchesStatus &&
        matchesQuery
      );
    });
  }, [dateRange, modelVersion, scanTypeFilter, statusFilter, effectiveSearch]);

  const filteredModels = useMemo(() => {
    if (modelVersion === "All") return MODEL_COMPARISON_ROWS;
    return MODEL_COMPARISON_ROWS.filter((m) => m.version === modelVersion);
  }, [modelVersion]);

  const handleClearFilters = () => {
    setDateRange("7D");
    setModelVersion("All");
    setScanTypeFilter("All");
    setStatusFilter("All");
    setTableSearch("");
  };

  const hasActiveFilters =
    dateRange !== "7D" ||
    modelVersion !== "All" ||
    scanTypeFilter !== "All" ||
    statusFilter !== "All" ||
    Boolean(tableSearch);

  const handleExportCsv = () => {
    const header = [
      "Prediction ID",
      "Scan ID",
      "Model Version",
      "Scan Type",
      "Prediction Date",
      "Processing Duration (s)",
      "Confidence Score (%)",
      "Processing Status",
      "Demo Notice",
    ];

    const rows = filteredRecords.map((r) => [
      r.predictionId,
      r.scanId,
      r.modelVersion,
      r.scanType,
      r.predictionDate,
      r.processingDurationSec !== null ? r.processingDurationSec.toFixed(1) : "",
      r.confidenceScore !== null ? r.confidenceScore.toFixed(1) : "",
      r.processingStatus,
      "Illustrative Demo Data Only",
    ]);

    const csv = [header, ...rows]
      .map((line) =>
        line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `ai-analytics-demo-${dateRange.toLowerCase()}-${modelVersion.toLowerCase()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const modelLabel =
    MODEL_VERSION_OPTIONS.find((m) => m.value === modelVersion)?.label ??
    "All Model Versions";

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              AI Analytics
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Illustrative Demo Analytics
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Monitor AI prediction activity, processing performance, and scan
            analysis trends.
          </p>
        </div>

        {/* Header Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as AnalyticsDateRange)}
            className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-3 text-xs font-medium text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            {DATE_RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Select model version"
            value={modelVersion}
            onChange={(e) =>
              setModelVersion(e.target.value as AnalyticsModelFilter)
            }
            className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-3 text-xs font-medium text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            {MODEL_VERSION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-9 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>

          <Button
            size="sm"
            onClick={handleExportCsv}
            className="h-9 px-3.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export Analytics
          </Button>
        </div>
      </div>

      {/* Data Integrity Banner */}
      <div className="flex flex-col gap-1 rounded-xl border border-blue-200 bg-blue-50/75 px-3.5 py-2.5 text-xs text-[#1E3A8A] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] sm:mt-0" />
          <span>
            <strong>Administrative Monitoring Only:</strong> All figures and
            logs below are illustrative demo data. Successful processing and
            confidence scores do <strong>not</strong> represent clinical
            accuracy or diagnosis.
          </span>
        </div>
        <span className="shrink-0 pl-6 text-[11px] font-medium text-[#1D4ED8] sm:pl-0">
          Updated {lastRefreshed}
        </span>
      </div>

      {/* KPI Cards */}
      <AnalyticsKpiGrid items={kpiItems} />

      {/* AI Prediction Trends + Status Distribution Donut */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <PredictionTrendsChart
            data={activeSnapshot.trend}
            dateRange={dateRange}
            modelLabel={modelLabel}
          />
        </div>
        <div className="xl:col-span-4">
          <StatusDonutChart
            successful={activeSnapshot.successful}
            failed={activeSnapshot.failed}
            pending={activeSnapshot.pending}
          />
        </div>
      </div>

      {/* Processing Performance + Confidence Distribution */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ProcessingPerformanceChart data={activeSnapshot.processingTimes} />
        <ConfidenceDistributionChart
          data={activeSnapshot.confidenceDistribution}
        />
      </div>

      {/* Scan Type Analytics */}
      <ScanTypeAnalyticsSection items={activeSnapshot.scanTypeBreakdown} />

      {/* Model Version Operational Comparison */}
      <ModelComparisonTable rows={filteredModels} />

      {/* Recent AI Analytics Activity Table */}
      <RecentAnalyticsActivityTable
        records={filteredRecords}
        searchQuery={tableSearch}
        onSearchQueryChange={setTableSearch}
        scanTypeFilter={scanTypeFilter}
        onScanTypeFilterChange={setScanTypeFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />
    </div>
  );
}
