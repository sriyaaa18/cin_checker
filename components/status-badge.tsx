import { CircleCheck, CircleHelp, CircleX, SearchX } from "lucide-react";
import { statusLabel, type CheckResult } from "@/lib/cin";
import { cn } from "@/lib/utils";

const LOOK = {
  valid: { icon: CircleCheck, className: "bg-ok-soft text-ok" },
  verify: { icon: CircleHelp, className: "bg-check-soft text-check" },
  invalid: { icon: CircleX, className: "bg-bad-soft text-bad" },
  none: { icon: SearchX, className: "bg-bad-soft text-bad" },
} as const;

export function StatusBadge({ result }: { result: Pick<CheckResult, "status" | "kind"> }) {
  const { icon: Icon, className } = LOOK[result.status];
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium",
        className,
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {statusLabel(result)}
    </span>
  );
}
