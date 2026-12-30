import { describe, expect, it } from "vitest";
import { checkCin, checkLlpin } from "../lib/cin";
import { STATE_CODES } from "../lib/codes";

const YEAR = 2026;
const check = (id: string) => checkCin(id, YEAR);
const messages = (id: string) => check(id).problems.map((p) => p.message);

describe("checkCin", () => {
  it("decodes the example from the brief", () => {
    const r = check("L17110MH1973PLC019786");
    expect(r.status).toBe("valid");
    expect(r.details).toEqual({
      listing: "Listed",
      state: "Maharashtra",
      year: "1973",
      companyType: "Public limited company",
    });
    expect(r.segments.map((s) => s.text)).toEqual(["L", "17110", "MH", "1973", "PLC", "019786"]);
  });

  it("names the short part, and nothing else, when the length is wrong", () => {
    expect(messages("L17110MH1973PLC19786")).toEqual([
      "20 characters, should be 21. The registration number has 5 digits, not 6.",
    ]);
    expect(messages("17110MH1973PLC019786")[0]).toContain("The first letter, L or U, is missing");
  });

  it("gives only the count when the wrong part is unclear", () => {
    expect(messages("L1711MH197PLC019786")).toEqual(["19 characters, should be 21."]);
  });

  it("points at a letter O and suggests a fix without applying it", () => {
    const r = check("L1711OMH1973PLC019786");
    expect(r.status).toBe("invalid");
    expect(r.id).toBe("L1711OMH1973PLC019786");
    expect(r.problems[0].message).toBe("Character 6 is the letter O, but should be a digit.");
    expect(r.suggestion).toBe("L17110MH1973PLC019786");
  });

  it("fixes a zero typed for the letter O", () => {
    expect(check("U72900KA20200PC123456").suggestion).toBe("U72900KA2020OPC123456");
  });

  it("reports several genuine errors together", () => {
    const r = check("X17110MH2031PLC01978A");
    expect(r.problems.map((p) => p.segment)).toEqual(["listing", "year", "number"]);
    expect(r.suggestion).toBeUndefined();
  });

  it("asks to verify unknown codes instead of calling them wrong", () => {
    const r = check("U72900XX2015PTC123456");
    expect(r.status).toBe("verify");
    expect(r.problems[0].message).toContain("“XX” isn’t in our list");
    expect(check("U72900KA2015ZZZ123456").status).toBe("verify");
    expect(messages("U72900CG2015PTC123456")[0]).toContain("normally use CT");
  });

  it("lets a definite error win over an unknown code, and shows both", () => {
    const r = check("U72900XX2031PTC123456");
    expect(r.status).toBe("invalid");
    expect(r.problems).toHaveLength(2);
  });

  it("rejects future years but allows this year and very old ones", () => {
    expect(check("U72900KA2027PTC123456").status).toBe("invalid");
    expect(check("U72900KA2026PTC123456").status).toBe("valid");
    expect(check("L50403WB1862PLC000114").status).toBe("valid");
  });

  it("accepts old, new and registrar codes", () => {
    for (const code of ["OR", "OD", "TG", "TS", "UR", "UT", "CT", "LH", "PN", "TZ", "DC", "UW", "MR", "ME", "WR"]) {
      expect(STATE_CODES[code], code).toBeDefined();
    }
    expect(check("U72900PN2015PTC123456").details.state).toBe("Maharashtra (Pune registrar)");
    expect(check("U72900TS2005PTC123456").status).toBe("valid");
  });

  it("adds notes, not errors, for FLC and listed private companies", () => {
    const flc = check("U72900KA2015FLC123456");
    expect(flc.status).toBe("valid");
    expect(flc.notes[0]).toContain("Sources differ");
    const odd = check("L72900KA2015PTC123456");
    expect(odd.status).toBe("valid");
    expect(odd.notes[0]).toContain("unusual");
  });
});

describe("checkLlpin", () => {
  it("accepts an LLPIN with or without the hyphen", () => {
    expect(checkLlpin("AAA1234")).toMatchObject({ status: "valid", id: "AAA-1234" });
    expect(checkLlpin("AAA-1234").status).toBe("valid");
  });
  it("explains length and lookalike errors", () => {
    expect(checkLlpin("AAA-123").problems[0].message).toContain("6 characters, should be 7");
    expect(checkLlpin("AAA-12O4").suggestion).toBe("AAA-1204");
  });
});
