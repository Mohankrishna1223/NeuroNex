import { ArrowLeft, Construction } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface LabsPlaceholderPageProps {
  title: string;
  subtitle: string;
  routePath: string;
  recentCount?: number;
}

export default function LabsPlaceholderPage({
  title,
  subtitle,
  routePath,
  recentCount,
}: LabsPlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#172033]">
              {title}
            </h1>
            <Badge variant="warning">Placeholder Page</Badge>
          </div>
          <p className="mt-0.5 text-xs text-[#5B6B82]">{subtitle}</p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/labs/upload-scans")}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Upload MRI Scans
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Construction className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Module Reserved</CardTitle>
              <CardDescription>
                Route{" "}
                <code className="rounded bg-[#F1F5F9] px-1.5 py-0.5 font-mono text-[11px]">
                  {routePath}
                </code>{" "}
                is wired for navigation only.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        {recentCount !== undefined && (
          <CardContent className="text-xs text-[#475569]">
            Shared local session currently holds{" "}
            <strong className="tabular-nums text-[#172033]">
              {recentCount}
            </strong>{" "}
            uploaded scan record(s).
          </CardContent>
        )}
      </Card>
    </div>
  );
}
