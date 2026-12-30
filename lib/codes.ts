/**
 * Code tables for CIN segments.
 *
 * MCA does not appear to publish one official list of CIN codes, so these come
 * from published guides, checked against issued CINs where possible.
 * `unconfirmed` marks a code for which no issued CIN was found.
 */

export interface StateCode {
  name: string;
  /** Set when the code belongs to one registrar office, not the whole state. */
  registrar?: string;
  /** Set when newer companies in this state use a different code. */
  older?: true;
  unconfirmed?: true;
}

export const STATE_CODES: Record<string, StateCode> = {
  AN: { name: "Andaman and Nicobar Islands" },
  AP: { name: "Andhra Pradesh" },
  AR: { name: "Arunachal Pradesh" },
  AS: { name: "Assam" },
  BR: { name: "Bihar" },
  CH: { name: "Chandigarh" },
  CT: { name: "Chhattisgarh" },
  DD: { name: "Daman and Diu" },
  DL: { name: "Delhi" },
  DN: { name: "Dadra and Nagar Haveli" },
  GA: { name: "Goa" },
  GJ: { name: "Gujarat" },
  HP: { name: "Himachal Pradesh" },
  HR: { name: "Haryana" },
  JH: { name: "Jharkhand" },
  JK: { name: "Jammu and Kashmir" },
  KA: { name: "Karnataka" },
  KL: { name: "Kerala" },
  LD: { name: "Lakshadweep" },
  LH: { name: "Ladakh" },
  MH: { name: "Maharashtra" },
  ML: { name: "Meghalaya" },
  MN: { name: "Manipur" },
  MP: { name: "Madhya Pradesh" },
  MZ: { name: "Mizoram" },
  NL: { name: "Nagaland" },
  OD: { name: "Odisha" },
  PB: { name: "Punjab" },
  PY: { name: "Puducherry" },
  RJ: { name: "Rajasthan" },
  SK: { name: "Sikkim" },
  TN: { name: "Tamil Nadu" },
  TR: { name: "Tripura" },
  TS: { name: "Telangana" },
  UP: { name: "Uttar Pradesh" },
  UT: { name: "Uttarakhand" },
  WB: { name: "West Bengal" },

  // Older codes that still appear on issued CINs
  OR: { name: "Odisha", older: true },
  TG: { name: "Telangana", older: true },
  UR: { name: "Uttarakhand", older: true },

  // Registrar offices with a code of their own
  PN: { name: "Maharashtra", registrar: "Pune" },
  TZ: { name: "Tamil Nadu", registrar: "Coimbatore" },

  // Registrar offices operating from 16 February 2026
  DC: { name: "Delhi", registrar: "Delhi II" },
  ME: { name: "Maharashtra", registrar: "Nagpur" },
  MR: { name: "Maharashtra", registrar: "Mumbai II" },
  UW: { name: "Uttar Pradesh", registrar: "Uttar Pradesh II" },
  WR: { name: "West Bengal", registrar: "Kolkata II", unconfirmed: true },
};

/** Common abbreviations that are not the ones used in CINs. */
export const STATE_HINTS: Record<string, string> = {
  CG: "CINs for Chhattisgarh normally use CT.",
  LA: "CINs for Ladakh normally use LH.",
  UK: "CINs for Uttarakhand normally use UT or UR.",
  UA: "CINs for Uttarakhand normally use UT or UR.",
};

export interface TypeCode {
  name: string;
  note?: string;
}

export const TYPE_CODES: Record<string, TypeCode> = {
  PLC: { name: "Public limited company" },
  PTC: { name: "Private limited company" },
  OPC: { name: "One person company" },
  NPL: { name: "Not-for-profit company (Section 8)" },
  GOI: { name: "Central government company" },
  SGC: { name: "State government company" },
  FTC: { name: "Private subsidiary of a foreign company" },
  FLC: {
    name: "Public subsidiary of a foreign company",
    note: "Sources differ on FLC. Some describe it as a financial lease company.",
  },
  GAP: { name: "Public company limited by guarantee" },
  GAT: { name: "Private company limited by guarantee" },
  ULL: { name: "Public company with unlimited liability" },
  ULT: { name: "Private company with unlimited liability" },
};
