import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "../lib/csv";
import { applySuggestion, parseList } from "../lib/parse";

const A = "L17110MH1973PLC019786";
const B = "U72900KA2015PTC123456";
const parse = (text: string) => parseList(text, 2026);
const ids = (text: string) => parse(text).map((e) => e.id);

describe("parseList", () => {
  it("tidies spaces, lowercase and hidden characters, and says so", () => {
    const [e] = parse(`  ${A.toLowerCase()}\u200B `);
    expect(e.id).toBe(A);
    expect(e.status).toBe("valid");
    expect(e.tidied).toEqual([
      "removed hidden characters", "removed extra spaces", "changed to capitals",
    ]);
  });

  it("splits several IDs on one line", () => {
    for (const gap of [" ", ",", "\t", ", ", ";"]) expect(ids(A + gap + B)).toEqual([A, B]);
  });

  it("skips blank lines but keeps the real line numbers", () => {
    const list = parse(`\n${A}\n   \n\r\n${B}`);
    expect(list.map((e) => e.line)).toEqual([2, 5]);
    expect(parse(" \n\n\t")).toEqual([]);
  });

  it("joins one CIN that has spaces inside it", () => {
    const [e, ...rest] = parse("L17110 MH 1973 PLC 019786");
    expect(rest).toEqual([]);
    expect(e.id).toBe(A);
    expect(e.tidied).toContain("joined separated parts");
    expect(ids("L17110MH1973PLC 019786")).toEqual([A]);
    expect(parse("L17110 MH 1973 PLC 19786")[0].problems[0].message).toContain("5 digits, not 6");
    expect(ids("AAA 1234")).toEqual(["AAA-1234"]);
  });

  it("finds an ID beside numbering, labels or names", () => {
    expect(ids(`1. ${A}`)).toEqual([A]);
    expect(ids(`1.${A}`)).toEqual([A]);
    expect(ids(`2) CIN: ${A}`)).toEqual([A]);
    expect(ids(`CIN-${A}`)).toEqual([A]);
    expect(ids("L17110-MH-1973-PLC-019786")).toEqual([A]);
    const [e] = parse(`Example Mills Limited, ${A}`);
    expect(e.id).toBe(A);
    expect(e.tidied).toContain("ignored other text on the line");
    expect(parse(`1. ${A}`)[0].tidied).toEqual([]);
  });

  it("does not turn ordinary words into an LLPIN", () => {
    expect(parse("The 2019 report")[0].status).toBe("none");
  });

  it("reports a good and a broken ID on the same line", () => {
    expect(parse(`${A} U72900KA2015PTC12345`).map((e) => e.status)).toEqual(["valid", "invalid"]);
  });

  it("recognises other Indian ID types", () => {
    expect(parse("27ABCDE1234F1Z5")[0].problems[0].message).toContain("GSTIN");
    expect(parse("ABCDE1234F")[0].problems[0].message).toContain("PAN");
    expect(parse("F01234")[0].problems[0].message).toContain("foreign company");
    expect(ids(`${A}\tABCDE1234F`)).toEqual([A]);
  });

  it("labels duplicates with the first line", () => {
    expect(parse(`${A}\n${B}\n${A.toLowerCase()}`)[2].duplicateOf).toBe(1);
  });

  it("handles nonsense and very long text", () => {
    expect(parse("hello")[0].status).toBe("none");
    expect(parse("<img src=x onerror=alert(1)>")[0].status).toBe("none");
    expect(parse("A1".repeat(50_000))[0].status).toBe("none");
    expect(parse("L17110MH")[0].problems[0].message).toBe("8 characters, should be 21.");
  });

  it("checks 1,000 lines quickly", () => {
    const start = performance.now();
    expect(parse(Array(1000).fill(`Name Ltd, ${A}`).join("\n"))).toHaveLength(1000);
    expect(performance.now() - start).toBeLessThan(500);
  });

  it("applies a fix only when asked, and keeps the original", () => {
    const [e] = parse("L1711OMH1973PLC019786");
    const fixed = applySuggestion(e, 2026);
    expect(fixed).toMatchObject({ status: "valid", id: A, fixedFrom: "L1711OMH1973PLC019786" });
    expect(fixed.original).toBe("L1711OMH1973PLC019786");
  });
});

describe("CSV", () => {
  it("makes formula cells safe and escapes quotes", () => {
    for (const c of ["=1+1", "+1", "-1", "@SUM(A1)", " =1"]) expect(csvCell(c)).toBe(`"'${c}"`);
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  });
  it("includes the original input", () => {
    const csv = toCsv(parse(`=cmd ${A}`));
    expect(csv).toContain(`"'=cmd ${A}"`);
    expect(toCsv(parse("AAA-1234"))).toContain("Not included in an LLPIN");
  });
});
