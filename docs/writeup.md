# Paperwork on autopilot: settling a deceased depositor's account

**Patram Innovision Hackathon · Track 1 · Lokesh Basu · draft, results TODO**

## The problem

When an account holder dies, the family walks into the branch with a claim form, a death certificate, the passbook and an ID card. A clerk checks them by eye, often over several visits. RBI's 2025 Directions on deceased customers' claims (RBI/2025-26/82, in force from 31 March 2026) say the bank must settle within 15 calendar days of receiving complete papers, or pay interest at Bank Rate + 4% for the delay. The checks are simple, but there are many of them, and families make the same mistakes every time: a missing nomination, a mistyped account number, a blurred photo of the certificate. Each one costs a grieving family another trip.

## What the workflow does

A Patram 1.5 Playground workflow (no code) takes the packet: claim form, death certificate, passbook or statement, nominee ID, and the legal heir certificate and indemnity bond when there is no nominee. It reads every page, including Hindi, Marathi and Kannada labels, and returns one of four outcomes with a one-line reason the branch can send to the family:

| Outcome | When |
|---|---|
| Approve | Everything agrees and is complete |
| Request missing document | Something required is absent, e.g. no nominee on record and no legal heir certificate |
| Reject / mismatch | Documents contradict: account number, names, nominee, dates, unregistered certificate, joint holder still alive |
| Human review | A page is unreadable or is the wrong document |

The 11 rules, with sources, are in `docs/rules.html`. Three of them are traps a careless system falls into and a careful clerk does not:

- **Big nominee claims need no succession certificate.** RBI para 9 forbids asking for one whatever the amount (case C05, Rs 18.47 lakh).
- **Indian dates are DD-MM.** Death "12-08-2026" and claim "10-09-2026" are in order (C04). Read the US way, the claim would predate the death.
- **A nominee cannot claim while a joint holder is alive.** The survivor gets the money (P18).

## How we tested it

We wrote 19 synthetic cases and fixed each expected outcome in `cases.csv` before the first run (git commit `6d73037`). Every person, bank, council and number is invented, and every page carries a SYNTHETIC SAMPLE mark. No real Aadhaar, PAN, bank or medical record was used.

- 7 clean cases that must be approved, including the name variants a clerk accepts: "S. KUMAR PATIL" against "Suresh Kumar Patil", and "Laxmi" against "Lakshmi". One clean passbook is a tilted phone photo.
- 12 problem cases: missing death certificate, unsigned form, no nominee, nominee mismatch, account number one digit off, claim dated before the death, certificate with no registration number, a different given name (Ramesh vs Rajesh), a birth certificate uploaded in place of the death certificate, a blurred low-resolution scan, a rotated and blurred ID photo, and a joint account with a surviving holder.

## Results

TODO: fill in after the runs.

| Metric | Value |
|---|---|
| Cases correct (outcome) | TODO / 19 |
| Clean cases wrongly flagged (false alarms) | TODO / 7 |
| Problem cases caught (any non-approve) | TODO / 12 |
| Problem cases with the exact expected outcome | TODO / 12 |
| Reasons that name the right document or field | TODO / 19 |
| Median time per packet | TODO s |

Per-case table: TODO (`results.csv`: case, expected, got, reason given, correct?).

What it got wrong and why: TODO, with the specific case IDs. Do not tune the rules after seeing results; any change gets a new version and a re-run of all 19.

## Use of Patram 1.5

TODO: which Playground blocks were used (document reading, field extraction, comparison, decision), how the Indic labels were handled, and one screenshot of the workflow graph. Workflow JSON: `workflow/patram-claims.json` (TODO).

## Impact and limits

- A branch could screen packets at the counter and tell the family on the first visit what is missing, instead of on the third.
- Limits: synthetic data only; one intended problem per case; the rules cover the nominee and simplified no-nominee routes, not Wills or court disputes (RBI para 11). Labels in Marathi, Hindi and Kannada were not checked by a native speaker. TODO: note any failure pattern from the results.
