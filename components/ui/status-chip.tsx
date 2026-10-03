import { STATUS_COR, STATUS_LABEL } from "@/lib/config";
import { cn } from "@/lib/utils";
import type { LeadStatus } from "@/types/database";

export function statusStyle(status: LeadStatus) {
  const c = STATUS_COR[status];
  return { backgroundColor: `${c.base}1F`, color: c.texto };
}

export function StatusChip({
  status,
  className,
}: {
  status: LeadStatus;
  className?: string;
}) {
  return (
    <span
      style={statusStyle(status)}
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-label-sm font-medium",
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
