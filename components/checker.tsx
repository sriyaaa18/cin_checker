"use client";

import { Download, Lock, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { RESULT_COLUMNS, ResultItem } from "@/components/result-item";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { CIN_LENGTH, LLPIN_LENGTH } from "@/lib/cin";
import { toCsv } from "@/lib/csv";
import { applySuggestion, needsAttention, parseList, type Entry } from "@/lib/parse";
import { cn } from "@/lib/utils";

const EXAMPLE = [
  "L17110MH1973PLC019786",
  "AAA-1234",
  "L1711OMH1973PLC019786",
  "U72900KA2015PTC12345",
  "U72900XX2019PTC123456",
].join("\n");

const BATCH = 50;
const format = (n: number) => n.toLocaleString("en-IN");

/** Length of the line the cursor is on, e.g. "Line 2: 14/21". */
function lineCounter(text: string, caret: number): string {
  const before = text.slice(0, caret).split("\n");
  const end = text.indexOf("\n", caret);
  const line = before[before.length - 1] + text.slice(caret, end === -1 ? undefined : end);
  const plain = line.replace(/\s/g, "");
  const isLlpin = /^[a-z]{2,3}(-|\d|$)/i.test(plain) && plain.length <= 8;
  const count = isLlpin
    ? `${plain.replace(/-/g, "").length}/${LLPIN_LENGTH}`
    : `${plain.length}/${CIN_LENGTH}`;
  return text.includes("\n") ? `Line ${format(before.length)}: ${count}` : count;
}

export function Checker() {
  const [text, setText] = useState("");
  const [caret, setCaret] = useState(0);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [checkedText, setCheckedText] = useState("");
  const [run, setRun] = useState(0);
  const [showEmpty, setShowEmpty] = useState(false);
  const [onlyAttention, setOnlyAttention] = useState(false);
  const [limit, setLimit] = useState(BATCH);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // After a check, take keyboard and screen reader users to the results.
  useEffect(() => {
    if (run > 0) headingRef.current?.focus();
  }, [run]);

  function check(value: string) {
    const next = parseList(value);
    if (next.length === 0) {
      setEntries(null);
      setShowEmpty(true);
      inputRef.current?.focus();
      return;
    }
    setShowEmpty(false);
    setEntries(next);
    setCheckedText(value);
    setOnlyAttention(false);
    setLimit(BATCH);
    setRun((n) => n + 1);
  }

  function tryExample() {
    setText(EXAMPLE);
    setCaret(0);
    check(EXAMPLE);
  }

  function clear() {
    setText("");
    setCaret(0);
    setEntries(null);
    setShowEmpty(false);
    inputRef.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    const always = e.ctrlKey || e.metaKey;
    // Phones have no Shift+Enter, so Enter has to start a new line there.
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (always || (!touch && !text.includes("\n"))) {
      e.preventDefault();
      check(text);
    }
  }

  const applyFix = useCallback((key: number) => {
    setEntries((list) => list && list.map((e) => (e.key === key ? applySuggestion(e) : e)));
  }, []);

  function download() {
    if (!entries) return;
    const url = URL.createObjectURL(new Blob([toCsv(entries)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "cin-check-results.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const attention = entries?.filter(needsAttention).length ?? 0;
  const shown = entries?.filter((e) => !onlyAttention || needsAttention(e)) ?? [];

  return (
    <>
      <Card className="p-4 sm:p-6">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            check(text);
          }}
        >
          <div className="mb-2 flex items-end justify-between gap-4">
            <label htmlFor="ids" className="font-medium">
              CINs or LLPINs, one per line
            </label>
            <span className="shrink-0 font-mono text-sm tabular-nums text-muted">
              <span className="sr-only">Characters on this line: </span>
              {lineCounter(text, caret)}
            </span>
          </div>
          <Textarea
            ref={inputRef}
            id="ids"
            rows={5}
            value={text}
            placeholder="L17110MH1973PLC019786"
            aria-describedby={showEmpty ? "ids-error ids-help" : "ids-help"}
            aria-invalid={showEmpty || undefined}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(e) => {
              setText(e.target.value);
              setCaret(e.target.selectionStart);
              setShowEmpty(false);
            }}
            onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
            onKeyDown={onKeyDown}
            // Capitals are visual only, so the original input survives for the CSV.
            className="max-h-[50vh] resize-y font-mono text-base uppercase leading-7 sm:text-lg sm:leading-8"
          />
          {showEmpty && (
            <p id="ids-error" role="alert" className="mt-2 font-medium text-bad">
              Paste at least one CIN or LLPIN, or try an example.
            </p>
          )}
          <p id="ids-help" className="mt-2 text-sm text-muted">
            You can paste straight from Excel.
            <span className="pointer-coarse:hidden">
              {text.includes("\n")
                ? " Press Ctrl or ⌘ + Enter to check."
                : " Press Enter to check, or Shift + Enter for a new line."}
            </span>
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              {text.trim().includes("\n") ? "Check numbers" : "Check CIN"}
            </Button>
            <Button variant="link" size="inline" onClick={tryExample}>
              Try an example
            </Button>
            {text !== "" && (
              <Button variant="ghost" onClick={clear}>
                <X aria-hidden />
                Clear
              </Button>
            )}
            <p className="flex items-center gap-1.5 text-sm text-muted sm:ml-auto">
              <Lock className="size-4 shrink-0" aria-hidden />
              Your list never leaves this page.
            </p>
          </div>
        </form>
      </Card>

      {entries && (
        <section aria-labelledby="results-heading" className="reveal mt-8" key={run}>
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div>
              <h2
                id="results-heading"
                ref={headingRef}
                tabIndex={-1}
                className="scroll-mt-6 text-xl font-semibold outline-none"
              >
                {format(entries.length)} checked
                <span className="font-normal">
                  : {format(entries.length - attention)} valid format,{" "}
                  {format(attention)} {attention === 1 ? "needs" : "need"} attention
                </span>
              </h2>
              <p className="mt-1 text-sm text-muted">
                We checked the format only, not MCA records.
                {text !== checkedText && " You’ve edited the list since this check."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {attention > 0 && entries.length > 1 && (
                <div
                  role="group"
                  aria-label="Filter results"
                  className="flex rounded-lg border border-input bg-surface p-0.5"
                >
                  {[false, true].map((value) => (
                    <button
                      key={String(value)}
                      type="button"
                      aria-pressed={onlyAttention === value}
                      onClick={() => {
                        setOnlyAttention(value);
                        setLimit(BATCH);
                      }}
                      className={cn(
                        "min-h-10 rounded-md px-3 text-sm font-medium transition-colors",
                        onlyAttention === value
                          ? "bg-accent text-on-accent"
                          : "text-muted hover:text-foreground",
                      )}
                    >
                      {value ? "Needs attention" : "All"}
                    </button>
                  ))}
                </div>
              )}
              <Button variant="outline" onClick={download}>
                <Download aria-hidden />
                Download CSV
              </Button>
            </div>
          </div>

          <Card className="mt-4">
            <div
              aria-hidden
              className={cn("hidden border-b px-6 py-3 text-sm text-muted", RESULT_COLUMNS)}
            >
              <span>Number</span>
              <span>Kind</span>
              <span>Listing</span>
              <span>State</span>
              <span>Year</span>
              <span>Company type</span>
            </div>
            {shown.length > 0 ? (
              <ul className="divide-y">
                {shown.slice(0, limit).map((entry) => (
                  <ResultItem
                    key={`${entry.key}-${entry.fixedFrom ? "fixed" : "first"}`}
                    entry={entry}
                    startOpen={entry.key === 0}
                    onUseSuggestion={applyFix}
                  />
                ))}
              </ul>
            ) : (
              <p className="px-6 py-8">Nothing needs attention now.</p>
            )}
          </Card>

          {shown.length > limit && (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <Button variant="outline" onClick={() => setLimit(limit + BATCH * 2)}>
                Show more
              </Button>
              <p className="text-sm text-muted">
                Showing {format(limit)} of {format(shown.length)}. The CSV includes all of them.
              </p>
            </div>
          )}
        </section>
      )}
    </>
  );
}
