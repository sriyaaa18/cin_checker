/**
 * Turns pasted text into a list of checked entries: cleans each line, finds the
 * IDs in it, and records everything that was tidied so the page can say so.
 */
import { checkCin, checkLlpin, noIdFound, type CheckResult } from "./cin";

export interface Entry extends CheckResult {
  key: number;
  line: number;
  /** The full line exactly as pasted. */
  original: string;
  tidied: string[];
  duplicateOf?: number;
  /** Set when the user accepted a suggested fix. */
  fixedFrom?: string;
}

const HIDDEN = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g;
const DASHES = /[\u2010-\u2015\u2212]/g;
const SEPARATORS = /[\s,;|:()[\]{}"'“”‘’=<>]+/;

const CIN_EXACT = /^[A-Z]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
const CIN_NEAR = /^[LU]\d{3,7}[A-Z]{1,3}\d{3,5}[A-Z]{2,4}\d{3,8}$/;
const CIN_SHAPE = "LDDDDDLLDDDDLLLDDDDDD";
const LLPIN_EXACT = /^[A-Z]{3}-?\d{4}$/;

const OTHER_IDS: [RegExp, string][] = [
  [/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/, "This looks like a GSTIN, not a CIN or LLPIN."],
  [/^[A-Z]{5}\d{4}[A-Z]$/, "This looks like a PAN, not a CIN or LLPIN."],
  [
    /^F\d{5}$/,
    "This looks like a foreign company registration number (FCRN), not a CIN or LLPIN.",
  ],
];

type Found = { text: string; from: number; to: number; joined: boolean; kind: "cin" | "llpin" };

/** Removes list numbering, labels and punctuation stuck to an ID. */
function trimToken(token: string): string {
  const bare = token
    .replace(/^\d{1,4}\.(?=.)/, "")
    .replace(/^(?:CIN|LLPIN)[-.#]+/, "")
    .replace(/^[^A-Z0-9]+|[^A-Z0-9]+$/g, "");
  const solid = bare.replace(/[-./_]/g, "");
  return CIN_EXACT.test(solid) ? solid : bare;
}

/** How many of the 21 characters are of the expected kind. */
function shapeScore(text: string): number {
  return [...text].filter((c, i) => (CIN_SHAPE[i] === "D" ? /\d/ : /[A-Z]/).test(c)).length;
}

function looksLikeCin(token: string): boolean {
  if (!/^[A-Z0-9]+$/.test(token) || token.length > 40) return false;
  if (/^[LU]\d{4}/.test(token)) return true;
  const digits = token.replace(/\D/g, "").length;
  return token.length >= 12 && digits >= 6 && token.length - digits >= 2;
}

function looksLikeLlpin(token: string, alone: boolean): boolean {
  const [head, tail, extra] = token.split("-");
  if (extra !== undefined) return false;
  if (tail !== undefined) {
    return (
      /^[A-Z0-9]{2,4}$/.test(head) &&
      /[A-Z]/.test(head) &&
      /^[A-Z0-9]{3,5}$/.test(tail) &&
      tail.replace(/\D/g, "").length >= 2
    );
  }
  if (!alone) return false;
  if (/^[A-Z]{2,4}\d{3,5}$/.test(token)) return true;
  return (
    /^[A-Z01]{3}[0-9OIL]{4}$/.test(token) &&
    /[A-Z].*[A-Z]/.test(token.slice(0, 3)) &&
    /\d.*\d/.test(token.slice(3))
  );
}

function findIds(tokens: string[]): Found[] {
  const found: Found[] = [];
  const used = new Array<boolean>(tokens.length).fill(false);
  const take = (from: number, to: number, kind: Found["kind"], text: string) => {
    for (let i = from; i <= to; i++) used[i] = true;
    found.push({ text, from, to, kind, joined: to > from });
  };

  // 1. Complete IDs
  tokens.forEach((t, i) => {
    if (CIN_EXACT.test(t)) take(i, i, "cin", t);
    else if (LLPIN_EXACT.test(t)) take(i, i, "llpin", t);
  });

  // 2. A CIN broken into pieces: exact joins first, then near misses
  const accepts = [
    (s: string) => CIN_EXACT.test(s),
    (s: string) => CIN_NEAR.test(s) || (s.length === 21 && shapeScore(s) >= 19),
  ];
  for (const accept of accepts) {
    for (let from = 0; from < tokens.length; from++) {
      let text = "";
      for (let to = from; to < tokens.length && !used[to]; to++) {
        text += tokens[to];
        if (text.length > 26) break;
        if (to > from && accept(text)) {
          take(from, to, "cin", text);
          break;
        }
      }
    }
  }

  // 3. "AAA 1234" or "AAA - 1234", only when nothing else is on the line
  if (found.length === 0) {
    const whole = tokens.join("");
    if (tokens.length === 2 && LLPIN_EXACT.test(whole)) take(0, 1, "llpin", whole);
  }

  // 4. Single pieces that look like a mistyped ID
  tokens.forEach((t, i) => {
    if (used[i] || OTHER_IDS.some(([pattern]) => pattern.test(t))) return;
    if (looksLikeCin(t)) take(i, i, "cin", t);
    else if (looksLikeLlpin(t, tokens.length === 1)) take(i, i, "llpin", t);
  });

  return found.sort((a, b) => a.from - b.from);
}

export function parseList(text: string, currentYear = new Date().getFullYear()): Entry[] {
  const entries: Entry[] = [];
  const firstSeen = new Map<string, number>();

  text.split(/\r\n|\r|\n/).forEach((original, index) => {
    const visible = original.replace(HIDDEN, "");
    const clean = visible.normalize("NFKC").replace(DASHES, "-");
    if (!clean.trim()) return;

    const line = index + 1;
    const rawTokens = clean.split(SEPARATORS).filter(Boolean);
    const pieces = rawTokens
      .map((raw) => ({ raw, text: trimToken(raw.toUpperCase()) }))
      .filter((piece) => piece.text !== "");
    const tokens = pieces.map((piece) => piece.text);
    const found = findIds(tokens);

    const push = (result: CheckResult, tidied: string[]) => {
      const entry: Entry = { ...result, key: entries.length, line, original, tidied };
      if (result.kind !== "unknown") {
        const seen = firstSeen.get(result.id);
        if (seen !== undefined) entry.duplicateOf = seen;
        else firstSeen.set(result.id, line);
      }
      entries.push(entry);
    };

    if (found.length === 0) {
      const other = OTHER_IDS.find(([pattern]) => tokens.some((t) => pattern.test(t)));
      push(
        noIdFound(
          clean.trim(),
          other ? other[1] : "This line doesn’t contain anything that looks like a CIN or LLPIN.",
        ),
        [],
      );
      return;
    }

    const covered = found.reduce((n, f) => n + f.to - f.from + 1, 0);
    // Bare list numbers such as "1." are not worth reporting as other text.
    const leftover = tokens.length - covered - (/^\d{1,4}$/.test(tokens[0]) ? 1 : 0);

    for (const id of found) {
      const raw = pieces.slice(id.from, id.to + 1).map((p) => p.raw).join("");
      const tidied: string[] = [];
      if (visible !== original) tidied.push("removed hidden characters");
      if (id.joined) tidied.push("joined separated parts");
      else if (found.length === 1 && leftover <= 0 && /^\s|\s$/.test(visible)) {
        tidied.push("removed extra spaces");
      }
      if (/[a-z]/.test(raw)) tidied.push("changed to capitals");
      if (id.kind === "cin" && /[-./_]/.test(raw.replace(/^\d{1,4}\.|[.\-/_]+$/g, ""))) {
        tidied.push("removed punctuation");
      }
      if (id.kind === "llpin" && LLPIN_EXACT.test(id.text) && !id.text.includes("-")) {
        tidied.push("added the hyphen");
      }
      if (leftover > 0) tidied.push("ignored other text on the line");
      push(id.kind === "cin" ? checkCin(id.text, currentYear) : checkLlpin(id.text), tidied);
    }
  });

  return entries;
}

/** Applies a suggested fix. Only called when the user asks for it. */
export function applySuggestion(entry: Entry, currentYear = new Date().getFullYear()): Entry {
  if (!entry.suggestion) return entry;
  const { suggestion, id, key, line, original, tidied } = entry;
  const result =
    entry.kind === "llpin" ? checkLlpin(suggestion) : checkCin(suggestion, currentYear);
  return { ...result, key, line, original, tidied, fixedFrom: id };
}

export const needsAttention = (entry: Entry) => entry.status !== "valid";
