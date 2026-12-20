# HackerEarth submission: paste-ready answers

Event: Patram Innovision Hackathon by BharatGen, https://www.hackerearth.com/community/challenges/hackathon/bharatgen-hackathon-2026/
Closes: 28 Dec 2026, 11:59 PM IST (event page shows "Dec 18 – Dec 28, 2026 · 8:00 PM – 11:59 PM · Asia/Kolkata").
Track 1 must include: workflow file, at least 15 synthetic test cases with expected outcomes written before running, results table, video up to 3 minutes, write-up up to 2 pages (Themes tab and bharatgen.hackerearth.com track checklist).

The submission form itself sits behind the HackerEarth login, so its exact field names were not visible. The fields below are the ones a HackerEarth hackathon submission normally asks for; match each answer to the closest field on the form.

---

## Title

Paperwork on autopilot: a family's bank claim after a death

## Track / theme

Track 1: Paperwork on autopilot (BharatGen Playground, no code)

## Short description / tagline (one line)

A Patram 1.5 Playground workflow that checks a nominee's claim on a deceased depositor's bank account the way a careful branch clerk would: 18 of 19 pre-registered synthetic cases right, no clean claim wrongly rejected, 5 credits a claim.

## Problem (what and who)

When an account holder dies, a family member has to claim the money. Under RBI's 2025 Directions on deceased customers' claims (RBI/2025-26/82), a nominee needs only a signed claim form, the death certificate and an ID (para 9), and the bank must settle within 15 days of complete papers (para 31). The papers are few, but a clerk checks each one against the others by eye. The same mistakes recur: no nominee on record, an account number one digit off, a certificate with no registration number, the wrong document uploaded. Each costs a grieving family another branch visit.

## Solution / approach

One Patram 1.5 Extract step reads the whole claim packet as one sheet and returns 30 fields, including judgements: is an actual death certificate shown (a ticked "enclosed" box does not count), is it readable, is a different certificate in its place, are the deceased's names on all documents one person. Fourteen free Check rules compare the fields (documents present, form signed, account numbers equal, claim dated after the death, registration number present, ID is the claimant's, claimant is the nominee by strict name match). A computed Route sends each claim to HUMAN REVIEW, REQUEST DOCUMENT, REJECT or RULES DECIDE, and a claims-officer Review step opens only for HUMAN REVIEW. On RULES DECIDE, any failed check rejects; otherwise the claim is approved.

## How we tested it (evaluation)

19 synthetic claim packets (every page marked SYNTHETIC SAMPLE; invented people, banks and numbers; Marathi, Hindi and Kannada labels beside English): 7 approve, 3 request document, 6 reject, 3 human review. Expected outcomes were committed in git (commit 6d73037) before any run. The cases are built to trip a careless system: initials ("S. KUMAR PATIL"), transliterations (Laxmi/Lakshmi), day-first dates, a Rs 18.47 lakh nominee claim with no succession certificate (RBI para 9 forbids asking for one), a tilted phone photo, a ticked-but-missing death certificate, a son claiming when his mother is the nominee, a one-digit account mismatch, a claim dated before the death, a missing registration number, Ramesh vs Rajesh, a birth certificate in place of the death certificate, a blurred certificate, a rotated ID photo, and a joint account whose second holder is alive.

## Results

| | v2 baseline | Final |
|---|---|---|
| Exact expected outcome | 14/19 | 18/19 |
| Clean claims wrongly rejected | 2/7 | 0/7 |
| Clean claims not approved | 3/7 | 0/7 |
| Problem claims stopped | 11/12 | 11/12 |

Final run precision / recall: approve 7/8 / 7/7, request document 3/3 / 3/3, reject 5/5 / 5/6, human review 3/3 / 3/3.

What changed v2 → final, each from a v2 failure: Patram (not fuzzy string matching) judges name variants; the ID's full name is read; a ticked "enclosed" box no longer counts as a death certificate; readability is judged only when the document is present; the strict name-match check on the nominee stays in code because Patram's own judgement said Kiran = Meena.

Known miss, P15: Patram read "Ramesh" and "Rajesh" correctly but judged them the same person, so the claim was approved. Next fixes, not yet tested: a Civil Registration System lookup of the registration number, or a stricter first-name rule that still allows initials and known transliterations.

## Use of Patram 1.5

All reading and judgement come from one Extract step per claim (5 credits); checks and review are free. Patram's judgement fields act as abstention: when it cannot vouch for a page (unreadable, wrong document), the claim goes to a person. Limits worked around: the 32K context could not hold four full pages, so each packet is one tiled sheet; intermittent 502s on large sheets were retried, and a sheet that failed twice was re-run at 85% scale (P08).

## Impact

A branch could screen the packet at the counter and tell the family on the first visit what is missing or wrong. The 15-day settlement clock starts only once papers are complete, so catching a missing document early is time the family gets back.

## Limits and next steps

19 synthetic cases, one intended problem each; nominee and simplified no-nominee routes only (no Wills or disputes); Indian-language labels not checked by a native speaker. Next: fix P15, test on more and messier packets, then wire the real steps listed in the workflow (CRS lookup, core-banking nomination record, payout).

## How to reproduce

Import `workflow/deceased-claim-final.json` into the BharatGen Playground, upload `cases/<id>/packet_sheet.png` (or `packet_run.pdf`, the 85% copy, if the server returns 502), and compare Route and checks with `results/run-final.csv` using the rule in `results/outcome-rule.md`.

## Video URL

TODO (Lokesh): upload `film/out/patram-claims-film-1080p.mp4` (2:43, captions burned in, original synthesized music, no voiceover) as an unlisted YouTube video, add `film/out/patram-claims-film.en.srt` as the caption track, paste the link here.

## Source code / repository link

https://github.com/lcbasu/patram-claims (private). If the form needs judges to open it, either make it public or attach the files below; Track 1 does not require a public repository.

---

## Files to attach

| File | What |
|---|---|
| `workflow/deceased-claim-final.json` | The workflow file (Playground export) |
| `docs/writeup.pdf` | Write-up, 2 pages |
| `results/results-table.html` | Results table: headline, confusion matrices, precision/recall, per-case both runs |
| `results/results-both-runs.csv` | Same per-case results as CSV, v2 and final side by side |
| `cases.csv` | 19 test cases with expected outcome and reason (committed before any run) |
| `docs/rules.html` | Decision rules with RBI sources, and the test set |
| `film/out/patram-claims-film-1080p.mp4` | The video, if the form takes an upload instead of a link |
| A zip of `cases/` (optional) | The synthetic packets, so organisers can re-run every case |
