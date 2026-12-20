// Builds results/results-both-runs.csv and results/results-table.html (house template)
// from cases.csv, results/run-v2-baseline.csv and results/run-final.csv.
//   node tools/build-results.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

const ROOT = new URL('..', import.meta.url).pathname;
const csv = (f) => {
  const rows = [];
  for (const line of readFileSync(ROOT + f, 'utf8').trim().split('\n')) {
    const out = []; let cur = '', q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur); rows.push(out);
  }
  const [h, ...r] = rows;
  return r.map((x) => Object.fromEntries(h.map((k, i) => [k, x[i] ?? ''])));
};
const N = (s) => s.replace(/_/g, ' ').replace('REQUEST MISSING', 'REQUEST DOCUMENT');
const cases = csv('cases.csv');
const v2 = Object.fromEntries(csv('results/run-v2-baseline.csv').map((r) => [r.case_id, r]));
const fin = Object.fromEntries(csv('results/run-final.csv').map((r) => [r.case_id, r]));
const OUT = ['APPROVE', 'REQUEST DOCUMENT', 'REJECT', 'HUMAN REVIEW'];

// ---------- side-by-side CSV ----------
const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
const lines = [['case_id', 'description', 'expected', 'v2_outcome', 'v2_correct', 'v2_note', 'final_route', 'final_checks_pass_flag_fail', 'final_outcome', 'final_correct', 'final_note', 'change'].join(',')];
for (const c of cases) {
  const a = v2[c.case_id], b = fin[c.case_id], exp = N(c.expected_outcome);
  if (N(a.expected) !== exp || N(b.expected) !== exp) throw new Error('expected mismatch ' + c.case_id);
  const change = a.correct === b.correct ? (b.correct === 'yes' ? 'right both runs' : 'wrong both runs') : (b.correct === 'yes' ? 'fixed' : 'broke');
  lines.push([c.case_id, c.description, exp, a.derived_outcome, a.correct, a.note, b.route, b.checks_pass_flag_fail, b.derived_outcome, b.correct, b.note, change].map(q).join(','));
}
writeFileSync(ROOT + 'results/results-both-runs.csv', lines.join('\n') + '\n');

// ---------- metrics ----------
function metrics(run) {
  const m = Object.fromEntries(OUT.map((e) => [e, Object.fromEntries(OUT.map((g) => [g, 0]))]));
  for (const c of cases) m[N(c.expected_outcome)][run[c.case_id].derived_outcome]++;
  const per = OUT.map((o) => {
    const tp = m[o][o], pred = OUT.reduce((s, e) => s + m[e][o], 0), act = OUT.reduce((s, g) => s + m[o][g], 0);
    return { o, tp, pred, act, p: pred ? tp / pred : null, r: act ? tp / act : null };
  });
  const correct = per.reduce((s, x) => s + x.tp, 0);
  const clean = cases.filter((c) => c.case_id.startsWith('C'));
  const prob = cases.filter((c) => c.case_id.startsWith('P'));
  return {
    m, per, correct,
    cleanRejected: clean.filter((c) => run[c.case_id].derived_outcome === 'REJECT').length,
    cleanFlagged: clean.filter((c) => run[c.case_id].derived_outcome !== 'APPROVE').length,
    probCaught: prob.filter((c) => run[c.case_id].derived_outcome !== 'APPROVE').length,
    probExact: prob.filter((c) => run[c.case_id].correct === 'yes').length,
  };
}
const A = metrics(v2), B = metrics(fin);
const pct = (x) => (x == null ? '–' : `${Math.round(x * 100)}%`);
const frac = (n, d) => `${n}/${d}`;

// ---------- HTML ----------
const tpl = readFileSync(`${homedir()}/.claude/skills/html-doc/template.html`, 'utf8');
const head = tpl.slice(0, tpl.indexOf('<div class="wrap">') + '<div class="wrap">'.length)
  .replace('{{Doc Name}}', 'Results: deceased-depositor claim workflow on Patram 1.5')
  .replace('{{One sentence: what this doc decides or plans.}}', '19 pre-registered synthetic cases, two runs of the Patram 1.5 Playground workflow, side by side.');
const mermaidScript = tpl.slice(tpl.indexOf('<script src="https://cdn.jsdelivr.net/npm/mermaid'), tpl.indexOf('<script>\n(function () {\n  // Task tracker'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const PILL = { APPROVE: 'p-good', 'REQUEST DOCUMENT': 'p-warn', REJECT: 'p-bad', 'HUMAN REVIEW': 'st-needs-your-decision' };
const LABEL = { APPROVE: 'Approve', 'REQUEST DOCUMENT': 'Request document', REJECT: 'Reject', 'HUMAN REVIEW': 'Human review' };
const pill = (o) => `<span class="pill ${PILL[o]}">${LABEL[o]}</span>`;
const mark = (ok) => (ok === 'yes' ? '<span class="cell-y">✓</span>' : '<span class="cell-n">✗</span>');

const rows = cases.map((c) => {
  const a = v2[c.case_id], b = fin[c.case_id], exp = N(c.expected_outcome);
  const chg = a.correct !== b.correct;
  return `<tr${chg ? ' class="new"' : ''}><td class="w-id">${c.case_id}</td><td>${esc(c.description)}</td><td>${pill(exp)}</td><td>${pill(a.derived_outcome)} ${mark(a.correct)}<div class="small">${esc(a.note)}</div></td><td>${pill(b.derived_outcome)} ${mark(b.correct)}<div class="small">Route: ${esc(b.route)} · checks ${esc(b.checks_pass_flag_fail)}${b.note ? ' · ' + esc(b.note) : ''}</div></td></tr>`;
}).join('\n');

const matrix = (M, title) => `<div><h3>${title}</h3><div class="tbl"><table>
<tr><th>Expected ↓ · Got →</th>${OUT.map((o) => `<th class="num">${LABEL[o]}</th>`).join('')}</tr>
${OUT.map((e) => `<tr><td>${LABEL[e]}</td>${OUT.map((g) => `<td class="num">${M.m[e][g] ? (e === g ? `<b>${M.m[e][g]}</b>` : `<span class="cell-n">${M.m[e][g]}</span>`) : '·'}</td>`).join('')}</tr>`).join('\n')}
</table></div></div>`;

const prTable = `<div class="tbl"><table>
<tr><th>Outcome</th><th class="num">Cases</th><th class="num">v2 precision</th><th class="num">v2 recall</th><th class="num">Final precision</th><th class="num">Final recall</th></tr>
${OUT.map((o, i) => { const a = A.per[i], b = B.per[i]; return `<tr><td>${pill(o)}</td><td class="num">${b.act}</td><td class="num">${pct(a.p)} <span class="small">(${frac(a.tp, a.pred)})</span></td><td class="num">${pct(a.r)} <span class="small">(${frac(a.tp, a.act)})</span></td><td class="num">${pct(b.p)} <span class="small">(${frac(b.tp, b.pred)})</span></td><td class="num">${pct(b.r)} <span class="small">(${frac(b.tp, b.act)})</span></td></tr>`; }).join('\n')}
</table></div>`;

const body = `
<header>
  <div class="kicker">Patram Innovision Hackathon · Track 1 · results · version 1 · 20 December 2026</div>
  <h1>Deceased-depositor claims: <mark>18 of 19 right</mark> on the final run</h1>
  <p class="lede">19 synthetic claim packets with outcomes committed before any run (git <code>6d73037</code>), run twice through the same Patram 1.5 Playground workflow: v2 baseline and final.</p>
  <nav class="toc2">
    <a href="#headline">Headline</a>
    <a href="#flow">Workflow</a>
    <a href="#matrix">Confusion matrix</a>
    <a href="#pr">Precision and recall</a>
    <a href="#cases">Per case</a>
    <a href="#changes">What changed</a>
    <a href="#evidence">Evidence</a>
  </nav>
</header>

<section id="headline" class="first">
  <h2>Headline</h2>
  <div class="tbl"><table>
    <tr><th>Metric</th><th class="num">v2 baseline</th><th class="num">Final</th></tr>
    <tr><td>Cases with the exact expected outcome</td><td class="num">${frac(A.correct, 19)}</td><td class="num"><b>${frac(B.correct, 19)}</b></td></tr>
    <tr><td>Clean claims wrongly rejected</td><td class="num">${frac(A.cleanRejected, 7)}</td><td class="num"><b>${frac(B.cleanRejected, 7)}</b></td></tr>
    <tr><td>Clean claims not approved (any false alarm)</td><td class="num">${frac(A.cleanFlagged, 7)}</td><td class="num"><b>${frac(B.cleanFlagged, 7)}</b></td></tr>
    <tr><td>Problem claims stopped (anything but approve)</td><td class="num">${frac(A.probCaught, 12)}</td><td class="num"><b>${frac(B.probCaught, 12)}</b></td></tr>
    <tr><td>Problem claims with the exact expected outcome</td><td class="num">${frac(A.probExact, 12)}</td><td class="num"><b>${frac(B.probExact, 12)}</b></td></tr>
    <tr><td>Patram credits per claim</td><td class="num">5</td><td class="num">5</td></tr>
  </table></div>
  <p class="small">The one final miss is P15 (Rajesh vs Ramesh): approved when it should be rejected. Confidence: high (both run CSVs, every case).</p>
</section>

<section id="flow">
  <h2>Workflow</h2>
  <figure>
    <div class="dia dia-wide"><pre class="mermaid">
flowchart LR
  D["Claim packet&lt;br/&gt;one sheet"]:::built --> E["Patram 1.5 Extract&lt;br/&gt;30 fields · 5 credits"]:::ext
  E --> C["14 code checks&lt;br/&gt;free"]:::built
  C --> R{"Route"}
  R -->|HUMAN REVIEW| H["Claims officer&lt;br/&gt;review step"]:::change
  R -->|REQUEST DOCUMENT| Q["Ask family for&lt;br/&gt;the missing paper"]:::built
  R -->|REJECT| X["Reject with reason"]:::built
  R -->|RULES DECIDE| Y["Any failed check: reject&lt;br/&gt;else approve"]:::new
  classDef built fill:#F3F0E8,stroke:#8A8373,color:#17140C
  classDef change fill:#FBE7C2,stroke:#B7791F,color:#17140C,stroke-width:2px
  classDef new fill:#D8F0DF,stroke:#1D7446,color:#17140C,stroke-width:2px
  classDef ext fill:#E3EAF5,stroke:#3D5A80,color:#17140C
</pre></div>
    <figcaption class="small">Source: <code>workflow/deceased-claim-final.json</code>. The review step opens only when Route is HUMAN REVIEW.</figcaption>
  </figure>
</section>

<section id="matrix">
  <h2>Confusion matrix</h2>
  <div class="two">${matrix(A, 'v2 baseline · 14/19')}${matrix(B, 'Final · 18/19')}</div>
</section>

<section id="pr">
  <h2>Precision and recall per outcome</h2>
  ${prTable}
  <p class="small">Precision: of the cases given this outcome, how many should have had it. Recall: of the cases that should have had it, how many got it.</p>
</section>

<section id="cases">
  <h2>Per case, both runs</h2>
  <p class="small">Highlighted rows changed between runs. Same file as CSV: <code>results/results-both-runs.csv</code>.</p>
  <div class="tbl"><table>
    <tr><th>#</th><th>Case</th><th>Expected</th><th>v2 baseline</th><th>Final</th></tr>
${rows}
  </table></div>
</section>

<section id="changes">
  <h2>What changed, v2 → final</h2>
  <div class="tbl"><table>
    <tr><th>Change</th><th>Why (seen in v2)</th><th>Cases</th></tr>
    <tr><td>Patram judges whether the deceased's names on all documents are one person (field <code>deceased_names_same_person</code>), replacing the fuzzy name-match code check</td><td>Fuzzy match scored Laxmi/Lakshmi 67% (fail) yet passed Rajesh/Ramesh</td><td>C06 fixed; P15 still wrong</td></tr>
    <tr><td>ID name hint asks for the full name; Patram judges whether the ID is the claimant's</td><td>ID read as first name only ("Shobha")</td><td>C02, C06 fixed</td></tr>
    <tr><td>"A tick saying enclosed does not count" as a death certificate</td><td>P09's ticked box was read as a certificate being present</td><td>P09 fixed</td></tr>
    <tr><td>Readability sends to human review only when the document is present</td><td>A missing certificate is a request, not an unreadable page</td><td>P09</td></tr>
    <tr><td>Outcome rule written down before the final run: Route decides; on RULES DECIDE any failed check rejects, flags inform the officer but do not block</td><td>C07 (no nominee, heir papers present) went to review because the nominee rule flagged an empty nominee</td><td>C07 fixed</td></tr>
    <tr><td>Kept the strict name-match code check on claimant vs nominee</td><td>In the final run Patram's own judgement said claimant Kiran is nominee Meena</td><td>P11 kept right</td></tr>
  </table></div>
</section>

<section id="evidence">
  <details class="appendix">
    <summary>Evidence and risks<span class="small">Every claim with its source and confidence.</span></summary>
    <ul class="ruled">
      <li><b>Expected outcomes committed before any run</b>: high · <span class="src">git show 6d73037 -- cases.csv</span></li>
      <li><b>v2 baseline 14/19, final 18/19</b>: high · <span class="src">results/run-v2-baseline.csv, results/run-final.csv</span></li>
      <li><b>Outcome rule</b>: high · <span class="src">results/outcome-rule.md</span></li>
      <li><b>One Extract step, 5 credits per claim; 14 checks free</b>: high · <span class="src">workflow/deceased-claim-final.json; Playground pricing on the challenge page</span></li>
      <li><b>Risk: 19 cases is small</b> · every percentage above is a count of a handful of cases; read the fractions, not the percentages.</li>
      <li><b>Risk: the derived outcome is applied to the Playground's output by the written rule</b>, not shown as one label by the Playground · the rule is in <code>results/outcome-rule.md</code> and is the same for every case.</li>
      <li><b>Risk: P15-type errors</b> (a brother's death certificate) are approved · see write-up for the fix we would test next.</li>
    </ul>
  </details>
  <div class="foot">
    Patram Innovision Hackathon · Track 1 · results for judges and organisers
    <span class="src">Source: results/results-table.html, built by tools/build-results.mjs</span>
  </div>
</section>
</div>
`;
writeFileSync(ROOT + 'results/results-table.html', head + body + mermaidScript + '</body>\n</html>\n');
console.log(JSON.stringify({ v2: { correct: A.correct, per: A.per }, final: { correct: B.correct, per: B.per }, cleanRejected: [A.cleanRejected, B.cleanRejected] }));
