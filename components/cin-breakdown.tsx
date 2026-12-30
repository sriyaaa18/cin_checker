"use client";

import { CircleAlert } from "lucide-react";
import { useId, useState } from "react";
import type { Problem, Segment, SegmentKey } from "@/lib/cin";
import { cn } from "@/lib/utils";

/**
 * The CIN as six coloured parts with an explanation of each. Hovering, focusing
 * or tapping a part highlights its explanation.
 */
export function CinBreakdown({
  segments,
  problems = [],
}: {
  segments: Segment[];
  problems?: Problem[];
}) {
  const [pinned, setPinned] = useState<SegmentKey | null>(null);
  const [pointed, setPointed] = useState<SegmentKey | null>(null);
  const active = pointed ?? pinned;
  const baseId = useId();
  const problemsFor = (key: SegmentKey) => problems.filter((p) => p.segment === key);

  return (
    <div>
      <div className="cin-strip">
        <div
          role="group"
          aria-label="Parts of this CIN"
          className="flex gap-[0.15em] font-mono font-medium"
        >
          {segments.map((s) => {
            const bad = problemsFor(s.key).length > 0;
            return (
              <button
                key={s.key}
                type="button"
                aria-label={`${s.label}: ${s.text}`}
                aria-describedby={`${baseId}-${s.key}`}
                aria-pressed={pinned === s.key}
                onClick={() => setPinned(pinned === s.key ? null : s.key)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(s.key)}
                onPointerLeave={() => setPointed(null)}
                onFocus={() => setPointed(s.key)}
                onBlur={() => setPointed(null)}
                style={{
                  color: `var(--seg-${s.key})`,
                  background: `var(--seg-${s.key}-soft)`,
                }}
                className={cn(
                  "min-h-11 rounded-md border-b-[3px] border-current px-[0.2em] py-[0.35em] leading-none transition-opacity",
                  bad && "border-dashed border-b-bad",
                  active && active !== s.key && "opacity-55",
                )}
              >
                {s.text}
              </button>
            );
          })}
        </div>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
        {segments.map((s) => {
          const issues = problemsFor(s.key);
          return (
            <div
              key={s.key}
              id={`${baseId}-${s.key}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setPointed(s.key)}
              onPointerLeave={() => setPointed(null)}
              style={{
                borderColor: `var(--seg-${s.key})`,
                background: active === s.key ? `var(--seg-${s.key}-soft)` : undefined,
              }}
              className="rounded-r-md border-l-[3px] px-3 py-2 transition-colors"
            >
              <dt className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm text-muted">
                <span>{s.label}</span>
                <span className="text-xs">{s.position}</span>
              </dt>
              <dd className="mt-0.5">
                <span
                  className="mr-2 font-mono font-medium"
                  style={{ color: `var(--seg-${s.key})` }}
                >
                  {s.text}
                </span>
                {issues.length > 0 ? (
                  <span className="text-sm font-medium">
                    <CircleAlert className="mr-1 inline size-4 align-text-bottom" aria-hidden />
                    Needs attention
                  </span>
                ) : (
                  <span className="text-sm">{s.meaning}</span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
