# Paperwork on autopilot: a family's bank claim after a death

Patram Innovision Hackathon (BharatGen) · Track 1 · Lokesh Basu

A BharatGen Playground workflow on Patram 1.5 that checks a nominee's claim on a deceased depositor's bank account (RBI 2025 Directions on deceased customers' claims): one Patram Extract step reads the whole packet (5 credits), 14 free checks, a computed Route, and a claims-officer review only when a person is needed.

**Result:** 18 of 19 pre-registered synthetic cases right (v2 baseline 14/19); no clean claim wrongly rejected. Known miss: P15 (Ramesh vs Rajesh).

| Path | What |
|---|---|
| `workflow/deceased-claim-final.json` | The workflow to import (v1–v3 kept for history; v3 = final) |
| `cases.csv` | 19 cases, expected outcome and reason, committed before any run (`6d73037`) |
| `cases/<id>/` | Synthetic documents; `packet_sheet.png` is what was uploaded, `packet_run.pdf` the 85% copy used after server 502s |
| `results/run-v2-baseline.csv`, `results/run-final.csv` | Raw run records |
| `results/outcome-rule.md` | How the Route and checks become one outcome |
| `results/results-table.html`, `results/results-both-runs.csv` | Results, both runs side by side (`node tools/build-results.mjs`) |
| `docs/writeup.pdf` (`writeup.md`) | Two-page write-up |
| `docs/rules.html` | Decision rules with RBI sources |
| `docs/submission.md` | HackerEarth form answers |
| `film/` | The video: `film.html` + `film.js` timeline, `render.mjs`, `music.py` (original synthesized score), `build.sh`; output in `film/out/` |

## Reproduce a run

1. Import `workflow/deceased-claim-final.json` in the Patram Playground.
2. Upload `cases/<id>/packet_sheet.png` into the "Claim packet" slot and run (5 credits).
3. Read Route and the checks; apply `results/outcome-rule.md`; compare with `results/run-final.csv`.

All documents are synthetic: every person, bank, council and number is invented, and every page is marked SYNTHETIC SAMPLE. Film font: Fraunces (SIL Open Font License).
