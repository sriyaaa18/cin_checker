"use client";

import { Check, ChevronDown, Copy } from "lucide-react";
import { memo, useId, useState } from "react";
import { CinBreakdown } from "@/components/cin-breakdown";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { entryNotes } from "@/lib/csv";
import type { Entry } from "@/lib/parse";
import { cn } from "@/lib/utils";

const MAX_SHOWN = 60;
const shorten = (text: string) =>
  text.length > MAX_SHOWN ? `${text.slice(0, MAX_SHOWN)}…` : text;

/** Column template shared with the heading row on laptops. */
export const RESULT_COLUMNS =
  "lg:grid lg:grid-cols-[minmax(17.5rem,1.9fr)_minmax(0,0.8fr)_minmax(0,0.75fr)_minmax(0,1.2fr)_minmax(0,0.5fr)_minmax(0,1.5fr)_5.75rem] lg:gap-x-4";

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <dt className="text-sm text-muted lg:sr-only">{label}</dt>
      <dd className="text-sm">{value ?? <span className="text-muted">Not clear</span>}</dd>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 1800);
  }

  return (
    <>
      <Button variant="ghost" size="icon" onClick={copy} aria-label={`Copy ${text}`}>
        {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
      <span role="status" className={state === "failed" ? "text-sm" : "sr-only"}>
        {state === "copied" && "Copied"}
        {state === "failed" && "Copying was blocked"}
      </span>
    </>
  );
}

export const ResultItem = memo(function ResultItem({
  entry,
  startOpen,
  onUseSuggestion,
}: {
  entry: Entry;
  startOpen: boolean;
  onUseSuggestion: (key: number) => void;
}) {
  const [open, setOpen] = useState(startOpen);
  const panelId = useId();
  const canOpen = entry.segments.length > 0;
  const { details } = entry;
  const notes = entryNotes(entry);

  return (
    <li className="px-4 py-4 sm:px-6">
      <div className={cn("relative items-start", RESULT_COLUMNS)}>
        <div className="min-w-0">
          <p className="text-sm text-muted">Line {entry.line}</p>
          <p
            className={cn(
              "mt-0.5 break-all pr-20 lg:pr-0",
              entry.kind === "unknown" ? "text-sm" : "font-mono text-[0.95rem] font-medium",
            )}
          >
            {shorten(entry.id)}
          </p>
          <div className="mt-2">
            <StatusBadge result={entry} />
          </div>
        </div>

        {entry.kind === "unknown" ? (
          <div className="hidden lg:col-span-5 lg:block" />
        ) : (
          <dl
            className={cn(
              "mt-3 grid grid-cols-2 gap-x-4 gap-y-2 lg:mt-[1.4rem] lg:contents",
              "[&>div]:lg:mt-[1.4rem]",
            )}
          >
            <Detail label="Company or LLP" value={entry.kind === "llpin" ? "LLP" : "Company"} />
            {!canOpen ? (
              <div className="col-span-2 lg:col-span-4">
                <dt className="text-sm text-muted lg:sr-only">
                  Listing, state, year and company type
                </dt>
                <dd className="text-sm text-muted">
                  {entry.kind === "llpin"
                    ? "Not included in an LLPIN"
                    : "Can’t be read until the length is right"}
                </dd>
              </div>
            ) : (
              <>
                <Detail label="Listing" value={details.listing} />
                <Detail label="State" value={details.state} />
                <Detail label="Year" value={details.year} />
                <Detail label="Company type" value={details.companyType} />
              </>
            )}
          </dl>
        )}

        <div className="absolute -right-2 -top-1 flex lg:static lg:mt-2 lg:justify-end">
          {entry.kind !== "unknown" && <CopyButton text={entry.id} />}
          {canOpen && (
            <Button
              variant="ghost"
              size="icon"
              aria-expanded={open}
              aria-controls={panelId}
              aria-label={`Explain ${entry.id}`}
              onClick={() => setOpen(!open)}
            >
              <ChevronDown
                className={cn("transition-transform", open && "rotate-180")}
                aria-hidden
              />
            </Button>
          )}
        </div>
      </div>

      <div className="mt-3 max-w-[70ch] space-y-2">
        {entry.problems.length > 0 && (
          <ul className="space-y-1 text-[0.95rem]">
            {entry.problems.map((p) => (
              <li key={p.message}>{p.message}</li>
            ))}
          </ul>
        )}
        {entry.suggestion && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem]">
            <span>
              Did you mean <span className="font-mono font-medium">{entry.suggestion}</span>?
            </span>
            <Button variant="outline" onClick={() => onUseSuggestion(entry.key)}>
              Use this
            </Button>
          </p>
        )}
        {notes.length > 0 && (
          <ul className="space-y-0.5 text-sm text-muted">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </div>

      {canOpen && (
        <div id={panelId} hidden={!open} className="reveal mt-5">
          {open && <CinBreakdown segments={entry.segments} problems={entry.problems} />}
        </div>
      )}
    </li>
  );
});
