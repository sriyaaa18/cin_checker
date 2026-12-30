import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "w-full rounded-lg border border-input bg-surface px-4 py-3 text-foreground placeholder:text-muted focus-visible:outline-offset-0 aria-invalid:border-bad",
        className,
      )}
      {...props}
    />
  );
}
