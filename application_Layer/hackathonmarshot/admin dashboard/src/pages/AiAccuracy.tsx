import { useMemo, useState } from "react";
import { Download, RefreshCw, Search, X } from "lucide-react";
import { AccuracyKpiSections } from "@/components/ai-accuracy/AccuracyKpiSections";
import { AccuracyStatusBanners } from "@/components/ai-accuracy/AccuracyStatusBanners";
import { EvaluationDatasetSection } from "@/components/ai-accuracy/EvaluationDatasetSection";
import { ModelAccuracyComparisonTable } from "@/components/ai-accuracy/ModelAccuracyComparisonTable";
import { ModelAccuracyEvaluationCard } from "@/components/ai-accuracy/ModelAccuracyEvaluationCard";
import { PerformanceTrendsGrid } from "@/components/ai-accuracy/PerformanceTrendsGrid";
import { ProcessingSuccessSection } from "@/components/ai-accuracy/ProcessingSuccessSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ACCURACY_DATASET_OPTIONS,
  ACCURACY_MODEL_OPTIONS,
  ACCURACY_MODEL_ROWS,
  ACCURACY_RANGE_OPTIONS,
  EVALUATION_DATASET_RECORDS,
  RELIABILITY_SNAPSHOTS,
} from "@/data/aiAccuracyMockData";
import type {
  AccuracyDateRange,
  AccuracyModelFilter,
  EvaluationDatasetFilter,
  EvaluationStatusFilter,
} from "@/types/aiAccuracy";

const MODEL_FACTOR: Record<AccuracyModelFilter, number> = {
  All: 1,
  "mri-seg-v2.4.1": 0.59,
  "mri-seg-v2.4.0": 0.31,
  "mri-seg-v2.3.2": 0.1,
};

function scale(value: number, factor: number): number {
  if (factor === 1) return value;
  return Math.max(0, Math.round(value * factor));
}

export default function AiAccuracy() {
  const [dateRange, setDateRange] = useState<AccuracyDateRange>("7D");
  const [modelVersion, setModelVersion] = useState<AccuracyModelFilter>("All");
  const [datasetFilter, setDatasetFilter] =
    useState<EvaluationDatasetFilter>("All");
  const [evalStatusFilter, setEvalStatusFilter] =
    useState<EvaluationStatusFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  );

  const activeData = useMemo(() => {
    const base = RELIABILITY_SNAPSHOTS[dateRange];
    const factor = MODEL_FACTOR[modelVersion];

    const successful = scale(base.successful, factor);
    const failed = scale(base.failed, factor);
    const pending = scale(base.pending, factor);
    const totalRequests =
      factor === 1 ? base.totalRequests : successful + failed + pending;

    const completed = successful + failed;
    const successRatePct = completed > 0 ? (successful / completed) * 100 : 0;

    const durationOffset =
      modelVersion === "mri-seg-v2.4.1"
        ? -0.3
        : modelVersion === "mri-seg-v2.4.0"
          ? 0.3
          : modelVersion === "mri-seg-v2.3.2"
            ? 1.1
            : 0;

    return {
      totalRequests,
      successful,
      failed,
      pending,
      successRatePct,
      trends: base.trends.map((pt) => {
        const s = scale(pt.successful, factor);
        const f = scale(pt.failed, factor);
        const c = s + f;
        return {
          ...pt,
          successful: s,
          failed: f,
          successRatePct: c > 0 ? Number(((s / c) * 100).toFixed(1)) : 0,
          avgDurationSec: Number(
            Math.max(1.5, pt.avgDurationSec + durationOffset).toFixed(1)
          ),
        };
      }),
    };
  }, [dateRange, modelVersion]);

  const query = searchQuery.trim().toLowerCase();

  const filteredModels = useMemo(() => {
    return ACCURACY_MODEL_ROWS.filter((row) => {
      const matchesModel =
        modelVersion === "All" || row.version === modelVersion;
      const matchesDataset =
        datasetFilter === "All" || row.validationDataset === datasetFilter;
      const matchesStatus =
        evalStatusFilter === "All" || row.evaluationStatus === evalStatusFilter;
      const matchesSearch =
        !query ||
        row.modelName.toLowerCase().includes(query) ||
        row.version.toLowerCase().includes(query) ||
        row.validationDataset.toLowerCase().includes(query);
      return matchesModel && matchesDataset && matchesStatus && matchesSearch;
    });
  }, [modelVersion, datasetFilter, evalStatusFilter, query]);

  const filteredDatasets = useMemo(() => {
    return EVALUATION_DATASET_RECORDS.filter((ds) => {
      const matchesModel =
        modelVersion === "All" || ds.modelVersionEvaluated === modelVersion;
      const matchesStatus =
        evalStatusFilter === "All" || ds.evaluationStatus === evalStatusFilter;
      const matchesSearch =
        !query ||
        ds.datasetName.toLowerCase().includes(query) ||
        ds.modelVersionEvaluated.toLowerCase().includes(query);
      return matchesModel && matchesStatus && matchesSearch;
    });
  }, [modelVersion, evalStatusFilter, query]);

  const hasFilters =
    dateRange !== "7D" ||
    modelVersion !== "All" ||
    datasetFilter !== "All" ||
    evalStatusFilter !== "All" ||
    Boolean(searchQuery);

  const clearFilters = () => {
    setDateRange("7D");
    setModelVersion("All");
    setDatasetFilter("All");
    setEvalStatusFilter("All");
    setSearchQuery("");
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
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

  const handleExportReport = () => {
    const header = [
      "Model Name",
      "Model Version",
      "Total Prediction Requests",
      "Successful Processing",
      "Failed Processing",
      "Processing Success Rate (%)",
      "Avg Processing Time (s)",
      "Validated Accuracy",
      "Validation Dataset",
      "Evaluation Status",
      "Note",
    ];

    const rows = filteredModels.map((m) => {
      const comp = m.successfulProcessing + m.failedProcessing;
      const rate = comp > 0 ? ((m.successfulProcessing / comp) * 100).toFixed(1) : "0.0";
      return [
        m.modelName,
        m.version,
        m.totalRequests,
        m.successfulProcessing,
        m.failedProcessing,
        rate,
        m.avgProcessingTimeSec.toFixed(1),
        m.validatedAccuracy,
        m.validationDataset,
        m.evaluationStatus,
        "Illustrative demo data. Clinical accuracy requires expert-verified ground truth.",
      ];
    });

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
      `ai-accuracy-success-rate-report-${dateRange.toLowerCase()}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033] sm:text-2xl">
              AI Accuracy &amp; Success Rate
            </h2>
            <Badge variant="outline" className="text-[11px] font-medium">
              Refreshed {lastRefreshed}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            Monitor AI model performance, prediction processing reliability, and
            validated evaluation metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            onClick={handleExportReport}
            className="h-9 px-3.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#E5E9F2] bg-white p-3.5 md:grid-cols-2 xl:grid-cols-12">
        <div className="relative xl:col-span-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search model or dataset..."
            aria-label="Search model or dataset"
            className="h-9 pl-9 text-xs"
          />
        </div>

        <select
          aria-label="Date range"
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value as AccuracyDateRange)}
          className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
        >
          {ACCURACY_RANGE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Model version"
          value={modelVersion}
          onChange={(e) =>
            setModelVersion(e.target.value as AccuracyModelFilter)
          }
          className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
        >
          {ACCURACY_MODEL_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Evaluation dataset"
          value={datasetFilter}
          onChange={(e) =>
            setDatasetFilter(e.target.value as EvaluationDatasetFilter)
          }
          className="h-9 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 xl:col-span-2"
        >
          {ACCURACY_DATASET_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 xl:col-span-3">
          <select
            aria-label="Evaluation status"
            value={evalStatusFilter}
            onChange={(e) =>
              setEvalStatusFilter(e.target.value as EvaluationStatusFilter)
            }
            className="h-9 flex-1 rounded-lg border border-[#DCE2EC] bg-white px-2.5 text-xs text-[#172033] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          >
            <option value="All">All Evaluation Statuses</option>
            <option value="Not Evaluated">Not Evaluated</option>
            <option value="Pending Setup">Pending Setup</option>
          </select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-9 shrink-0 px-2.5 text-xs text-[#5B6B82]"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Performance Statuses & Warnings */}
      <AccuracyStatusBanners />

      {/* Separated KPI Sections: Processing Reliability vs Model Evaluation */}
      <AccuracyKpiSections
        totalRequests={activeData.totalRequests}
        successful={activeData.successful}
        failed={activeData.failed}
        pending={activeData.pending}
        successRatePct={activeData.successRatePct}
      />

      {/* Processing Success Rate Formula + Donut + Trend */}
      <ProcessingSuccessSection
        successful={activeData.successful}
        failed={activeData.failed}
        pending={activeData.pending}
        trends={activeData.trends}
      />

      {/* Model Accuracy Evaluation (Not Available until verified ground truth) */}
      <ModelAccuracyEvaluationCard
        selectedModelVersion={modelVersion}
        selectedDataset={datasetFilter}
      />

      {/* Performance Trends Grid (incl. Empty State for Validated Accuracy) */}
      <PerformanceTrendsGrid trends={activeData.trends} />

      {/* Model Version Comparison Table */}
      <ModelAccuracyComparisonTable rows={filteredModels} />

      {/* Evaluation Dataset Information */}
      <EvaluationDatasetSection datasets={filteredDatasets} />
    </div>
  );
}
