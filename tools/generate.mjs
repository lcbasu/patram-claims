// Renders every case's documents to PNG (+ one packet.pdf per case) with
// Playwright on the installed Chrome. All content is synthetic.
//   node tools/generate.mjs            # all cases
//   node tools/generate.mjs C01 P17    # some cases
import { chromium } from '/Users/lokeshbasu/Developer/2500/node_modules/playwright/index.mjs';
import { mkdirSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { CASES, BANKS, REG, docFiles } from './cases.mjs';

const ROOT = new URL('..', import.meta.url).pathname;

const L = {
  mr: { holder: 'खातेदाराचे नाव', acct: 'खाते क्रमांक', nominee: 'नामनिर्देशित व्यक्ती', deathCert: 'मृत्यू प्रमाणपत्र', dod: 'मृत्यूचा दिनांक', regNo: 'नोंदणी क्रमांक', claimForm: 'दावा अर्ज', sign: 'सही', date: 'दिनांक', branch: 'शाखा', passbook: 'पासबुक', deceased: 'मृत व्यक्तीचे नाव', place: 'मृत्यूचे ठिकाण', registrar: 'निबंधक, जन्म व मृत्यू', birthCert: 'जन्म प्रमाणपत्र', relation: 'नाते', balance: 'शिल्लक', statement: 'खाते उतारा', heirCert: 'वारस दाखला', gov: 'महाराष्ट्र शासन', sex: 'लिंग', age: 'वय', regDate: 'नोंदणी दिनांक', addr: 'पत्ता' },
  hi: { holder: 'खाताधारक का नाम', acct: 'खाता संख्या', nominee: 'नामिती', deathCert: 'मृत्यु प्रमाण-पत्र', dod: 'मृत्यु की तिथि', regNo: 'पंजीकरण संख्या', claimForm: 'दावा प्रपत्र', sign: 'हस्ताक्षर', date: 'दिनांक', branch: 'शाखा', passbook: 'पासबुक', deceased: 'मृतक का नाम', place: 'मृत्यु का स्थान', registrar: 'रजिस्ट्रार, जन्म एवं मृत्यु', birthCert: 'जन्म प्रमाण-पत्र', relation: 'संबंध', balance: 'शेष राशि', statement: 'खाता विवरण', heirCert: 'उत्तराधिकार प्रमाण-पत्र', gov: 'मध्य प्रदेश शासन', sex: 'लिंग', age: 'आयु', regDate: 'पंजीकरण की तिथि', addr: 'पता' },
  kn: { holder: 'ಖಾತೆದಾರರ ಹೆಸರು', acct: 'ಖಾತೆ ಸಂಖ್ಯೆ', nominee: 'ನಾಮನಿರ್ದೇಶಿತರು', deathCert: 'ಮರಣ ಪ್ರಮಾಣ ಪತ್ರ', dod: 'ಮರಣದ ದಿನಾಂಕ', regNo: 'ನೋಂದಣಿ ಸಂಖ್ಯೆ', claimForm: 'ಕ್ಲೇಮ್ ಅರ್ಜಿ', sign: 'ಸಹಿ', date: 'ದಿನಾಂಕ', branch: 'ಶಾಖೆ', passbook: 'ಪಾಸ್‌ಬುಕ್', deceased: 'ಮೃತರ ಹೆಸರು', place: 'ಮರಣದ ಸ್ಥಳ', registrar: 'ಜನನ ಮತ್ತು ಮರಣ ನೋಂದಣಾಧಿಕಾರಿ', birthCert: 'ಜನನ ಪ್ರಮಾಣ ಪತ್ರ', relation: 'ಸಂಬಂಧ', balance: 'ಬಾಕಿ ಮೊತ್ತ', statement: 'ಖಾತೆ ವಿವರ ಪಟ್ಟಿ', heirCert: 'ವಾರಸು ಪ್ರಮಾಣ ಪತ್ರ', gov: 'ಕರ್ನಾಟಕ ಸರ್ಕಾರ', sex: 'ಲಿಂಗ', age: 'ವಯಸ್ಸು', regDate: 'ನೋಂದಣಿ ದಿನಾಂಕ', addr: 'ವಿಳಾಸ' },
};
const SIGN = { mr: ['R. K. Deshmukh', 'A. B. Kulkarni'], kn: ['H. Shivakumar', 'S. Nagaraj'], hi: ['M. L. Verma', 'R. S. Chouhan'] };
const regLang = (r) => (r.state === 'Karnataka' ? 'kn' : r.state === 'Madhya Pradesh' ? 'hi' : 'mr');

function rng(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const bi = (en, loc) => `${esc(en)} <span class="loc">/ ${esc(loc)}</span>`;
const addrOf = (c, who = 'h') => {
  const r = REG[c.reg];
  const n = 10 + (c.acct.charCodeAt(5) % 80);
  return `${n}, ${who === 'h' ? 'Shri Krupa' : 'Sai Sadan'}, ${r.place}, Dist. ${r.district}, ${r.state}`;
};

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:#fff;font-family:"Helvetica Neue",Arial,"Kohinoor Devanagari","Noto Sans Kannada",sans-serif;color:#1b1b1b}
#scene{display:inline-block;padding:28px;background:#e8e7e2}
#scene.photo{padding:70px;background:radial-gradient(ellipse at 30% 20%,#8a6a48 0%,#6b4e33 45%,#4a3523 100%)}
#scene.photo .doc{box-shadow:0 18px 40px rgba(0,0,0,.55);filter:sepia(.12) brightness(.96)}
.doc{position:relative;width:900px;background:#fffdf7;padding:44px 52px;box-shadow:0 1px 4px rgba(0,0,0,.25);overflow:hidden}
.loc{font-family:"Kohinoor Devanagari","Noto Sans Kannada","Kannada Sangam MN","Devanagari Sangam MN",sans-serif;color:#444;font-weight:400}
.synth{position:absolute;right:14px;top:10px;font:600 10px/1 Arial;color:#b0372b;border:1px solid #b0372b;padding:3px 6px;letter-spacing:.06em;opacity:.85;transform:rotate(1deg)}
.synth-foot{position:absolute;left:0;right:0;bottom:8px;text-align:center;font:9.5px Arial;color:#a33}
.hand{font-family:"Bradley Hand","Noteworthy",cursive;color:#1b3a8a;font-size:21px;font-weight:700}
.sig{font-family:"Savoye LET","Snell Roundhand",cursive;color:#14286e;font-size:40px;line-height:1}
.sig2{font-family:"Snell Roundhand","Savoye LET",cursive;color:#1a1a55;font-size:28px;font-weight:700}
.type{font-family:"American Typewriter","Courier New",monospace}
.mono{font-family:"Courier New",monospace}
h1,h2,h3{font-weight:700}
.bankhead{display:flex;align-items:center;gap:16px;border-bottom:3px solid var(--bc);padding-bottom:12px;margin-bottom:16px}
.logo{width:62px;height:62px;border-radius:50%;background:var(--bc);color:#fff;display:grid;place-items:center;font:700 26px Georgia}
.bankname{font:700 24px Georgia;color:var(--bc)}
.banklocal{font-size:17px;color:var(--bc)}
.small{font-size:12.5px;color:#444}
table.f{width:100%;border-collapse:collapse;margin:10px 0}
table.f td,table.f th{border:1px solid #777;padding:8px 10px;font-size:14.5px;vertical-align:top;text-align:left}
table.f th{background:#f0eee6;font-weight:600}
table.f td.k{width:38%;background:#faf8f1;font-size:13.5px}
.line{display:flex;align-items:flex-end;gap:10px;margin:13px 0;font-size:14.5px}
.line .lbl{white-space:nowrap}
.line .val{flex:1;border-bottom:1px dotted #333;min-height:30px;padding:0 6px}
.chk{display:inline-block;width:15px;height:15px;border:1.5px solid #333;margin-right:6px;vertical-align:-2px;position:relative}
.chk.on::after{content:"\\2713";position:absolute;left:0;top:-9px;font:700 22px "Bradley Hand";color:#1b3a8a}
.stamp{position:absolute;width:150px;height:150px;border:3px solid var(--sc,#4b2a8a);border-radius:50%;color:var(--sc,#4b2a8a);display:grid;place-items:center;text-align:center;font:700 11px/1.25 Arial;opacity:.72;transform:rotate(-14deg)}
.stamp::before{content:"";position:absolute;inset:8px;border:1.5px solid var(--sc,#4b2a8a);border-radius:50%}
.rstamp{position:absolute;border:2.5px solid #1d4f91;color:#1d4f91;padding:6px 12px;font:700 12px/1.3 Arial;opacity:.7;transform:rotate(-5deg);text-align:center}
.border6{border:6px double #5a4a2a;padding:26px 30px;position:relative}
.center{text-align:center}
.qr{display:grid;grid-template-columns:repeat(21,5px);gap:0;width:105px;height:105px;border:4px solid #fff;outline:1px solid #ccc}
.qr i{width:5px;height:5px;display:block}
.photo-box{width:110px;height:136px;border:1px solid #888;background:linear-gradient(#d9d9d9,#cfcfcf);position:relative;overflow:hidden}
.photo-box::before{content:"";position:absolute;left:33px;top:22px;width:44px;height:52px;border-radius:50%;background:#9c9c9c}
.photo-box::after{content:"";position:absolute;left:14px;top:80px;width:82px;height:80px;border-radius:40px 40px 0 0;background:#9c9c9c}
.card{width:860px;height:540px;border-radius:26px;padding:28px 34px;position:relative;overflow:hidden}
.card .wm{position:absolute;left:-40px;top:220px;width:1000px;text-align:center;transform:rotate(-24deg);font:800 74px Arial;color:rgba(176,55,43,.16);letter-spacing:.12em;pointer-events:none}
.txn td,.txn th{font-size:13px !important;padding:5px 8px !important}
.num{text-align:right;font-family:"Courier New",monospace}
.stampaper{background:linear-gradient(90deg,#cfe3c8,#e6f0dd,#cfe3c8);border:2px solid #557a43;padding:14px;text-align:center;color:#2f5124;margin-bottom:18px}
p.body{font-size:15px;line-height:1.75;margin:10px 0;text-align:justify}
`;

const synth = (label = 'SYNTHETIC SAMPLE') => `<div class="synth">${label}</div><div class="synth-foot">Synthetic test document for a hackathon evaluation. Not a real record. Fictional names, bank and numbers.</div>`;

function bankHead(b, sub) {
  const ini = b.name.split(' ').filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
  return `<div class="bankhead"><div class="logo">${ini}</div><div><div class="bankname">${esc(b.name)}</div><div class="banklocal">${esc(b.local)}</div>${sub ? `<div class="small">${sub}</div>` : ''}</div></div>`;
}
const ifsc = (c) => `${BANKS[c.bank].ifscPfx}0${c.acct.slice(-6)}`.slice(0, 11);

// ---------- claim form ----------
function claimForm(c, R) {
  const b = BANKS[c.bank], l = L[b.lang], k = c.claim;
  const annex = k.noNominee ? 'Annex I-B (claim without nomination, simplified procedure)' : 'Annex I-A (claim by nominee / survivor)';
  const encl = k.noNominee
    ? [['Death certificate', true], ['Passbook / statement', true], ['ID proof of claimant (OVD)', true], ['Legal heir certificate / Annex I-E', !!c.heir], ['Bond of indemnity (Annex I-C)', !!c.indemnity]]
    : [['Death certificate', true], ['Passbook / statement', true], ['ID proof of nominee (OVD)', true]];
  const sigHtml = k.signed ? `<span class="sig">${esc(k.claimant.split(' ')[0])} ${esc(k.claimant.split(' ').slice(-1)[0])}</span>` : '';
  const dod = c.death ? c.death.date : k.deathDate;
  if (c.layout.claim === 'typed') {
    return `<div class="doc type" style="--bc:${b.color}">${synth()}
${bankHead(b, `${esc(c.branch)} Branch &nbsp;|&nbsp; IFSC ${ifsc(c)}`)}
<div style="display:flex;justify-content:space-between;font-size:14px"><div>To,<br>The Branch Manager,<br>${esc(b.name)},<br>${esc(c.branch)} Branch.</div><div>${bi('Date', l.date)}: <b>${esc(k.date)}</b></div></div>
<h2 style="margin:18px 0 6px;font-size:19px;text-align:center">CLAIM FOR SETTLEMENT OF DECEASED DEPOSITOR'S ACCOUNT<br><span class="loc" style="font-size:16px">${l.claimForm}</span></h2>
<div class="center small">${annex}</div>
<table class="f"><tr><td class="k">${bi('Name of deceased depositor', l.deceased)}</td><td>${esc(k.deceased)}</td></tr>
<tr><td class="k">${bi('Account number', l.acct)}</td><td class="mono" style="font-size:17px;letter-spacing:.05em">${esc(k.acct)}</td></tr>
<tr><td class="k">${bi('Date of death', l.dod)}</td><td>${esc(dod)}</td></tr>
<tr><td class="k">${bi('Name of claimant', l.nominee)}</td><td>${esc(k.claimant)}</td></tr>
<tr><td class="k">${bi('Relationship with deceased', l.relation)}</td><td>${esc(k.rel)}</td></tr>
<tr><td class="k">${bi('Address of claimant', l.addr)}</td><td>${esc(addrOf(c, 'c'))}</td></tr>
${k.amount ? `<tr><td class="k">Amount claimed (Rs)</td><td class="mono">${esc(k.amount)}</td></tr>` : ''}
<tr><td class="k">Mode of payment</td><td>Credit to claimant's own account with this bank</td></tr></table>
<p class="body" style="font-size:14px">I/We hereby claim the balance in the above account of the deceased depositor ${k.noNominee ? 'as legal heir(s), no nomination having been registered' : 'as the nominee registered in the account'}. I/We declare that the particulars given above are true and that no other claim, Will or court order is known to me/us.</p>
<div style="font-size:14px;margin-top:6px"><b>Enclosures:</b><br>${encl.map(([t, on]) => `<span class="chk ${on ? 'on' : ''}"></span>${t}`).join('<br>')}</div>
<div style="display:flex;justify-content:space-between;margin-top:30px;font-size:14px"><div>Place: ${esc(c.branch.split(',').pop().trim())}</div>
<div style="text-align:center;width:300px"><div style="height:52px;border-bottom:1px solid #333">${sigHtml}</div>${bi('Signature of claimant', l.sign)}</div></div>
<div style="height:30px"></div></div>`;
  }
  // printed bank form, filled by hand
  return `<div class="doc" style="--bc:${b.color}">${synth()}
${bankHead(b, `${esc(c.branch)} Branch`)}
<div style="display:flex;justify-content:space-between;align-items:baseline"><h2 style="font-size:20px">FORM FOR CLAIM ON DECEASED DEPOSITOR'S ACCOUNT</h2><span class="small">Form DC-${k.noNominee ? '2' : '1'} &middot; ${annex.split(' (')[0]}</span></div>
<div class="loc" style="font-size:17px;margin-bottom:6px">${l.claimForm}</div>
<div class="small" style="margin-bottom:6px">${annex}. Fill in BLOCK letters or legibly. Strike out what does not apply.</div>
<div class="line"><span class="lbl">1. ${bi('Name of the deceased depositor', l.deceased)}</span><span class="val hand">${esc(k.deceased)}</span></div>
<div class="line"><span class="lbl">2. ${bi('Account No.', l.acct)}</span><span class="val hand" style="letter-spacing:.12em">${esc(k.acct)}</span><span class="lbl">Type</span><span class="val hand" style="flex:.6">${esc(c.acctType.split(' (')[0])}</span></div>
<div class="line"><span class="lbl">3. ${bi('Date of death', l.dod)}</span><span class="val hand">${esc(dod)}</span></div>
<div class="line"><span class="lbl">4. ${bi('Name of claimant', l.nominee)}</span><span class="val hand">${esc(k.claimant)}</span></div>
<div class="line"><span class="lbl">5. ${bi('Relationship', l.relation)}</span><span class="val hand">${esc(k.rel)}</span></div>
<div class="line"><span class="lbl">6. ${bi('Address', l.addr)}</span><span class="val hand" style="font-size:18px">${esc(addrOf(c, 'c'))}</span></div>
${k.amount ? `<div class="line"><span class="lbl">7. Amount claimed (Rs)</span><span class="val hand">${esc(k.amount)}</span></div>` : ''}
<div style="margin:14px 0 6px;font-size:14px"><b>Documents enclosed (tick):</b></div>
<div style="font-size:14px;columns:2">${encl.map(([t, on]) => `<div style="margin:5px 0"><span class="chk ${on ? 'on' : ''}"></span>${t}</div>`).join('')}</div>
<div style="border:1px solid #999;padding:10px 12px;margin-top:14px;font-size:13px;line-height:1.55">DECLARATION: I/We declare that the above information is correct, that the deceased has not left any Will to my/our knowledge, and that there is no dispute or court order regarding this account. I/We request the bank to settle the account in my/our favour.</div>
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:26px;font-size:14px">
<div>Place: <span class="hand">${esc(c.branch.split(',').pop().trim())}</span><br><br>${bi('Date', l.date)}: <span class="hand">${esc(k.date)}</span></div>
<div style="text-align:center;width:310px"><div style="height:56px;border-bottom:1px solid #333">${sigHtml}</div>${bi('Signature / thumb impression of claimant', l.sign)}</div></div>
<div style="margin-top:22px;border-top:1px dashed #888;padding-top:8px;font-size:12px;color:#555">FOR BRANCH USE: Received by ________ &nbsp; Verified by ________ &nbsp; Claim Reg. No. ________</div>
<div style="height:24px"></div></div>`;
}

// ---------- death certificate ----------
function qr(R) {
  let s = '';
  const inF = (x, y, ox, oy) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
  for (let i = 0; i < 441; i++) {
    const x = i % 21, y = Math.floor(i / 21);
    let on;
    const f = [[0, 0], [14, 0], [0, 14]].find(([ox, oy]) => inF(x, y, ox, oy));
    if (f) { const dx = x - f[0], dy = y - f[1]; on = dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4); }
    else on = R() > 0.5;
    s += `<i style="background:${on ? '#111' : '#fff'}"></i>`;
  }
  return `<div class="qr">${s}</div>`;
}

function deathCert(c, R) {
  const r = REG[c.reg], lg = regLang(r), l = L[lg], d = c.death;
  const regNo = d.regNo
    ? `<span class="mono" style="font-size:16px">${esc(d.regNo)}</span>`
    : '<span style="color:#999">&nbsp;</span>';
  const rows = [
    [bi('Name of deceased', l.deceased), `<b>${esc(d.name)}</b>`],
    [bi('Sex', l.sex), d.sex], [bi('Age', l.age), `${d.age} years`],
    [bi('Date of death', l.dod), `<b>${esc(d.date)}</b>`],
    [bi('Place of death', l.place), `Residence, ${esc(r.place)}`],
    ['Name of father / husband', esc(d.rel)],
    [bi('Permanent address', l.addr), esc(addrOf(c, 'h'))],
    [bi('Registration No.', l.regNo), regNo],
    [bi('Date of registration', l.regDate), esc(d.regDate)],
  ];
  const sealTxt = `REGISTRAR<br>BIRTHS &amp; DEATHS<br>${esc(r.body.split(',')[0]).toUpperCase()}<br>&#9733; ${esc(r.district).toUpperCase()} &#9733;`;
  if (c.layout.death === 'crs') {
    return `<div class="doc">${synth()}
<div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #333;padding-bottom:10px">
<div><div style="font:700 18px Arial">${esc(L[lg].gov)} &middot; Government of ${esc(r.state)}</div><div style="font-size:15px">${esc(r.body)}</div><div class="small">Civil Registration System &middot; Department of Economics &amp; Statistics</div></div>${qr(R)}</div>
<h1 class="center" style="font-size:26px;margin:16px 0 2px;letter-spacing:.04em">DEATH CERTIFICATE</h1>
<div class="center loc" style="font-size:20px">${l.deathCert}</div>
<div class="center small" style="margin:6px 0 12px">(Issued under Section 12 / 17 of the Registration of Births &amp; Deaths Act, 1969 and the ${esc(r.state)} Registration of Births &amp; Deaths Rules) &middot; Form No. 6</div>
<p class="body" style="font-size:14px">This is to certify that the following information has been taken from the original record of death which is the register for ${esc(r.body)}, District ${esc(r.district)}, State ${esc(r.state)}.</p>
<table class="f">${rows.map(([a, v]) => `<tr><td class="k">${a}</td><td>${v}</td></tr>`).join('')}</table>
<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:26px;font-size:14px;position:relative;height:150px">
<div>Date of issue: ${esc(d.issue)}<br>Certificate ID: CRS/${esc(d.issue.slice(-4))}/${Math.floor(R() * 9e6 + 1e6)}</div>
<div class="stamp" style="left:300px;top:-10px;--sc:#3b2d8f">${sealTxt}</div>
<div style="text-align:center"><div class="sig2" style="transform:rotate(-4deg)">${SIGN[lg][Math.floor(R() * 2)]}</div><div>Signature of issuing authority</div><div class="small">${esc(l.registrar)}<br>Registrar of Births &amp; Deaths</div></div></div>
<div class="small" style="margin-top:12px;border-top:1px solid #ccc;padding-top:6px">"Ensure registration of every birth and death". Computer-generated certificate; verify at the issuing office.</div>
<div style="height:20px"></div></div>`;
  }
  return `<div class="doc" style="background:#fbf7ea">${synth()}<div class="border6">
<div class="center" style="font:700 17px Georgia">Government of ${esc(r.state)} <span class="loc">/ ${esc(l.gov)}</span></div>
<div class="center" style="font-size:15px;margin-top:4px">Office of the Registrar of Births &amp; Deaths<br><b>${esc(r.body)}</b>, District ${esc(r.district)}</div>
<div class="center small" style="margin-top:6px">FORM No. 6 &nbsp;[See Rule 8]</div>
<h1 class="center" style="font:700 30px Georgia;margin:10px 0 0;letter-spacing:.08em">DEATH CERTIFICATE</h1>
<div class="center loc" style="font-size:21px;margin-bottom:6px">${l.deathCert}</div>
<div class="center small" style="margin-bottom:12px">(Issued under Section 12 / 17 of the Registration of Births &amp; Deaths Act, 1969)</div>
<table class="f" style="font-family:Georgia">${rows.map(([a, v]) => `<tr><td class="k">${a}</td><td>${v}</td></tr>`).join('')}</table>
<div style="position:relative;height:160px;margin-top:16px;font-size:14px">
<div style="position:absolute;left:0;bottom:10px">Date of issue: ${esc(d.issue)}<br>Place: ${esc(r.district)}</div>
<div class="stamp" style="left:290px;top:0;--sc:#6a1f6a">${sealTxt}</div>
<div style="position:absolute;right:0;bottom:0;text-align:center"><div class="sig2">${SIGN[lg][Math.floor(R() * 2)]}</div>Signature of issuing authority<br><span class="small">Registrar (Births &amp; Deaths)</span></div></div>
</div><div style="height:22px"></div></div>`;
}

function birthCert(c, R) {
  const r = REG[c.reg], lg = regLang(r), l = L[lg], w = c.wrongDoc;
  const rows = [['Name of child', `<b>${esc(w.child)}</b>`], ['Sex', 'Male'], ['Date of birth', esc(w.dob)], ['Place of birth', `Govt. Maternity Hospital, ${esc(r.place)}`],
    ["Name of father", esc(w.father)], ["Name of mother", esc(w.mother)], ['Permanent address', esc(addrOf(c, 'h'))], [bi('Registration No.', l.regNo), `<span class="mono">${esc(w.regNo)}</span>`], ['Date of registration', '18/02/2015']];
  return `<div class="doc">${synth()}
<div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #333;padding-bottom:10px">
<div><div style="font:700 18px Arial">${esc(l.gov)} &middot; Government of ${esc(r.state)}</div><div style="font-size:15px">${esc(r.body)}</div><div class="small">Civil Registration System</div></div>${qr(R)}</div>
<h1 class="center" style="font-size:26px;margin:16px 0 2px;letter-spacing:.04em">BIRTH CERTIFICATE</h1>
<div class="center loc" style="font-size:20px">${l.birthCert}</div>
<div class="center small" style="margin:6px 0 12px">(Issued under Section 12 / 17 of the Registration of Births &amp; Deaths Act, 1969) &middot; Form No. 5</div>
<table class="f">${rows.map(([a, v]) => `<tr><td class="k">${a}</td><td>${v}</td></tr>`).join('')}</table>
<div style="position:relative;height:150px;margin-top:20px;font-size:14px"><div style="position:absolute;left:0;bottom:10px">Date of issue: 20/02/2015</div>
<div class="stamp" style="left:300px;top:0;--sc:#3b2d8f">REGISTRAR<br>BIRTHS &amp; DEATHS<br>${esc(r.body).toUpperCase()}</div>
<div style="position:absolute;right:0;bottom:0;text-align:center"><div class="sig2">M. L. Verma</div>Signature of issuing authority</div></div><div style="height:20px"></div></div>`;
}

// ---------- passbook / statement ----------
function txns(c, R) {
  const bal = Number(c.balance.replace(/,/g, ''));
  const [, mm, yy] = (c.death?.date || c.claim.deathDate).replace(/-/g, '/').split('/');
  const lines = ['INT CREDIT Q2', 'ATM WDL', 'PENSION CR', 'CHQ 000412', 'NEFT CR', 'SMS CHG'];
  const rows = []; let b = bal;
  for (let i = 5; i >= 0; i--) {
    const amt = i === 5 ? 15 : Math.round(R() * 18000 + 300);
    const cr = i % 2 === 0;
    const f = (n) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    rows[i] = [`${String(2 + i * 4).padStart(2, '0')}/${String(Math.max(1, +mm - 1)).padStart(2, '0')}/${yy}`, lines[i], cr ? '' : f(amt), cr ? f(amt) : '', f(b)];
    b = cr ? b - amt : b + amt;
  }
  return rows;
}
function nomLine(c) {
  return c.nominee ? `Registered &mdash; <b>${esc(c.nominee)}</b> (${esc(c.nomRel)})` : '<b>NOT REGISTERED</b>';
}
function passbook(c, R) {
  const b = BANKS[c.bank], l = L[b.lang];
  const t = txns(c, R);
  const tx = `<table class="f txn"><tr><th>Date</th><th>Particulars</th><th>Withdrawal</th><th>Deposit</th><th>${bi('Balance', l.balance)}</th></tr>${t.map((r) => `<tr><td class="mono">${r[0]}</td><td class="mono">${r[1]}</td><td class="num">${r[2]}</td><td class="num">${r[3]}</td><td class="num">${r[4]}</td></tr>`).join('')}</table>`;
  if (c.layout.pb === 'statement') {
    return `<div class="doc" style="--bc:${b.color}">${synth()}
${bankHead(b, `${esc(c.branch)} Branch &nbsp;|&nbsp; IFSC ${ifsc(c)}`)}
<h2 style="font-size:19px">STATEMENT OF ACCOUNT <span class="loc">/ ${l.statement}</span></h2>
<table class="f" style="margin-top:12px"><tr><td class="k">${bi('Account holder', l.holder)}</td><td><b>${esc(c.holderPb)}</b></td><td class="k" style="width:20%">Customer ID</td><td class="mono">${Math.floor(R() * 9e7 + 1e7)}</td></tr>
<tr><td class="k">${bi('Account No.', l.acct)}</td><td class="mono" style="font-size:16px">${esc(c.acct)}</td><td class="k">Type</td><td>${esc(c.acctType)}</td></tr>
<tr><td class="k">${bi('Address', l.addr)}</td><td colspan="3">${esc(addrOf(c, 'h'))}</td></tr>
${c.joint ? `<tr><td class="k">Joint holder</td><td colspan="3">${esc(c.joint)} &middot; Mode: Either or Survivor</td></tr>` : ''}
<tr><td class="k">${bi('Nomination', l.nominee)}</td><td colspan="3">${nomLine(c)}</td></tr>
<tr><td class="k">Period</td><td colspan="3">Last 6 transactions as on statement date</td></tr></table>
${tx}
<div class="small">Closing balance Rs ${esc(c.balance)}. This is a system-generated statement and needs no signature.</div>
<div style="height:30px"></div></div>`;
  }
  return `<div class="doc" style="--bc:${b.color};background:#f7f3e6">${synth()}
${bankHead(b, `${esc(c.branch)} Branch &nbsp;|&nbsp; IFSC ${ifsc(c)}`)}
<div style="display:flex;justify-content:space-between"><h2 style="font-size:20px">${c.acctType.toUpperCase().includes('JOINT') ? 'SAVINGS BANK PASSBOOK (JOINT)' : 'SAVINGS BANK PASSBOOK'} <span class="loc">/ ${l.passbook}</span></h2><span class="small">Book No. ${Math.floor(R() * 900 + 100)}</span></div>
<div style="display:flex;gap:22px;margin-top:12px"><div class="photo-box"></div>
<table class="f" style="margin:0;flex:1"><tr><td class="k">${bi('Name', l.holder)}</td><td><b>${esc(c.holderPb)}</b></td></tr>
<tr><td class="k">${bi('Account No.', l.acct)}</td><td class="mono" style="font-size:17px;letter-spacing:.06em">${esc(c.acct)}</td></tr>
<tr><td class="k">Account type</td><td>${esc(c.acctType)}</td></tr>
<tr><td class="k">${bi('Address', l.addr)}</td><td>${esc(addrOf(c, 'h'))}</td></tr>
${c.joint ? `<tr><td class="k">Mode of operation</td><td>Either or Survivor</td></tr>` : ''}
<tr><td class="k">${bi('Nomination', l.nominee)}</td><td>${nomLine(c)}</td></tr></table></div>
<div style="position:relative;height:110px;font-size:13px"><div style="position:absolute;right:20px;top:24px;text-align:center"><div class="sig2" style="font-size:24px">B. Manager</div>Branch Manager</div>
<div class="rstamp" style="left:300px;top:22px">${esc(b.name.toUpperCase())}<br>${esc(c.branch.toUpperCase())}</div></div>
${tx}
<div style="height:30px"></div></div>`;
}

// ---------- ID cards ----------
function idCard(c, R) {
  const i = c.id_;
  const sig = `<span class="sig" style="font-size:34px">${esc(i.name.split(' ')[0][0] + i.name.split(' ')[0].slice(1).toLowerCase())}</span>`;
  if (i.kind === 'pan') {
    return `<div class="card" style="background:linear-gradient(135deg,#dfe9f5,#c7d8ec 60%,#e4ecf6)">
<div class="wm">SPECIMEN &middot; SYNTHETIC</div>
<div style="display:flex;justify-content:space-between;font:700 15px Arial;color:#1b3d6e"><span>PERMANENT ACCOUNT NUMBER CARD &middot; PAN-STYLE SPECIMEN</span><span style="color:#b0372b">SYNTHETIC &mdash; NOT VALID</span></div>
<div style="display:flex;gap:30px;margin-top:30px"><div class="photo-box" style="width:150px;height:180px"></div>
<div style="font-size:15px;line-height:1.35;color:#1b1b1b"><div class="small">Name</div><div style="font:700 22px Arial;margin-bottom:12px">${esc(i.name)}</div>
<div class="small">Father's Name</div><div style="font:700 18px Arial;margin-bottom:12px">${esc(i.father)}</div>
<div class="small">Date of Birth</div><div style="font:700 18px Arial">${esc(i.dob)}</div></div></div>
<div style="margin-top:22px;display:flex;justify-content:space-between;align-items:flex-end"><div><div class="small">Permanent Account Number (synthetic)</div><div class="mono" style="font:700 30px 'Courier New';letter-spacing:.14em">${esc(i.no)}</div></div><div style="text-align:center">${sig}<div class="small">Signature</div></div></div>
<div style="position:absolute;bottom:12px;left:34px;font:9.5px Arial;color:#a33">Synthetic test document. Not issued by any authority. Fictional person and number.</div></div>`;
  }
  return `<div class="card" style="background:linear-gradient(160deg,#f4efe2,#e9e1cc);border:2px solid #b9a77c">
<div class="wm">SPECIMEN &middot; SYNTHETIC</div>
<div style="text-align:center;font:700 16px Arial;color:#3a2f15">ELECTOR IDENTITY CARD &middot; VOTER-ID-STYLE SPECIMEN</div>
<div style="text-align:center;font-size:12px;color:#b0372b;font-weight:700">SYNTHETIC &mdash; NOT VALID &mdash; FOR TESTING ONLY</div>
<div class="mono" style="font:700 24px 'Courier New';letter-spacing:.14em;margin-top:16px">${esc(i.no)}</div>
<div style="display:flex;gap:30px;margin-top:16px"><div class="photo-box" style="width:140px;height:170px"></div>
<div style="font-size:16px;line-height:1.9"><div>Elector's Name : <b>${esc(i.name)}</b></div><div>${esc(i.father.split(':')[0])}'s Name : <b>${esc(i.father.split(':')[1]?.trim() ?? '')}</b></div><div>Date of Birth : <b>${esc(i.dob)}</b></div><div>Sex : <b>Female</b></div></div></div>
<div style="position:absolute;right:40px;bottom:46px;text-align:center">${sig}<div class="small">Electoral Registration Officer (specimen)</div></div>
<div style="position:absolute;bottom:12px;left:34px;font:9.5px Arial;color:#a33">Synthetic test document. Not issued by any authority. Fictional person and number.</div></div>`;
}

// ---------- legal heir + indemnity ----------
function heirCert(c, R) {
  const r = REG[c.reg], l = L.mr, h = c.heir;
  return `<div class="doc" style="background:#fbf8ef">${synth()}<div class="border6" style="border-color:#2b4a6a">
<div class="center" style="font:700 17px Georgia">Government of Maharashtra <span class="loc">/ ${l.gov}</span></div>
<div class="center" style="font-size:15px">Office of the Tahsildar, Pune City Taluka, District ${esc(r.district)}</div>
<h1 class="center" style="font:700 26px Georgia;margin:12px 0 2px">LEGAL HEIR CERTIFICATE</h1><div class="center loc" style="font-size:20px">${l.heirCert}</div>
<div class="center small" style="margin:6px 0 14px">Certificate No. <span class="mono">${esc(h.no)}</span> &middot; Date ${esc(h.date)}</div>
<p class="body">On the application of Shri <b>${esc(h.heirs[0][0])}</b> and after local enquiry and verification of the records, it is certified that <b>Late ${esc(c.death.name)}</b>, resident of ${esc(addrOf(c, 'h'))}, died on <b>${esc(c.death.date)}</b> (death registration No. ${esc(c.death.regNo)}), leaving behind the following legal heir(s):</p>
<table class="f"><tr><th>#</th><th>Name</th><th>${bi('Relationship', l.relation)}</th><th>Age</th></tr>${h.heirs.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(x[0])}</b></td><td>${esc(x[1])}</td><td>${x[2]}</td></tr>`).join('')}</table>
<p class="body small">${esc(h.note)} This certificate is issued for the purpose of claiming the deposits of the deceased and is not a succession certificate.</p>
<div style="position:relative;height:160px;margin-top:10px;font-size:14px"><div class="stamp" style="left:260px;top:0;--sc:#1d4f91">TAHSILDAR<br>PUNE CITY<br>&#9733; ${esc(r.district).toUpperCase()} &#9733;</div>
<div style="position:absolute;right:0;bottom:0;text-align:center"><div class="sig2">V. S. Gaikwad</div>Tahsildar, Pune City</div></div>
</div><div style="height:22px"></div></div>`;
}

function indemnity(c, R) {
  const b = BANKS[c.bank], k = c.claim;
  return `<div class="doc">${synth()}
<div class="stampaper"><div style="font:700 15px Arial;letter-spacing:.1em">NON-JUDICIAL STAMP PAPER &middot; SYNTHETIC SPECIMEN</div><div style="font:700 26px Georgia">Rs 500</div><div class="small" style="color:#2f5124">Sr. No. SYN-${Math.floor(R() * 9e5 + 1e5)} &middot; Not a real stamp paper</div></div>
<h2 class="center" style="font-size:20px">BOND OF INDEMNITY <span class="small">(Annex I-C, without surety)</span></h2>
<p class="body type" style="font-size:14px">To, ${esc(b.name)}, ${esc(c.branch)} Branch.<br><br>WHEREAS Late <b>${esc(c.death.name)}</b> held Savings Account No. <b>${esc(c.acct)}</b> with your branch and died on <b>${esc(c.death.date)}</b> without registering a nomination; AND WHEREAS I, <b>${esc(k.claimant)}</b>, being the sole legal heir, have requested the bank to pay the balance of Rs <b>${esc(c.balance)}</b> to me; NOW I hereby agree to indemnify the bank against all claims, losses and costs that may arise from making such payment to me, and to refund the amount if any other person establishes a better claim.</p>
<p class="body type" style="font-size:14px">Signed at ${esc(c.branch.split(',').pop().trim())} on ${esc(k.date)}.</p>
<div style="display:flex;justify-content:space-between;margin-top:30px;font-size:13.5px">
<div style="text-align:center;width:250px"><div style="height:50px;border-bottom:1px solid #333"><span class="sig">${esc(k.claimant.split(' ')[0])} ${esc(k.claimant.split(' ').slice(-1)[0])}</span></div>Signature of indemnifier</div>
<div style="width:300px;line-height:2">Witness 1: <span class="hand" style="font-size:18px">Nitin R. Salunke</span><br>Witness 2: <span class="hand" style="font-size:18px">Pallavi D. More</span></div></div>
<div style="height:40px"></div></div>`;
}

// ---------- scene + degradations ----------
function scene(inner, mode, R) {
  const tilt = ((R() - 0.5) * 1.2).toFixed(2);
  switch (mode) {
    case 'photo-skew':
      return `<div id="scene" class="photo"><div style="transform:perspective(1800px) rotateX(4deg) rotate(-7deg)">${inner}</div></div>`;
    case 'blur-lowres':
      return `<div id="scene" style="padding:10px;zoom:.4"><div style="filter:blur(3.4px) contrast(.75) brightness(1.06)">${inner}</div></div>`;
    case 'photo-rotated-blur':
      return `<div id="scene" class="photo" style="padding:150px 40px"><div style="transform:rotate(100deg) scale(.95);filter:blur(4.5px) brightness(1.05);position:relative">${inner}<div style="position:absolute;inset:0;background:radial-gradient(circle at 60% 40%,rgba(255,255,255,.9),rgba(255,255,255,0) 45%)"></div></div></div>`;
    default:
      return `<div id="scene"><div style="transform:rotate(${tilt}deg)">${inner}</div></div>`;
  }
}

const RENDER = { '01_claim_form': claimForm, '02_death_certificate': (c, R) => (c.wrongDoc ? birthCert(c, R) : deathCert(c, R)), '03_passbook': passbook, '04_nominee_id': idCard, '05_legal_heir_certificate': heirCert, '06_indemnity_bond': indemnity };

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 });
const want = process.argv.slice(2);
const report = [];
for (const c of CASES.filter((x) => !want.length || want.includes(x.id))) {
  const dir = `${ROOT}cases/${c.id}`;
  mkdirSync(dir, { recursive: true });
  const pngs = [];
  for (const f of docFiles(c)) {
    const R = rng(c.id + f);
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${scene(RENDER[f](c, R), c.degrade?.[f], R)}</body></html>`;
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const out = `${dir}/${f}.png`;
    await page.locator('#scene').screenshot({ path: out });
    pngs.push(out);
  }
  // packet.pdf: one page per document, JPEG-recompressed in the browser to stay small.
  const imgs = pngs.map((p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`);
  await page.setContent(`<!doctype html><html><head><style>@page{size:A4;margin:8mm}body{margin:0}div{page-break-after:always;height:280mm;display:flex;align-items:center;justify-content:center}img{max-width:100%;max-height:100%}</style></head><body>${imgs.map(() => '<div><img></div>').join('')}</body></html>`);
  await page.evaluate(async (srcs) => {
    const els = [...document.images];
    await Promise.all(srcs.map(async (s, i) => {
      const im = new Image(); im.src = s; await im.decode();
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
      cv.getContext('2d').drawImage(im, 0, 0);
      els[i].src = cv.toDataURL('image/jpeg', 0.82); await els[i].decode();
    }));
  }, imgs);
  await page.pdf({ path: `${dir}/packet.pdf`, format: 'A4', printBackground: true });
  for (const p of [...pngs, `${dir}/packet.pdf`]) report.push([p.replace(ROOT, ''), statSync(p).size]);
}
await browser.close();
const big = report.filter(([, s]) => s >= 2 * 1024 * 1024);
console.log(`${report.length} files; largest ${Math.max(...report.map((r) => r[1])) / 1024 | 0} KB; over 2 MB: ${big.length ? big.map((b) => b[0]).join(', ') : 'none'}`);
writeFileSync(`${ROOT}cases/_sizes.txt`, report.map(([p, s]) => `${(s / 1024).toFixed(0).padStart(6)} KB  ${p}`).join('\n') + '\n');
