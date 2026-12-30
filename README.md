# CIN Checker

Paste Indian company numbers (CINs) and LLP numbers (LLPINs), one per line, to see
whether each one is well formed, what is wrong if it isn't, and what each part means.

Everything runs in the browser. There is no backend, database, login or analytics.

**Live site:** https://sriyaaa18.github.io/cin_checker/

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # rules, parsing and CSV tests
npm run build      # static site in out/
```

## Where things are

| File | Job |
| --- | --- |
| `lib/codes.ts` | State, registrar and company type codes |
| `lib/cin.ts` | Rules for one CIN or LLPIN, with exact error messages |
| `lib/parse.ts` | Cleans pasted text, finds the IDs, records what was tidied |
| `lib/csv.ts` | CSV download that is safe to open in Excel |
| `components/` | The page: input, results and the colour-coded breakdown |
| `tests/` | Tests for the `lib` files |

`lib` never touches the page, so every rule can be tested alone.

## Decisions

| Question | Decision |
| --- | --- |
| Code not in our list | "Code not recognised, please verify", because our list may be incomplete |
| Wrong length | Stop other checks, since later characters have shifted. Name the short part if only one is wrong |
| Letter O or I in place of a digit | Suggest a fix. Change it only when the user chooses "Use this" |
| Spaces inside an ID | Join pieces only when they clearly form one CIN |
| Listed private company | A note, not an error |
| FLC | Shown as a public subsidiary of a foreign company, with a note that sources differ |
| Enter key | Checks a single ID. In a longer list, or on a phone, it starts a new line |

## Sources and limits

- We found no single official MCA list of CIN codes. The tables follow
  [FalconEbiz's guide](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html).
- `WR` (Kolkata II) is marked `unconfirmed`: we found no issued CIN that uses it.
- A valid format does not prove that a company exists or is active.
- Industry codes are shown as they are. NIC editions differ, so a name could be wrong.
