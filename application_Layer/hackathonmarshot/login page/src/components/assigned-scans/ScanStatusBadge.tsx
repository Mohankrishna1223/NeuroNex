import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ScanAiStatus, ScanReviewStatus } from "@/types/scan";

interface AiStatusBadgeProps {
  status: ScanAiStatus;
  className?: string;
}

const AI_STATUS_META: Record<
  ScanAiStatus,
  {
    variant: "warning" | "success" | "danger";
    icon: React.ComponentType<{ className?: string }>;
    tooltip: string;
  }
> = {
  Pending: {
    variant: "warning",
    icon: Clock,
    tooltip: "AI analysis is queued or awaiting completion.",
  },
  Completed: {
    variant: "success",
    icon: CheckCircle2,
    tooltip: "Automated AI screening completed with no urgent flags.",
  },
  Flagged: {
    variant: "danger",
    icon: AlertTriangle,
    tooltip: "AI screening flagged slices requiring priority verification.",
  },
};

export function AiStatusBadge({ status, className }: AiStatusBadgeProps) {
  const meta = AI_STATUS_META[status];
  const Icon = meta.icon;

  return (
    <Badge
      variant={meta.variant}
      title={meta.tooltip}
      className={cn("gap-1 font-medium", className)}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {status}
    </Badge>
  );
}

interface ReviewStatusBadgeProps {
  status: ScanReviewStatus;
  className?: string;
}

const REVIEW_STATUS_META: Record<
  ScanReviewStatus,
  {
    variant: "warning" | "default" | "success";
    icon: React.ComponentType<{ className?: string }>;
    tooltip: string;
  }
> = {
  Pending: {
    variant: "warning",
    icon: Clock,
    tooltip: "Assigned scan awaiting initial radiologist review.",
  },
  "In Progress": {
    variant: "default",
    icon: Loader2,
    tooltip: "Radiologist review is currently underway.",
  },
  Completed: {
    variant: "success",
    icon: CheckCircle2,
    tooltip: "Scan review finished and report signed off.",
  },
};

export function ReviewStatusBadge({
  status,
  className,
}: ReviewStatusBadgeProps) {
  const meta = REVIEW_STATUS_META[status];
  const Icon = meta.icon;

  return (
    <Badge
      variant={meta.variant}
      title={meta.tooltip}
      className={cn("gap-1 font-medium", className)}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {status}
    </Badge>
  );
}
