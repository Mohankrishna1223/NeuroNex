import { History } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { AccountActivityItem } from "@/types/profile";

interface RecentAccountActivityCardProps {
  items: AccountActivityItem[];
}

const STATUS_VARIANT: Record<
  AccountActivityItem["status"],
  "success" | "default" | "secondary"
> = {
  Successful: "success",
  Completed: "success",
  Viewed: "default",
};

export function RecentAccountActivityCard({
  items,
}: RecentAccountActivityCardProps) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-2 border-b border-[#EDF1F7] pb-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#2563EB]" />
            Recent Account Activity
          </CardTitle>
          <CardDescription className="mt-1">
            Sample activity log demonstrating recent account actions.
          </CardDescription>
        </div>
        <Badge variant="outline" className="text-[10px]">
          Sample Activity
        </Badge>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-[#F8FAFC]">
              <TableHead>Activity</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="whitespace-nowrap font-semibold text-[#172033]">
                  {item.activity}
                </TableCell>
                <TableCell className="text-xs text-[#475569]">
                  {item.description}
                </TableCell>
                <TableCell className="whitespace-nowrap tabular-nums text-xs text-[#64748B]">
                  {item.date}
                </TableCell>
                <TableCell className="whitespace-nowrap text-right">
                  <Badge variant={STATUS_VARIANT[item.status]}>
                    {item.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
