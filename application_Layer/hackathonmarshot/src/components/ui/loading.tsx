import { cn } from "@/lib/utils";

interface ChasingSpinnerProps {
  size?: number;
  className?: string;
  trackColor?: string;
  strokeColor?: string;
  label?: string;
}

export function ChasingSpinner({
  size = 16,
  className,
  trackColor = "rgba(148, 163, 184, 0.25)",
  strokeColor = "currentColor",
  label,
}: ChasingSpinnerProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)} role="status" aria-live="polite">
      <svg
        width={size}
        height={size}
        viewBox="0 0 50 50"
        className="chasing-spinner-svg shrink-0"
        aria-hidden="true"
      >
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke={trackColor}
          strokeWidth="5"
        />
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke={strokeColor}
          strokeWidth="5"
          className="chasing-spinner-circle"
        />
      </svg>
      {label && <span>{label}</span>}
    </span>
  );
}

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return <div className={cn("skeleton-shimmer rounded-md", className)} aria-hidden="true" />;
}

export function SkeletonMetricGrid({ count = 5 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="mt-2.5 h-6 w-20" />
          <Skeleton className="mt-2 h-2.5 w-32" />
        </div>
      ))}
    </div>
  );
}
