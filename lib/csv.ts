import { statusLabel } from "./cin";
import type { Entry } from "./parse";

const NOT_INCLUDED = "Not included in an LLPIN";

/** Excel can run a cell starting with = + - or @ as a formula, so make it text. */
export function csvCell(value: string | number): string {
  let text = String(value);
  if (/^[\s]*[=+\-@]/.test(text) || /^[\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function entryNotes(entry: Entry): string[] {
  const notes = [...entry.notes];
  if (entry.tidied.length > 0) notes.unshift(`Tidied: ${entry.tidied.join(", ")}.`);
  if (entry.fixedFrom) notes.unshift(`You used the suggested fix. It was ${entry.fixedFrom}.`);
  if (entry.duplicateOf) notes.unshift(`Same as line ${entry.duplicateOf}.`);
  return notes;
}

export function toCsv(entries: Entry[]): string {
  const header = [
    "Line", "Original input", "Checked ID", "Status", "Problems", "Suggested fix",
    "Type", "Listing", "State", "Year", "Company type", "Notes",
  ];
  const rows = entries.map((e) => {
    const missing = e.kind === "llpin" ? NOT_INCLUDED : "";
    return [
      e.line,
      e.original,
      e.kind === "unknown" ? "" : e.id,
      statusLabel(e),
      e.problems.map((p) => p.message).join(" "),
      e.suggestion ?? "",
      e.kind === "cin" ? "Company" : e.kind === "llpin" ? "LLP" : "",
      e.details.listing ?? missing,
      e.details.state ?? missing,
      e.details.year ?? missing,
      e.details.companyType ?? missing,
      entryNotes(e).join(" "),
    ];
  });
  // The byte order mark makes Excel read the file as UTF-8.
  return "\uFEFF" + [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}
