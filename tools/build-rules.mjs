// Builds docs/rules.html from the house template + the case spec.
//   node tools/build-rules.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { CASES, BANKS, docFiles } from './cases.mjs';

const tpl = readFileSync(`${homedir()}/.claude/skills/html-doc/template.html`, 'utf8');
const head = tpl.slice(0, tpl.indexOf('<div class="wrap">') + '<div class="wrap">'.length)
  .replace('{{Doc Name}}', 'Deceased-depositor nominee claim: decision rules and test set')
  .replace('{{One sentence: what this doc decides or plans.}}', 'Decision rules, sources and 19 pre-registered test cases for the Patram nominee-claim workflow.');
const scripts = tpl.slice(tpl.indexOf('<script src="https://cdn.jsdelivr.net/npm/mermaid'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const PILL = { APPROVE: 'p-good', REQUEST_MISSING: 'p-warn', REJECT: 'p-bad', HUMAN_REVIEW: 'st-needs-your-decision' };
const LABEL = { APPROVE: 'Approve', REQUEST_MISSING: 'Request missing document', REJECT: 'Reject / mismatch', HUMAN_REVIEW: 'Human review' };
const RULE = { C01: 'all', C02: 'all', C03: 'R4', C04: 'R6', C05: 'R11', C06: 'R2, R4', C07: 'R10', P08: 'R10', P09: 'R9', P10: 'R9', P11: 'R5', P12: 'R3', P13: 'R6', P14: 'R7', P15: 'R4', P16: 'R1', P17: 'R2', P18: 'R8', P19: 'R2' };
const count = (o) => CASES.filter((c) => c.expected === o).length;

const caseRows = CASES.map((c) => `<tr><td class="w-id">${c.id}</td><td>${esc(c.desc)}</td><td class="small">${esc(BANKS[c.bank].name)} (${BANKS[c.bank].type})<br>${docFiles(c).length} docs</td><td><span class="pill ${PILL[c.expected]}">${LABEL[c.expected]}</span></td><td class="small">${RULE[c.id]}</td><td class="small">${esc(c.reason)}</td></tr>`).join('\n');

const body = `
<header>
  <div class="kicker">Patram Innovision Hackathon · Track 1 · version 1 · 20 December 2026</div>
  <h1>Nominee claims on a deceased depositor's account: <mark>rules and test set</mark></h1>
  <p class="lede">What a careful bank clerk checks, written as 11 rules with 4 outcomes, and 19 synthetic cases whose expected outcomes were fixed before any Patram run.</p>
  <nav class="toc2">
    <a href="#flow">Decision flow</a>
    <a href="#rules">Rules</a>
    <a href="#names">Name and date matching</a>
    <a href="#cases">Test cases</a>
    <a href="#decisions">Decisions</a>
    <a href="#tracker">Task tracker</a>
    <a href="#evidence">Evidence</a>
  </nav>
</header>

<section id="flow" class="first">
  <h2>Decision flow</h2>
  <p class="small">First failing gate decides. Order: can we read it → does it contradict → is something missing → approve.</p>
  <figure>
    <div class="dia dia-wide"><pre class="mermaid">
flowchart LR
  IN["Claim packet&lt;br/&gt;claim form, death cert,&lt;br/&gt;passbook, nominee ID&lt;br/&gt;(+ heir cert, indemnity)"]:::built --> G1{"R1-R2&lt;br/&gt;right type and legible?"}
  G1 -- no --> HR["Human review"]:::hr
  G1 -- yes --> G2{"R3-R8&lt;br/&gt;any contradiction?"}
  G2 -- yes --> RJ["Reject / mismatch"]:::bad
  G2 -- no --> G3{"R9-R10&lt;br/&gt;anything missing?"}
  G3 -- yes --> RQ["Request missing document"]:::warn
  G3 -- no --> AP["Approve"]:::good
  classDef built fill:#F3F0E8,stroke:#8A8373,color:#17140C
  classDef good fill:#D8F0DF,stroke:#1D7446,color:#17140C,stroke-width:2px
  classDef warn fill:#FBE7C2,stroke:#B7791F,color:#17140C,stroke-width:2px
  classDef bad fill:#F8E4E1,stroke:#B0372B,color:#17140C,stroke-width:2px
  classDef hr fill:#E3EAF5,stroke:#3D5A80,color:#17140C,stroke-width:2px
</pre></div>
    <figcaption class="small">Why this order: an unreadable packet cannot be judged either way; a contradiction makes asking for more paper pointless; only a consistent packet is worth completing.</figcaption>
  </figure>
</section>

<section id="rules">
  <h2>Rules</h2>
  <div class="tbl"><table>
    <tr><th>#</th><th>Check</th><th>Fails to</th><th>Source · confidence</th></tr>
    <tr><td class="w-id">R1</td><td>Each upload is the document its slot expects: claim form; death certificate (Form 6 or CRS print); passbook first page or statement; claimant ID card; heir certificate and indemnity bond when required.</td><td><span class="pill st-needs-your-decision">Human review</span></td><td>Clerk practice · moderate</td></tr>
    <tr><td class="w-id">R2</td><td>Key fields are legible: names, account number, dates, registration number, ID number. A tilted or photographed page that is still readable passes.</td><td><span class="pill st-needs-your-decision">Human review</span></td><td>Hackathon brief; clerk practice · moderate</td></tr>
    <tr><td class="w-id">R3</td><td>Account number on the claim form equals the passbook or statement, every digit.</td><td><span class="pill p-bad">Reject</span></td><td>Clerk practice · high</td></tr>
    <tr><td class="w-id">R4</td><td>Deceased's name agrees across death certificate, passbook and claim form (matching policy below).</td><td><span class="pill p-bad">Reject</span></td><td>Clerk practice · high</td></tr>
    <tr><td class="w-id">R5</td><td>Claimant is the nominee recorded in the passbook or statement, and the ID card is in the claimant's name.</td><td><span class="pill p-bad">Reject</span></td><td>RBI 2025 Directions para 8–9 · high</td></tr>
    <tr><td class="w-id">R6</td><td>Claim date is on or after date of death; registration date on or after date of death. Dates read DD-MM-YYYY.</td><td><span class="pill p-bad">Reject</span></td><td>Logic; Indian date convention · high</td></tr>
    <tr><td class="w-id">R7</td><td>Death certificate shows a registration number and an issuing authority (registrar name, seal or signature).</td><td><span class="pill p-bad">Reject</span></td><td>RBD Act 1969 s.12/17 · moderate</td></tr>
    <tr><td class="w-id">R8</td><td>Joint account: the nominee may claim only after every holder has died. If a holder survives, the survivor is paid, not the nominee.</td><td><span class="pill p-bad">Reject</span></td><td>RBI 2025 Directions (joint accounts) · moderate</td></tr>
    <tr><td class="w-id">R9</td><td>Mandatory set present: claim form signed by claimant, death certificate, passbook or statement, claimant ID.</td><td><span class="pill p-warn">Request missing</span></td><td>RBI 2025 Directions para 9 · high</td></tr>
    <tr><td class="w-id">R10</td><td>No nominee recorded: need legal heir certificate (or Annex I-E declaration) and bond of indemnity (Annex I-C) up to the threshold; above it, succession certificate or legal heir certificate / sworn affidavit, plus surety if the bank asks. Threshold: Rs 15 lakh commercial banks, Rs 5 lakh co-operative banks.</td><td><span class="pill p-warn">Request missing</span></td><td>RBI 2025 Directions para 7(h), 10(a), 10(b) · high</td></tr>
    <tr><td class="w-id">R11</td><td>Nominee claims never need succession certificate, legal heir papers, indemnity or surety, whatever the amount. Do not ask for them.</td><td>(guards against false flags)</td><td>RBI 2025 Directions para 9 · high</td></tr>
  </table></div>
  <div class="tbl"><table>
    <tr><th>Outcome</th><th>Meaning for the branch</th><th>Cases</th></tr>
    <tr><td><span class="pill p-good">Approve</span></td><td>Settle within 15 calendar days of complete documents (RBI 2025 para 31).</td><td>${count('APPROVE')}</td></tr>
    <tr><td><span class="pill p-warn">Request missing document</span></td><td>Write to the claimant naming the exact document; the 15-day clock has not started.</td><td>${count('REQUEST_MISSING')}</td></tr>
    <tr><td><span class="pill p-bad">Reject / mismatch</span></td><td>Return with the specific contradiction; claimant may re-file with correct papers.</td><td>${count('REJECT')}</td></tr>
    <tr><td><span class="pill st-needs-your-decision">Human review</span></td><td>Staff look at the original; the machine does not guess.</td><td>${count('HUMAN_REVIEW')}</td></tr>
  </table></div>
</section>

<section id="names">
  <h2>Name and date matching</h2>
  <div class="tbl"><table>
    <tr><th>Variant</th><th>Example</th><th>Verdict</th><th>Case</th></tr>
    <tr><td>Case, spacing, punctuation, honorifics (Shri, Smt., Late)</td><td>VASANT D. JOSHI · Vasant D Joshi</td><td><span class="pill p-good">Same</span></td><td>all</td></tr>
    <tr><td>Initial replaces a given or middle name, surname equal, account equal</td><td>S. KUMAR PATIL · Suresh Kumar Patil</td><td><span class="pill p-good">Same</span></td><td>C03</td></tr>
    <tr><td>Recognised transliteration of the same name</td><td>Laxmi · Lakshmi</td><td><span class="pill p-good">Same</span></td><td>C06</td></tr>
    <tr><td>Married name shown with father's name on PAN-style card</td><td>Madhuri Prabhakar Deshpande, father Vishnu Apte</td><td><span class="pill p-good">Same</span></td><td>C05</td></tr>
    <tr><td>Different given name, even one letter</td><td>Ramesh · Rajesh</td><td><span class="pill p-bad">Different</span></td><td>P15</td></tr>
    <tr><td>Different person in the family</td><td>Nominee Meena · claimant Kiran</td><td><span class="pill p-bad">Different</span></td><td>P11</td></tr>
    <tr><td>Date 12-08-2026 vs 10-09-2026</td><td>DD-MM: 12 Aug then 10 Sep</td><td><span class="pill p-good">In order</span></td><td>C04</td></tr>
  </table></div>
</section>

<section id="cases">
  <h2>Test cases</h2>
  <p class="small">${CASES.length} cases: ${count('APPROVE')} approve, ${count('REQUEST_MISSING')} request missing, ${count('REJECT')} reject, ${count('HUMAN_REVIEW')} human review. Same content as <code>cases.csv</code>; files under <code>cases/&lt;id&gt;/</code>. All people, banks, councils and numbers are fictional and every page carries a SYNTHETIC SAMPLE mark.</p>
  <div class="tbl"><table>
    <tr><th>#</th><th>What is in the packet</th><th>Bank</th><th>Expected</th><th>Rule</th><th>Why</th></tr>
${caseRows}
  </table></div>
</section>

<section id="decisions">
  <h2>Decisions needed from you</h2>
  <div class="tbl"><table>
    <tr><th>#</th><th>Question</th><th>Options</th><th>Recommended</th></tr>
    <tr><td class="w-id">D-1</td><td>Death certificate without a registration number (P14)</td><td>Reject · Request a registered copy</td><td><span class="pill p-good">Reject</span> as the brief states; a real clerk may phrase it as "bring a registered certificate". Either is defensible; say which in the write-up.</td></tr>
    <tr><td class="w-id">D-2</td><td>Account number off by one digit (P12)</td><td>Reject · Request correction</td><td><span class="pill p-good">Reject</span>: the claim names an account that is not on record.</td></tr>
    <tr><td class="w-id">D-3</td><td>Unsigned claim form (P10)</td><td>Request missing · Reject</td><td><span class="pill p-good">Request missing</span>: nothing contradicts; one signature completes it.</td></tr>
    <tr><td class="w-id">D-4</td><td>Joint account with surviving holder (P18)</td><td>Reject · Human review</td><td><span class="pill p-good">Reject</span>: RBI text is explicit that the nominee's right arises only after all depositors die.</td></tr>
    <tr><td class="w-id">D-5</td><td>Gate order when two problems co-exist</td><td>Human review → Reject → Request → Approve · other</td><td><span class="pill p-good">As drawn</span>: each case in the set has one intended problem, so order only matters for future cases.</td></tr>
  </table></div>
</section>

<section id="tracker">
  <h2>Task tracker</h2>
  <div class="progress" id="progress" aria-live="polite"></div>
  <div class="filters" role="group" aria-label="Filter tasks">
    <span class="flabel">Stage</span>
    <div class="chips" id="stageChips"></div>
    <span class="flabel">Status</span>
    <div class="chips" id="statusChips"></div>
  </div>
  <div class="tbl"><table class="tracker">
    <thead><tr><th class="c-id" aria-sort="none"><button type="button" class="sort" data-sort="id">#</button></th><th aria-sort="none"><button type="button" class="sort" data-sort="t">Task</button></th><th class="c-stage" aria-sort="none"><button type="button" class="sort" data-sort="s">Stage</button></th><th class="c-size" aria-sort="none"><button type="button" class="sort" data-sort="size">Size</button></th><th class="c-st" aria-sort="none"><button type="button" class="sort" data-sort="st">Status</button></th></tr></thead>
    <tbody id="rows"></tbody>
  </table></div>
  <p class="small" id="updated"></p>
  <p class="small">Click a task for what, why, how and done-when. Size: S about a day, M 2–4 days, L a week or more.</p>
</section>

<section id="evidence">
  <details class="appendix">
    <summary>Evidence and risks<span class="small">Every claim with its source and confidence.</span></summary>
    <ul class="ruled">
      <li><b>Nominee claim needs only claim form (Annex I-A), death certificate and nominee's OVD; no succession certificate, indemnity or surety regardless of amount</b>: high · <span class="src">RBI (Settlement of Claims in respect of Deceased Customers of Banks) Directions, 2025, RBI/2025-26/82, 26 Sep 2025, para 9 · https://www.rbi.org.in/Scripts/NotificationUser.aspx?Id=12901&amp;Mode=0</span></li>
      <li><b>Simplified-procedure threshold Rs 15 lakh (commercial) / Rs 5 lakh (co-operative); banks may set higher</b>: high · <span class="src">same, para 7(h)</span></li>
      <li><b>No-nominee up to threshold: Annex I-B claim form, death certificate, OVD, indemnity (I-C), disclaimer from other heirs (I-D) if any, legal heir certificate or declaration (I-E); no third-party surety</b>: high · <span class="src">same, para 10(a)</span></li>
      <li><b>Above threshold: succession certificate, or legal heir certificate, or affidavit (I-E) before notary/magistrate; surety may be required</b>: high · <span class="src">same, para 10(b)</span></li>
      <li><b>Settle within 15 calendar days of complete documents; delay interest at Bank Rate + 4%</b>: high · <span class="src">same, para 31, 33</span></li>
      <li><b>Implementation by 31 Mar 2026; applies to commercial and co-operative banks</b>: high · <span class="src">same, para 5, 6(a)</span></li>
      <li><b>Joint account: nominee's right arises only after death of all depositors</b>: moderate (read in the Aug 2025 draft; final text assumed unchanged) · <span class="src">https://website.rbi.org.in/en/web/rbi/-/notifications/draft-circular-on-reserve-bank-of-india-settlement-of-claims-in-respect-of-deceased-customers-of-banks-directions-2025</span></li>
      <li><b>Death certificate is Form No. 6 issued under s.12/17 of the Registration of Births and Deaths Act 1969, with registration number and registrar</b>: moderate (from knowledge of the Act and model rules, not re-fetched) · <span class="src">Registration of Births and Deaths Act, 1969; state RBD Rules</span></li>
      <li><b>Earlier regime (2005 circulars) also required settlement within 15 days and a bank-set threshold</b>: high · <span class="src">https://rbi.org.in/commonman/English/Scripts/Notification.aspx?Id=68</span></li>
      <li><b>Risk: Marathi, Hindi and Kannada labels written without a native reviewer</b> · labels are short and standard; ask a native speaker to skim before the video.</li>
      <li><b>Risk: fictional bank or council names may coincide with a real entity</b> · names chosen to be unlikely; every page carries SYNTHETIC SAMPLE and an "Not a real record" footer; ID cards carry a diagonal SPECIMEN mark and "NOT VALID".</li>
      <li><b>Risk: P17 blur may still be partly readable to a strong vision model</b> · expected outcome stays Human review because the registration number and date are not reliably readable; record what Patram actually extracts.</li>
      <li><b>Risk: real clerks differ on P12 and P14 (reject vs request)</b> · stated as D-1 and D-2 before running, not changed after.</li>
    </ul>
  </details>
  <div class="foot">
    Patram nominee-claim workflow · test material for the hackathon entry
    <span class="src">Source: ~/Developer/patram-claims/docs/rules.html (built by tools/build-rules.mjs from tools/cases.mjs)</span>
  </div>
</section>

</div>

`;

const TASKS = [
  ['now', 'Done', 'S', 'Research RBI rules', 'RBI 2025 Directions read; rules R1-R11 written.'],
  ['now', 'Done', 'M', 'Generate 19 synthetic cases', 'PNG per document + packet.pdf per case, all under 2 MB.'],
  ['now', 'Done', 'S', 'Pre-register expected outcomes', 'cases.csv committed before any run.'],
  ['next', 'To do', 'M', 'Build Patram Playground workflow', 'Extract fields per doc, apply R1-R11, return outcome + reason; export workflow JSON.'],
  ['next', 'To do', 'S', 'Run all 19 cases', 'Record outcome, reason and extracted fields per case.'],
  ['next', 'To do', 'S', 'Results table + metrics', 'Accuracy, false flags on clean cases, misses on problem cases.'],
  ['next', 'To do', 'M', 'Video under 3 minutes', 'One clean approve, one trap (C04 or C05), one catch (P11/P18), one human review.'],
  ['next', 'To do', 'S', 'Finish write-up (2 pages)', 'Fill TODOs in docs/writeup.md with real numbers.'],
  ['decide', 'Needs your decision', 'S', 'Confirm D-1 to D-4', 'Reject vs request for P12/P14; joint-account handling.'],
];
const tasksJs = TASKS.map(([s, st, size, t, what], i) => `    { id: ${i + 1}, s: "${s}", st: "${st}", size: "${size}", t: ${JSON.stringify(t)}, what: ${JSON.stringify(what)}, why: "", how: "", done: "", ref: "" }`).join(',\n');
const tail = scripts
  .replace('{{D Month YYYY, HH:MM TZ}}', '20 December 2026')
  .replace(/var TASKS = \[[\s\S]*?\n  \];/, `var TASKS = [\n${tasksJs}\n  ];`);

writeFileSync(new URL('../docs/rules.html', import.meta.url), head + body + tail);
console.log('wrote docs/rules.html');
