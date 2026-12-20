# Paperwork on autopilot: a family's bank claim after a death

**Patram Innovision Hackathon · Track 1 · Lokesh Basu · 20 December 2026**

## The problem

When someone dies, a family member has to claim the money in their bank account. RBI's 2025 Directions on deceased customers' claims (RBI/2025-26/82, para 9) keep the nominee route short: a signed claim form, the death certificate and the claimant's ID. The bank must settle within 15 days of complete papers, or pay interest for the delay (para 31, 33). The papers are few, but each one has to be checked against the others, by eye, at a branch. The same mistakes come back every time: no nominee on record, an account number one digit off, a certificate with no registration number, the wrong file uploaded. Each costs the family another visit.

## The workflow (`workflow/deceased-claim-final.json`)

| Step | What it does | Cost |
|---|---|---|
| Patram 1.5 Extract | Reads the whole claim packet as one sheet and returns 30 fields: names, dates, account numbers, registration number, nominee, joint holder, plus judgements (is a death certificate actually there, is it readable, is this a different certificate, are these names one person) | 5 credits per claim |
| 14 Check rules | Documents present, form signed, account numbers equal, claim dated after the death, registration number present, names consistent, ID is the claimant's, claimant is the nominee (strict name match) | free |
| Route (computed) | HUMAN REVIEW (wrong or unreadable document), REQUEST DOCUMENT (something required is missing), REJECT (joint holder alive, claimant not the nominee), else RULES DECIDE | free |
| Claims officer | A Review step that opens only when Route is HUMAN REVIEW | free |

On RULES DECIDE, any failed check rejects; otherwise the claim is approved. Flags are shown to the officer but do not block. This outcome rule was written down before the final run (`results/outcome-rule.md`).

## The test set

19 synthetic packets, every page marked SYNTHETIC SAMPLE, with invented people, banks and numbers, and labels in Marathi, Hindi or Kannada beside English. The expected outcome of each was committed in git (`6d73037`) before any run: 7 approve, 3 request document, 6 reject, 3 human review. The clean cases include the things a careful clerk accepts and a careless system rejects: "S. KUMAR PATIL" for Suresh Kumar Patil, "Laxmi" for "Lakshmi", day-first dates that would look impossible read the US way, a Rs 18.47 lakh nominee claim with no succession certificate (para 9 forbids asking for one), a tilted phone photo of a passbook. The problem cases: no nominee, death certificate missing but ticked "enclosed", unsigned form, son claiming when the wife is the nominee, account number one digit off, claim dated before the death, no registration number, Ramesh on the passbook but Rajesh on the death certificate, a birth certificate in place of the death certificate, a blurred certificate, a rotated ID photo, and a joint account whose second holder is alive.

## Results (`results/results-table.html`)

| | v2 baseline | Final |
|---|---|---|
| Exact expected outcome | 14/19 | **18/19** |
| Clean claims wrongly rejected | 2/7 | **0/7** |
| Clean claims not approved | 3/7 | **0/7** |
| Problem claims stopped | 11/12 | **11/12** |

Final run, per outcome (precision / recall): approve 7/8 / 7/7, request document 3/3 / 3/3, reject 5/5 / 5/6, human review 3/3 / 3/3.

**What changed from v2 to final, and why.** Each change answers a failure seen in v2; the final run used the same 19 packets and expected outcomes.

- *Names.* v2 used the Playground's fuzzy name match. It scored Laxmi/Lakshmi 67% and failed it, yet passed Rajesh/Ramesh. Final asks Patram whether the names on all documents are one person, with initials and spellings allowed. C06 fixed.
- *ID name.* v2 read only the first name off the ID ("Shobha"). Final asks for the full name and whether the ID is the claimant's. C02 and C06 fixed.
- *A ticked box is not a document.* In P09 the claim form ticks "death certificate enclosed" and v2 believed it. Final: "a tick saying enclosed does not count". Readability is now judged only when the document is present, so a missing certificate is a request, not a human review.
- *A guard we kept.* On P11 Patram's own judgement said claimant Kiran Vijay Rao is the registered nominee Meena Vijay Rao. The strict name-match check caught it, so that check stays in code.

**The miss: P15.** Patram read "Ramesh Annappa Gowda" on the passbook and "Rajesh Annappa Gowda" on the death certificate correctly, then judged them the same person, and the claim was approved. Same father's name and surname, one letter apart: it could be a brother's certificate. Two fixes we would test next, neither tested yet: look up the registration number on the Civil Registration System and compare the registered name, or a stricter first-name check in code that still allows an initial (S.) and known transliterations (Laxmi/Lakshmi), since a plain string match would break C03 and C06.

## Use of Patram 1.5, and the limits we worked around

- **One read per claim.** All the extraction and every judgement come from one Extract step, so a claim costs 5 credits whatever its size; the 14 checks and the review are free.
- **Judgement, not just OCR.** Fields like "is an actual death certificate shown", "is it too blurred to read", "is a different certificate in its place" make Patram say when it cannot vouch for a page; those route to a person instead of a guess.
- **32K context.** Four full-page documents did not fit, so each packet is one sheet with the documents tiled in two columns (`cases/*/packet_sheet.png`).
- **Intermittent 502s on large sheets.** We retried; when a sheet failed twice we re-ran it at 85% scale (P08 in the final run; `packet_run.pdf`).

## Impact and limits

A branch could screen a packet at the counter and tell the family on the first visit what is missing or wrong. The 15-day clock only starts once papers are complete, so catching a missing document early is time the family gets back. Limits: 19 synthetic cases, one intended problem per case; the nominee and simplified no-nominee routes only, not Wills or disputes; the Indian-language labels were not checked by a native speaker; the real steps (CRS lookup, core-banking nomination record, payout) are listed in the workflow but not built.

## Reproduce

Import `workflow/deceased-claim-final.json` in the Playground, upload `cases/<id>/packet_sheet.png` (or `packet_run.pdf`, the 85% copy, if the server returns 502), and compare the Route and checks with `results/run-final.csv` using the rule in `results/outcome-rule.md`. Expected outcomes and reasons: `cases.csv`; rules and sources: `docs/rules.html`. Video: captions only, original synthesized music, no voiceover.
