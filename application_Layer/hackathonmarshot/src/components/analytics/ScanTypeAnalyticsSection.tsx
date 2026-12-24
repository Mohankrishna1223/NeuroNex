import { ScanLine } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ScanTypeAnalyticsItem } from "@/types/aiAnalytics";

interface ScanTypeAnalyticsSectionProps {
  items: ScanTypeAnalyticsItem[];
}

export function ScanTypeAnalyticsSection({
  items,
}: ScanTypeAnalyticsSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Scan Type Analytics</CardTitle>
        <CardDescription>
          Distribution of AI processing jobs by MRI sequence type (demo data).
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((item) => (
            <div
              key={item.scanType}
              className="rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                    <ScanLine className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#172033]">
                      {item.scanType}
                    </p>
                    <p className="tabular-nums text-[11px] text-[#64748B]">
                      {item.percentage.toFixed(1)}% of total
                    </p>
                  </div>
                </div>
              </div>

              <p className="tabular-nums mt-3 text-2xl font-bold text-[#172033]">
                {item.total.toLocaleString()}
              </p>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E9F2]">
                <div
                  className="h-full rounded-full bg-[#2563EB]"
                  style={{ width: `${Math.min(100, item.percentage * 2.5)}%` }}
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5 text-[10.5px]">
                <Badge variant="success" className="px-1.5 py-0 text-[10px]">
                  {item.successful} OK
                </Badge>
                <Badge variant="warning" className="px-1.5 py-0 text-[10px]">
                  {item.pending} Pnd
                </Badge>
                <Badge variant="danger" className="px-1.5 py-0 text-[10px]">
                  {item.failed} Fail
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
