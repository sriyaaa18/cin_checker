---
title: "CIN and LLPIN checker"
url: "https://claude.ai/chat/e5f0b6a4-087c-3a55-b69d-ee16284ebcb3"
created: "2026-12-28 15:58"
updated: "2026-12-30 21:04"
model: "claude-opus-5-6"
messages: 10
exported: "2026-12-30 21:28"
---

# CIN and LLPIN checker

> Not included: 38 tool calls, 38 tool results, 13 thinking blocks.

## You

*2026-12-28 15:58*

FileSure Project:  
Project Description:  
The task: build a CIN checker  
Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

* Valid or not (and if not, exactly what is wrong)  
* Company or LLP  
* Listed or unlisted  
* State  
* Year of incorporation  
* Company type (public, private, one-person company, government company, …)

Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).  
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions  
* Layout, typography, spacing and colour  
* How it looks and works on a phone as well as on a laptop  
* What it shows when the input is empty, wrong, or very long

My points in building this project:  
These are the user problems I want the CIN/LLPIN checker to handle, and how. Users are CAs, lawyers and business owners. Don't write code yet.

Pasting:  
1. Extra spaces, lowercase, invisible characters: clean automatically and show a small note saying what was tidied.  
2. Several IDs on one line, or commas/tabs from Excel: split into separate entries.  
3. Blank lines: skip without an error.

Errors in the ID:  
4. Wrong length: say "20 characters, should be 21". Report this first, and don't list false errors caused by shifted characters.  
5. Letter O for zero, or I for 1: show the exact position and [suggest a fix, but never change it silently].  
6. Several errors: show all the genuine ones together.  
7. Unknown state or company type code: name the code and position. [Say "Code not recognised, please verify" instead of calling it definitely wrong.]  
8. Year: reject future years, but allow very old ones, since some companies date from the 1800s.  
9. LLPIN without a hyphen: accept AAA1234 and display AAA-1234.

Understanding the result:  
10. Say "Valid format", never "Valid company". State clearly that we haven't checked MCA records.  
11. Support old and new state codes, using only codes confirmed in the research.  
12. For LLPINs, show "Not included in an LLPIN" for state, year and other missing details.

Using the page  
13. Many results: show a summary first (total, valid format, need attention) and an "Errors only" filter.  
14. Phone: use cards instead of a wide table.  
15. Errors: use an icon and text, not colour alone.  
16. Empty input: show a helpful message and a "Try an example" button.  
17. Very long text: shorten it on screen without breaking the layout.  
18. Privacy: do all checking in the browser. Say "Your list never leaves this page" only if that is true.  
19. Security: show pasted text as plain text, never as HTML.

20. Duplicates: [keep them, labelled "Same as line 3"].  
21. Numbering like "1." or names beside an ID: extract the ID if it is clear.  
22. 1,000 lines: must not freeze the page.  
23. CSV download including the original input, with cells starting with =, +, - or @ made safe for Excel.  
24. A note that a CIN can change over time, so details are "according to this CIN".

Don't write code yet, analyse the prompt and deliver what you understand and what you need to build.

---

## Claude

*2026-12-28 15:59*

<details>
<summary>Working notes</summary>

I'll check the CIN and LLPIN format against real sources first, so the analysis rests on confirmed rules.

</details>

<details>
<summary>Working notes</summary>

The sources disagree on some state codes, so I'm checking those next.

</details>

<details>
<summary>Working notes</summary>

A source says new registrar codes appeared in 2026, and the sources also disagree on what `FLC` means. I'm looking for real CINs to settle both.

</details>

You're building a one-page, browser-only tool that turns a messy pasted list into clear answers about each number. I checked the format research, and your 24 points hold up well. **Five need a decision before any code**, and the state codes hold a trap.

## What I understand
- **Users:** CAs, lawyers and business owners, often pasting from Excel, sometimes on a phone.
- **Promise:** it checks and explains the *format*. It doesn't prove the company exists.
- **Scoring:** AI steering carries the most marks (35), so your decisions and reasons matter as much as the page.

## What the research confirmed
There seems to be no public MCA specification for the CIN, so the code tables must come from real CINs and good secondary sources.

| Position | Part | Rule |
|---|---|---|
| 1 | Listing | L or U |
| 2–6 | Industry | 5 digits |
| 7–8 | State or registrar | Known 2-letter code |
| 9–12 | Year | 4 digits, not in the future |
| 13–15 | Company type | Known 3-letter code |
| 16–21 | Registration number | 6 digits |

- **LLPIN:** three letters and four digits, and nothing else is encoded in it. This supports your point 12.
- **Company types:** PTC, PLC, OPC, NPL, GOI, SGC, FTC, FLC, GAP, GAT, ULL, ULT.
- **Old years:** a 2014 West Bengal list includes a CIN from 1862, so point 8 is right.

**The state code trap**
- **Old and new pairs:** OD/OR, TS/TG and UT/UR are all in use.
- **Easy to get wrong:** Chhattisgarh is CT and Ladakh is LH, not CG and LA.
- **City registrars:** PN is Pune and TZ is Coimbatore. Show "Maharashtra (Pune registrar)".
- **New in February 2026:** DC, UW, MR, ME and WR. I found issued CINs using DC, UW, MR and ME, but none yet for WR.

## Decisions to make

1. **Unknown codes (point 7).** The brief asks for "valid or not", but "please verify" is neither.
   - *My pick:* a third status, "Needs checking". It counts under "need attention" and never as "Valid format".
2. **Spaces (points 1 and 2).** A space can separate two IDs or sit inside one, as in `L17110 MH 1973 PLC 019786`.
   - *My pick:* look for complete IDs first. If there are none, try joining the pieces and show a "tidied" note.
3. **Wrong length (points 4 and 6).** Length alone doesn't say *exactly* what is wrong.
   - *My pick:* stop the other checks, but name the short part when it's clear. For example: "20 characters, should be 21. The registration number has 5 digits, not 6."
4. **FLC meaning.** Some sources say a foreign company's public subsidiary, others a financial lease company.
   - *My pick:* use the first, with a note that sources differ.
5. **Odd combinations.** A listed private company (L with PTC) looks contradictory.
   - *My pick:* show a note, not an error. Also don't reject TS before 2014, because older Telangana companies were re-coded.

## Gaps I'd add
- **Other ID types:** say "This looks like a GSTIN" (or a PAN) instead of listing CIN errors. Foreign companies have their own number, such as F01234.
- **No ID on a line:** show "No CIN or LLPIN found" and keep the original text visible.
- **Line numbers:** one line can hold several IDs, so keep the original line number for "Same as line 3".
- **Privacy (point 18):** the claim is true only if the list never goes into a network request, the web address or analytics.
- **Accessibility:** make it usable by keyboard, and have screen readers announce the results.

## What needs building
1. **Code tables:** states and company types, each with its source and a "confirmed" flag.
2. **Input reader:** cleans, splits, extracts IDs and records what was tidied.
3. **Checker:** takes one ID and returns its status, errors with positions, suggested fixes and decoded details. It's separate from the page, so it can be tested alone.
4. **Results page:** input box, example button, summary, filter, and cards on phones.
5. **CSV export:** includes the original input and is safe for Excel.
6. **Tests:** at least one for each of your 24 points, plus a 1,000-line list.
7. **README:** your decisions, sources and known limits.

I'd use plain HTML, CSS and JavaScript with no backend. It's fast, supports the privacy claim and is easy to explain in an interview. For 1,000 lines, drawing the results is the slow part, so they should appear in batches.

**Leave out:** live MCA lookup, logins, saved history and industry names. The brief doesn't ask for them.

**Standing out:** several public GitHub projects already look like this same task, and many cover these codes. Clear error messages, phone design and your reasoning will set yours apart. Don't copy from them, and write the README decisions in your own words.

Do you agree with my five picks, or would you change any? Once you confirm, the next step is the exact wording and layout of each result, still before code.

---

## You

*2026-12-30 20:03*

Decisions to make

1. Unknown codes (point 7). The brief asks for "valid or not", but "please verify" is neither.

```
   * My pick: a third status, "Code not recognised, please verify". It counts under "need attention" and never as "Valid format".
```

2. Spaces (points 1 and 2). A space can separate two IDs or sit inside one, as in `L17110 MH 1973 PLC 019786`.

```
   * My pick: look for complete IDs first. If there are none, try joining the pieces and show a "tidied" note.
```

3. Wrong length (points 4 and 6). Length alone doesn't say exactly what is wrong.

```
   * My pick: stop the other checks, but name the short part when it's clear. For example: "20 characters, should be 21. The registration number has 5 digits, not 6."
```

4. FLC meaning. Some sources say a foreign company's public subsidiary, others a financial lease company. [falconebiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html)[bajajfinserv](https://www.bajajfinserv.in/what-is-cin)

```
   * My pick: use the first, with a note that sources differ.
```

5. Odd combinations. A listed private company (L with PTC) looks contradictory.

```
   * My pick: show a note, not an error. Also don't reject TS before 2014, because older Telangana companies were re-coded.
```

---

## Claude

*2026-12-30 20:04*

All five are settled. Your wording for the first one is better than mine because it tells people what to do. Each decision needs one rule to work in practice:

1. **Unknown codes:** if an ID also has a definite error, "Not valid format" wins and both problems are listed.
2. **Spaces:** join pieces only if they form one complete ID. If there's any doubt, don't guess.
3. **Wrong length:** name the short part only when every other part fits.
4. **FLC:** show the note only on FLC results.
5. **Odd combinations:** they still count as "Valid format".

## Page layout, top to bottom
1. **Title:** "CIN and LLPIN checker"
2. **One line below:** "Paste company or LLP numbers to see what each one means."
3. **Input box**, then **Check numbers** and **Try an example**
4. **Privacy line:** "Your list never leaves this page."
5. **Summary:** "12 checked · 9 valid format · 3 need attention"
6. **Filter and download:** All / Needs attention, and **Download CSV**
7. **Results:** a table on laptops, cards on phones
8. **Footer note:** "We check the format only, not MCA records. Details are according to this CIN, which can change over time."

I renamed your "Errors only" filter to "Needs attention", because it also includes unrecognised codes, which aren't definite errors.

## Order inside each result
Status → ID → problem and suggested fix → decoded details → small notes (tidied, duplicate, FLC)

## Exact wording

| Situation | What the user sees |
|---|---|
| Correct CIN | **✓ Valid format**<br>Company · Listed · Maharashtra · 1973 · Public limited company |
| Correct LLPIN | **✓ Valid format**<br>LLP. State, year and other details: Not included in an LLPIN |
| Wrong length | **✕ Not valid format**<br>20 characters, should be 21. The registration number has 5 digits, not 6. |
| Letter O for zero | **✕ Not valid format**<br>Character 6 is the letter O, but should be a digit. Did you mean `L17110MH1973PLC019786`? **[Use this]** |
| Future year | **✕ Not valid format**<br>Year 2031 (characters 9–12) is in the future. |
| Unknown state | **! Code not recognised, please verify**<br>State code "XX" (characters 7–8) isn't in our list. |
| Listed private company | **✓ Valid format**<br>Note: a listed private company is unusual. Please check this number. |
| FLC | **✓ Valid format**<br>Public subsidiary of a foreign company. Note: some sources describe FLC as a financial lease company. |
| Tidied | Tidied: removed spaces, changed to capitals |
| Duplicate | Same as line 3 |
| No ID on the line | **✕ No CIN or LLPIN found**<br>The original text, shortened if long |
| Empty box | Paste at least one CIN or LLPIN, or try an example. |

**[Use this]** changes the ID only when the user clicks it, so nothing is corrected silently.

## Two details to approve
- **Duplicates:** count them in the total, so it matches the number of IDs pasted.
- **CSV columns:** Line, Original input, Checked ID, Status, Problems, Suggested fix, Type, Listing, State, Year, Company type, Notes.

Save your five decisions and reasons now for the README. Your change to the first one is a good example of you steering the AI, not just accepting its answer.

Is there any wording you'd change? If not, I'll make a visual mockup for phone and laptop next, so you can approve the design before we write code.

---

## You

*2026-12-30 20:10*

Frameworks:

Framework -	Next.js (App Router) -	UI and API together, with no separate server  
Language -	TypeScript - Catches mistakes early and looks professional to reviewers  
Styling	- Tailwind CSS + shadcn/ui - 	A clean, responsive UI quickly  
Validation -	Zod + a regex	Clear error messages for each invalid part of the CIN  
Backend -  if needed	Next.js - Route Handlers	Keeps API keys hidden from the browser  
Database -  if needed	Supabase (Postgres) -	Only for search history or saved company data  
Testing - Vitest -	A few tests on the CIN logic can help you stand out  
Hosting -	GitHub + Vercel - Redeploys on every push

Put the CIN logic in its own file, such as `lib/cin.ts`, separate from the UI. It should split the 21 characters like this:  
`L17110MH1973PLC019786`

* `L`: listed (`U` means unlisted)  
* `17110`: industry code  
* `MH`: state  
* `1973`: year of incorporation  
* `PLC`: company type  
* `019786`: registration number

If you don't know TypeScript or Next.js yet, use React (Vite) with JavaScript and Tailwind. You'll probably have to explain your code in an interview, so a simpler stack you understand is the safer choice.

---

## Claude

*2026-12-30 20:10*

**Use the simpler option at the end: React (Vite) + JavaScript + Tailwind + Vitest, on GitHub + Vercel.** The Next.js stack is good, but most of its extra parts solve problems this project doesn't have. I suggested plain HTML and JavaScript earlier, but React suits the filter, cards and **[Use this]** button better, so I'd switch.

| Suggested | Verdict | Why |
|---|---|---|
| Next.js | Skip | Its main benefit here is a server, and you don't need one. |
| Route Handlers | Skip | There are no API keys to hide, and sending the list to a server would break "Your list never leaves this page". |
| Supabase | Skip | You aren't saving history, and storing client lists creates a privacy problem. |
| Zod + a regex | Skip | One regex only says pass or fail. You need positions, suggested fixes and a third status, so your own checking function is clearer. |
| shadcn/ui | Skip | You only need a few buttons, a text box and cards. |
| TypeScript | Optional | Use it only if you can already explain it. |
| Tailwind | Keep | It makes the phone and laptop layouts quicker to build. |
| Vitest | Keep | Tests prove the rules work, which supports your architecture score. |
| GitHub + Vercel | Keep | It's free and redeploys on every push. |

The advice to keep the CIN logic in its own file is right, and its breakdown of the example is correct. I'd split it a little further:

- `lib/codes.js`: state and company type tables, with sources
- `lib/parseInput.js`: cleans, splits and extracts IDs
- `lib/checkId.js`: checks one CIN or LLPIN
- `lib/exportCsv.js`: makes the Excel-safe download
- `components/`: input box, summary, filter and result card
- `tests/`: tests for your 24 points

The `lib` files never touch the page, so each can be tested alone. That's also an easy design to explain in an interview.

**For your README:** "I considered Next.js with a database, but chose a browser-only app because the checks need no server and users' lists should stay private." Put it in your own words.

To keep the privacy line true, leave Vercel Analytics off and store the fonts in the project instead of loading them from Google.

**How comfortable are you with React and JavaScript?** If they're new to you, I'll keep the code simple and explain each file as we build. Either way, the phone and laptop mockup comes next.

---

## You

*2026-12-30 20:14*

Act as a senior product designer and frontend engineer. Build a polished, responsive UI for a "CIN Checker" web app. It is my take-home project for a job application, so it must look professional and work reliably from a live link.

WHAT IT DOES  
The user enters an Indian Corporate Identification Number (CIN). The app validates its format and explains each part.  
Example: L17110MH1973PLC019786  
- L = listing status (L listed, U unlisted)  
- 17110 = industry code  
- MH = state code  
- 1973 = year of incorporation  
- PLC = company type  
- 019786 = registration number

TECH STACK  
Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Lucide icons. Deploy on Vercel. No database or login. Keep the CIN logic in lib/cin.ts, separate from the UI.

LAYOUT (single page)  
1. Slim header: app name and light/dark toggle  
2. Main area: short headline, one-line explanation, large CIN input, "Check CIN" button, and a "Try an example" link  
3. Result card: clear status, the CIN split into 6 color-coded segments, and a labelled explanation of each  
4. Short "How to read a CIN" section  
5. Simple footer

VISUAL STYLE  
- Clean, trustworthy fintech look with generous white space  
- Off-white background, dark navy text, one deep teal accent  
- Green only for valid, red only for errors  
- Inter for text, a monospace font for the CIN  
- Subtle borders, 12px rounded corners, minimal shadows  
- No purple gradients, glassmorphism, stock images, or fake stats and testimonials

INTERACTIONS  
- Auto-uppercase, trim spaces, and show a live 0/21 character counter  
- Submit with Enter  
- Hovering, focusing or tapping a segment highlights its explanation  
- Copy and Clear buttons  
- Short, subtle animations that respect reduced-motion settings

STATES TO DESIGN  
Empty, typing, valid, and invalid. For an invalid CIN, say exactly which part is wrong and how to fix it, e.g. "Characters 7-8 must be a valid state code. You entered 'XX'."

ACCURACY  
Say "Valid CIN format", never "Verified company", because a format check does not prove the company exists. Do not invent company details. If a code is not recognised, say so.

QUALITY  
- Works from 360px mobile to desktop with no horizontal scrolling  
- Keyboard accessible, visible focus, proper labels, WCAG AA contrast  
- Never rely on color alone to show status

If I attach a project brief, follow it wherever it conflicts with this prompt. First describe the design in 5 lines, then give the complete code file by file, followed by steps to run it locally and deploy to Vercel.

---

## Claude

*2026-12-30 20:21*

> 📎 cin-checker.zip (49.8 KB)

> 📎 desk-results.png (377.5 KB) 809×1512

> 📎 phone-results.png (370.2 KB) 138×1568

<details>
<summary>Working notes</summary>

I'll build this as a real, tested project. Your brief needs a pasted list and LLPINs, so the input will take many lines instead of one CIN. First I'm checking the setup.

</details>

<details>
<summary>Working notes</summary>

The real shadcn registry isn't reachable from here, so I'll write its components in the same standard form. Logic comes first, since everything else depends on it.

</details>

<details>
<summary>Working notes</summary>

All 27 logic tests pass. Now the interface.

</details>

<details>
<summary>Working notes</summary>

Everything passes. Last visual check of the changed rows, then I'll package it.

</details>

Your CIN Checker is built and tested, but not online yet. The full code is in `cin-checker.zip` as separate files, so you don't have to copy anything from chat.

## The design in 5 lines
1. An off-white page with navy text and one teal accent, using Inter for text and IBM Plex Mono for the numbers.
2. The input box comes first, with a live counter, an example link and the privacy line.
3. Each CIN opens into six coloured parts, and choosing a part highlights its explanation.
4. Results show as a table on laptops and as cards on phones, with the status first.
5. Every status has an icon and words, so colour is never the only signal.

## Where I followed your brief instead of the prompt
- **Input:** it takes a list of CINs and LLPINs, not one CIN.
- **Enter key:** it checks a single number. In a longer list, or on a phone, it starts a new line.
- **Unknown codes:** they show "Code not recognised, please verify", as you decided.

I used Next.js and TypeScript as you asked. There's still no backend, so the privacy line is true.

## What I tested
- All 27 rule tests pass, and a fresh install from the zip builds without errors.
- In a real browser, 1,000 lines took about 0.2 seconds.
- There's no sideways scrolling at 360px, and the main text colours meet AA contrast in light and dark.
- I haven't tested it on a real phone or in Safari.

## Run it on your computer
Install Node.js 20.9 or newer, unzip the file, open a terminal in the `cin-checker` folder, and run:
```bash
npm install
npm run dev
```
Then open `http://localhost:3000`. Run the tests with `npm test`.

## Put it online
1. Create an empty GitHub repository called `cin-checker`.
2. In the project folder, run this with your own username:
```bash
git init
git add .
git commit -m "Build CIN and LLPIN checker"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/cin-checker.git
git push -u origin main
```
3. On vercel.com, sign in with GitHub, choose **Add New → Project**, import the repository and click **Deploy**.
4. Open the live link on your phone and in a private window. Leave Vercel Analytics off.

## Before you submit
- **Rewrite the README decisions in your own words.** AI steering is worth 35 points, so add where you changed or rejected an AI suggestion.
- **Learn `lib/cin.ts` and `lib/parse.ts` first.** They hold the main logic, so expect interview questions on them.
- **Know the weak spot:** I found no real CIN using `WR` (Kolkata), so the code marks it as unconfirmed.
- **shadcn/ui:** I couldn't reach its site, so I wrote the button, text box and card by hand in its style. Say that if you're asked.

Want me to walk you through `lib/cin.ts` next, the way you'd explain it in the interview?

---

## You

*2026-12-30 20:57*

I need a live link of this working page, open to anyone. Not a file and not localhost

---

## Claude

*2026-12-30 21:04*

<details>
<summary>Working notes</summary>

I'll get this online for you. First I'm checking which hosting routes I can use from here.

</details>

<details>
<summary>Working notes</summary>

You already have a `cin_checker` repository on GitHub, updated about 20 minutes ago. I'm checking what's in it and whether it's already online.

</details>

<details>
<summary>Working notes</summary>

The repository is confirmed as yours, and the static build passes every browser test. Publishing now.

</details>

<details>
<summary>Working notes</summary>

Both pushes worked and GitHub has turned Pages on. Now I'm opening the public address in a signed-out browser, to see what a stranger would see.

</details>

<details>
<summary>Working notes</summary>

The first publish usually takes a minute or two. I'll wait, then look again.

</details>

<details>
<summary>Working notes</summary>

GitHub has the publish job queued on its side. I'll keep checking until it finishes.

</details>

<details>
<summary>Working notes</summary>

It's live. One last check: that the buttons work on the public page.

</details>

Your CIN Checker is live, and anyone can open it without signing in:

## **https://sriyaaa18.github.io/cin_checker/**

I opened it in a signed-out browser and ran the example list, and the results came up correctly. If you see a 404 page, refresh once, because the site is only a few minutes old.

**What I did**
- I used your empty GitHub repository, [sriyaaa18/cin_checker](https://github.com/sriyaaa18/cin_checker), and published with GitHub Pages, which your brief allows.
- The code is on the `main` branch, and the published site is on `gh-pages`.
- I changed the app to a plain static site, so there's no server to receive anyone's list. All the tests still pass.

**What to know**
- **The repository is public.** Anyone can read the code, and the two commits I made show "Claude" as the author.
- **The README is still my draft.** Rewrite the decisions in your own words before you submit.
- **Use the GitHub code from now on.** The zip I sent earlier is slightly out of date.
- **Changes don't go live automatically.** Editing `main` won't update the site. Ask me to republish, or connect the repository to Vercel for automatic updates.

Before you submit, open the link on your own phone and try pasting a few CINs, since I haven't tested it on a real phone.
