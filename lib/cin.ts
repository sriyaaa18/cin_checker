/**
 * CIN and LLPIN format rules. No UI and no network access in this file.
 *
 * L 17110 MH 1973 PLC 019786
 * | |     |  |    |   registration number (6 digits)
 * | |     |  |    company type (3 letters)
 * | |     |  year of incorporation (4 digits)
 * | |     state or registrar code (2 letters)
 * | industry code (5 digits)
 * listing status (L or U)
 */
import { STATE_CODES, STATE_HINTS, TYPE_CODES } from "./codes";

export type SegmentKey =
  | "listing"
  | "industry"
  | "state"
  | "year"
  | "type"
  | "number";

/**
 * valid   - the format is right
 * verify  - well formed, but a code is not in our list
 * invalid - something is definitely wrong
 * none    - no CIN or LLPIN was found in the text
 */
export type Status = "valid" | "verify" | "invalid" | "none";

export interface Problem {
  message: string;
  segment?: SegmentKey;
  severity: "error" | "verify";
}

export interface Segment {
  key: SegmentKey;
  label: string;
  /** e.g. "Characters 7–8" */
  position: string;
  text: string;
  /** Plain-language meaning, or null when this part has a problem. */
  meaning: string | null;
}

export interface CheckResult {
  kind: "cin" | "llpin" | "unknown";
  id: string;
  status: Status;
  problems: Problem[];
  suggestion?: string;
  segments: Segment[];
  notes: string[];
  details: {
    listing?: string;
    state?: string;
    year?: string;
    companyType?: string;
  };
}

export const CIN_LENGTH = 21;
export const LLPIN_LENGTH = 7;
const EARLIEST_YEAR = 1800;

interface Part {
  key: SegmentKey;
  label: string;
  start: number;
  length: number;
  kind: "letter" | "digit";
}

export const CIN_PARTS: readonly Part[] = [
  { key: "listing", label: "Listing status", start: 0, length: 1, kind: "letter" },
  { key: "industry", label: "Industry code", start: 1, length: 5, kind: "digit" },
  { key: "state", label: "State", start: 6, length: 2, kind: "letter" },
  { key: "year", label: "Year of incorporation", start: 8, length: 4, kind: "digit" },
  { key: "type", label: "Company type", start: 12, length: 3, kind: "letter" },
  { key: "number", label: "Registration number", start: 15, length: 6, kind: "digit" },
];

const LETTER_TO_DIGIT: Record<string, string> = { O: "0", I: "1", L: "1" };
const DIGIT_TO_LETTER: Record<string, string> = { "0": "O", "1": "I" };

const matchesKind = (char: string, kind: Part["kind"]) =>
  kind === "digit" ? /[0-9]/.test(char) : /[A-Z]/.test(char);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function position(part: Part): string {
  const first = part.start + 1;
  const last = part.start + part.length;
  return first === last ? `Character ${first}` : `Characters ${first}–${last}`;
}

/** Finds characters of the wrong kind, and the lookalike fix if every one has one. */
function checkCharacters(text: string, kind: Part["kind"], offset: number) {
  const messages: string[] = [];
  let fixed = "";
  let fixable = true;

  [...text].forEach((char, i) => {
    if (matchesKind(char, kind)) {
      fixed += char;
      return;
    }
    const swap = (kind === "digit" ? LETTER_TO_DIGIT : DIGIT_TO_LETTER)[char];
    const found = /[0-9]/.test(char) ? `the digit ${char}` : `the letter ${char}`;
    const wanted = kind === "digit" ? "a digit" : "a letter";
    messages.push(`Character ${offset + i + 1} is ${found}, but should be ${wanted}.`);
    if (swap) fixed += swap;
    else {
      fixed += char;
      fixable = false;
    }
  });

  return { messages, fixed, fixable };
}

function describeState(code: string): string | null {
  const state = STATE_CODES[code];
  if (!state) return null;
  return state.registrar ? `${state.name} (${state.registrar} registrar)` : state.name;
}

/** Explains a wrong length by naming the one part that is short or long. */
function explainLength(id: string): string | null {
  const groups = id.match(/^([A-Z]*)(\d+)([A-Z]+)(\d+)([A-Z]+)(\d+)$/)?.slice(1);
  if (!groups) return null;
  const wrong = CIN_PARTS.map((part, i) => ({ part, size: groups[i].length })).filter(
    ({ part, size }) => size !== part.length,
  );
  if (wrong.length !== 1) return null;

  const { part, size } = wrong[0];
  if (part.key === "listing" && size === 0) {
    return "The first letter, L or U, is missing.";
  }
  const unit = part.kind === "digit" ? "digit" : "letter";
  return `The ${part.label.toLowerCase()} has ${plural(size, unit)}, not ${part.length}.`;
}

export function checkCin(id: string, currentYear = new Date().getFullYear()): CheckResult {
  const result: CheckResult = {
    kind: "cin",
    id,
    status: "valid",
    problems: [],
    segments: [],
    notes: [],
    details: {},
  };

  // A wrong length shifts every later character, so other checks would mislead.
  if (id.length !== CIN_LENGTH) {
    const reason = explainLength(id);
    const count = `${plural(id.length, "character")}, should be ${CIN_LENGTH}.`;
    result.status = "invalid";
    result.problems.push({
      severity: "error",
      message: reason ? `${count} ${reason}` : count,
    });
    return result;
  }

  let fixedId = "";
  let canFix = true;

  for (const part of CIN_PARTS) {
    const text = id.slice(part.start, part.start + part.length);
    const add = (message: string, severity: Problem["severity"] = "error") =>
      result.problems.push({ message, severity, segment: part.key });
    let meaning: string | null = null;

    if (part.key === "listing" && !/[LU]/.test(text)) {
      add(`Character 1 must be L (listed) or U (unlisted). You entered “${text}”.`);
      if (text === "1") fixedId += "L";
      else canFix = false;
    } else {
      const { messages, fixed, fixable } = checkCharacters(text, part.kind, part.start);
      fixedId += fixed;
      if (messages.length > 0) {
        messages.forEach((message) => add(message));
        canFix = canFix && fixable;
      } else {
        meaning = explainSegment(part, text, currentYear, add, result);
        if (meaning === null && part.key === "year") canFix = false;
      }
    }

    result.segments.push({
      key: part.key,
      label: part.label,
      position: position(part),
      text,
      meaning,
    });
  }

  if (/^L.{11}(PTC|OPC)/.test(id)) {
    result.notes.push("A listed private company is unusual. Please check this number.");
  }

  result.status = statusFrom(result.problems);
  if (result.status === "invalid" && canFix && fixedId !== id) {
    // Only suggest a fix that would leave no definite errors.
    if (checkCin(fixedId, currentYear).status !== "invalid") result.suggestion = fixedId;
  }
  return result;
}

function explainSegment(
  part: Part,
  text: string,
  currentYear: number,
  add: (message: string, severity?: Problem["severity"]) => void,
  result: CheckResult,
): string | null {
  switch (part.key) {
    case "listing": {
      result.details.listing = text === "L" ? "Listed" : "Unlisted";
      return text === "L" ? "Listed on a stock exchange" : "Not listed on a stock exchange";
    }
    case "industry":
      return "Main business activity";
    case "state": {
      const name = describeState(text);
      if (!name) {
        const hint = STATE_HINTS[text] ? ` ${STATE_HINTS[text]}` : "";
        add(
          `Characters 7–8 must be a state code. “${text}” isn’t in our list.${hint}`,
          "verify",
        );
        return null;
      }
      result.details.state = name;
      return STATE_CODES[text].older ? `${name} (older code)` : name;
    }
    case "year": {
      const year = Number(text);
      if (year > currentYear) {
        add(`Year ${text} (characters 9–12) is in the future.`);
        return null;
      }
      if (year < EARLIEST_YEAR) {
        add(`Year ${text} (characters 9–12) is too early for a year of incorporation.`);
        return null;
      }
      result.details.year = text;
      return `Incorporated in ${text}`;
    }
    case "type": {
      const type = TYPE_CODES[text];
      if (!type) {
        add(
          `Characters 13–15 must be a company type code. “${text}” isn’t in our list.`,
          "verify",
        );
        return null;
      }
      result.details.companyType = type.name;
      if (type.note) result.notes.push(type.note);
      return type.name;
    }
    case "number":
      return "Number given by the registrar";
  }
}

function statusFrom(problems: Problem[]): Status {
  if (problems.some((p) => p.severity === "error")) return "invalid";
  return problems.length > 0 ? "verify" : "valid";
}

/** Accepts AAA1234 or AAA-1234 and always displays the hyphen. */
export function checkLlpin(input: string): CheckResult {
  const plain = input.replace(/-/g, "");
  const result: CheckResult = {
    kind: "llpin",
    id: input,
    status: "valid",
    problems: [],
    segments: [],
    notes: [],
    details: {},
  };

  if (plain.length !== LLPIN_LENGTH) {
    result.problems.push({
      severity: "error",
      message: `${plural(plain.length, "character")}, should be ${LLPIN_LENGTH}: 3 letters and 4 digits, like AAA-1234.`,
    });
  } else {
    result.id = `${plain.slice(0, 3)}-${plain.slice(3)}`;
    const letters = checkCharacters(plain.slice(0, 3), "letter", 0);
    const digits = checkCharacters(plain.slice(3), "digit", 3);
    for (const message of [...letters.messages, ...digits.messages]) {
      result.problems.push({ severity: "error", message });
    }
    if (result.problems.length > 0 && letters.fixable && digits.fixable) {
      result.suggestion = `${letters.fixed}-${digits.fixed}`;
    }
  }

  result.status = statusFrom(result.problems);
  return result;
}

export function noIdFound(text: string, message: string): CheckResult {
  return {
    kind: "unknown",
    id: text,
    status: "none",
    problems: [{ severity: "error", message }],
    segments: [],
    notes: [],
    details: {},
  };
}

export function statusLabel({ status, kind }: Pick<CheckResult, "status" | "kind">): string {
  switch (status) {
    case "valid":
      return kind === "llpin" ? "Valid LLPIN format" : "Valid CIN format";
    case "verify":
      return "Code not recognised, please verify";
    case "invalid":
      return "Not valid format";
    case "none":
      return "No CIN or LLPIN found";
  }
}
