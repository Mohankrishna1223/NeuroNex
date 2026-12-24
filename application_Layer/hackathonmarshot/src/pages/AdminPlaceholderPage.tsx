import { ArrowLeft, Construction, Info } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PlaceholderPageMeta } from "@/data/adminMockData";

interface AdminPlaceholderPageProps {
  meta: PlaceholderPageMeta;
}

export default function AdminPlaceholderPage({
  meta,
}: AdminPlaceholderPageProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as { scanId?: string } | null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-[#172033]">
              {meta.title}
            </h2>
            <Badge variant="warning">Placeholder Module</Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82] sm:text-[13px]">
            {meta.subtitle}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/admin/dashboard")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Construction className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Module Not Implemented Yet</CardTitle>
              <CardDescription>
                Route <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px]">{meta.path}</code> is wired for navigation only. Full functionality is reserved for a later step.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {routeState?.scanId && (
            <div className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-[#1E3A8A]">
              <Info className="h-4 w-4 shrink-0 text-[#2563EB]" />
              <span>
                Navigated from dashboard with selected Scan ID:{" "}
                <strong className="font-mono">{routeState.scanId}</strong>
              </span>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Planned Scope
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] text-[#334155]">
              {meta.plannedFeatures.map((feat) => (
                <li key={feat}>{feat}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
