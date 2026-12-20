// Paperwork on autopilot · film. Deterministic timeline: window.seek(t) draws the frame at t seconds;
// render.mjs screenshots each frame. Captions-first; there is no voiceover.
// Elements with data-in (and optional data-out) rise in and fade out by themselves.

const $ = (s) => document.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const lerp = (a, b, x) => a + (b - a) * x;
const vis = (t, a, b, din = .6, dout = .5) => Math.min(easeOut((t - a) / din), 1 - easeInOut((t - (b - dout)) / dout));
const TOTAL = 163;

// ---------- data ----------
const JSON_FIELDS = [
  ["death_certificate_present", "an actual death certificate page is shown; a tick saying 'enclosed' does not count"],
  ["wrong_document_present", "a different certificate (e.g. birth certificate) sits where the death certificate should be; ID cards, passbooks and claim forms never count"],
  ["death_certificate_readable", "false if the death certificate is too blurred to read name, date and registration number"],
  ["deceased_names_same_person", "deceased's names on claim form, death certificate and passbook are one person; initials (S. Kumar) and spellings (Laxmi/Lakshmi) allowed; a different first name or surname (Ramesh/Rajesh) is false"],
];
const CASES = [
  ["C01", "A", "Clean claim, Marathi labels"], ["C02", "A", "Clean, account statement"], ["C03", "A", "Initial: \"S. Kumar Patil\""],
  ["C04", "A", "Day-first dates"], ["C05", "A", "Rs 18.47 lakh, no succession cert."], ["C06", "A", "Tilted photo · Laxmi/Lakshmi"],
  ["C07", "A", "No nominee, heir papers attached"], ["P08", "Q", "No nominee on record"], ["P09", "Q", "Certificate ticked, not there"],
  ["P10", "Q", "Claim form unsigned"], ["P11", "R", "Son claims, mother is nominee"], ["P12", "R", "Account no. one digit off"],
  ["P13", "R", "Claim dated before the death"], ["P14", "R", "No registration number"], ["P15", "R", "Ramesh vs Rajesh"],
  ["P16", "H", "Birth certificate uploaded"], ["P17", "H", "Blurred certificate"], ["P18", "R", "Joint holder still alive"],
  ["P19", "H", "Rotated, blurred ID"],
];
const OLAB = { A: "Approve", Q: "Request", R: "Reject", H: "Human review" };
const CHECKS = ["Claim form is in the packet", "Death certificate is in the packet", "Passbook or statement is in the packet", "Claimant ID is in the packet",
  "Claim form is signed", "Death certificate is readable", "ID card is readable", "Account number matches passbook", "Claim dated after the death",
  "Death certificate has a registration number", "Deceased named the same on every document", "ID belongs to the claimant",
  "Claimant is the registered nominee (strict name match)"];
const MX = { A: [7, 0, 0, 0], Q: [0, 3, 0, 0], R: [1, 0, 5, 0], H: [0, 0, 0, 3] };

// Sheet zooms: [time, centre x, centre y, width shown] in sheet pixels; "full" fits the whole sheet.
const ZOOM = {
  "f-c01": { n: [1912, 1747], k: [[89, "full"], [99.5, 956, 873, 1800]] },
  "f-p09": { n: [1912, 1492], k: [[100, "full"], [101.8, "full"], [103.4, 480, 548, 900], [108.4, 480, 548, 860]] },
  "f-p11": { n: [1894, 1747], k: [[108.4, "full"], [109.6, "full"], [111.0, 470, 451, 820], [113.0, 470, 451, 820], [114.4, 540, 1309, 760], [117.4, 540, 1309, 740]] },
  "f-p16": { n: [1909, 1747], k: [[117.4, "full"], [118.8, "full"], [120.4, 1430, 330, 1000], [127, 1430, 330, 960]] },
  "z-a": { n: [1812, 1747], k: [[142, 560, 1187, 560], [156, 560, 1187, 540]] },
  "z-b": { n: [1812, 1747], k: [[142, 1400, 377, 600], [156, 1400, 377, 580]] },
};

// ---------- build DOM ----------
const json = $("#json");
json.innerHTML = JSON_FIELDS.map(([k, h], i) => `<div data-in="${57.0 + i * 1.6}"><span class="p">{</span> <span class="k">"key"</span><span class="p">:</span> <span class="s">"${k}"</span><span class="p">,</span> <span class="k">"kind"</span><span class="p">:</span> <span class="s">"bool"</span><span class="p">,</span><br>&nbsp;&nbsp;<span class="k">"hint"</span><span class="p">:</span> <span class="s">"${h.replace(/'/g, "&#39;")}"</span> <span class="p">}</span></div>`).join('<div style="height:14px;opacity:1"></div>');

const tiles = $("#tiles");
const DOCS = ["01_claim_form", "02_death_certificate", "03_passbook", "04_nominee_id"];
// start: scattered; end: the quadrant of the C01 sheet drawn at x 960, y 150, scale 0.4393
const SC = 0.4393, SX = 960, SY = 150;
const START = [[1010, 180, 430, -8], [1380, 140, 430, 6], [1050, 600, 420, -4], [1420, 640, 380, 7]];
const END = [[25, 25, 900], [935, 25, 900], [25, 985, 900], [960, 985, 860]];
const tileEls = DOCS.map((d, i) => { const e = document.createElement("div"); e.className = "doc"; e.innerHTML = `<img src="../cases/C01/${d}.png">`; tiles.appendChild(e); return e; });
const sheetImg = document.createElement("div"); sheetImg.className = "doc";
sheetImg.style.cssText = `left:${SX}px;top:${SY}px;width:${1912 * SC}px;opacity:0`;
sheetImg.innerHTML = `<img src="../cases/C01/packet_sheet.png">`; tiles.appendChild(sheetImg);

const grid = $("#grid");
CASES.forEach(([id, o, d], i) => {
  const e = document.createElement("div"); e.className = "tile ln"; e.dataset.in = (78.0 + i * 0.12).toFixed(2);
  e.style.left = 140 + (i % 5) * 332 + "px"; e.style.top = 250 + Math.floor(i / 5) * 160 + "px";
  e.innerHTML = `<div class="id">${id}</div><div class="o o-${o}">${OLAB[o]}</div><div class="d">${d}</div>`; grid.appendChild(e);
});

const checks = $("#checks");
CHECKS.forEach((c, i) => { const e = document.createElement("div"); e.className = "chk ln"; e.dataset.in = (90.4 + i * 0.42).toFixed(2); e.innerHTML = `<i>✓</i>${c}`; checks.appendChild(e); });
{ const e = document.createElement("div"); e.className = "chk route ln"; e.dataset.in = "96.2"; e.innerHTML = `<i>→</i>Route: RULES DECIDE · 14 pass, 0 flag, 0 fail`; checks.appendChild(e); }

const mx = $("#mx");
mx.innerHTML = `<tr><th class="r">Final run<br>expected ↓ got →</th>${"AQRH".split("").map((o) => `<th>${OLAB[o]}</th>`).join("")}</tr>` +
  "AQRH".split("").map((e, r) => `<tr><td class="r">${OLAB[e]}</td>${MX[e].map((v, c) => `<td class="${v ? (r === c ? "ok" : "no") : "z"}">${v || "·"}</td>`).join("")}</tr>`).join("");

// ---------- generic animation ----------
const layers = $$(".layer").map((el) => ({ el, a: +el.dataset.a, b: +el.dataset.b }));
for (const L of layers) {
  L.items = $$("[data-in]", L.el).filter((e) => !e.classList.contains("layer"));
  for (const e of L.items) e._base = e.style.transform || "";
}

function img(el) { return el.querySelector("img"); }
function zoomAt(id, t) {
  const z = ZOOM[id], fr = document.getElementById(id), im = img(fr);
  const W = fr.clientWidth, H = fr.clientHeight, [nw, nh] = z.n;
  const resolve = (k) => {
    if (k[1] === "full") { const s = Math.min(W / nw, H / nh); return [nw / 2, nh / 2, W / s]; }
    return [k[1], k[2], k[3]];
  };
  let i = 0; while (i < z.k.length - 1 && t >= z.k[i + 1][0]) i++;
  const a = z.k[i], b = z.k[Math.min(i + 1, z.k.length - 1)];
  const x = a === b ? 1 : easeInOut((t - a[0]) / (b[0] - a[0]));
  const A = resolve(a), B = resolve(b);
  const cx = lerp(A[0], B[0], x), cy = lerp(A[1], B[1], x), w = lerp(A[2], B[2], x);
  const s = W / w;
  im.style.width = nw + "px"; im.style.height = nh + "px";
  im.style.transform = `translate(${W / 2 - cx * s}px, ${H / 2 - cy * s}px) scale(${s})`;
}

function draw(t) {
  for (const L of layers) {
    const o = clamp(vis(t, L.a, L.b, .6, .6));
    L.el.style.opacity = o;
    L.el.style.display = o > 0 ? (L.el.classList.contains("center") ? "flex" : "block") : "none";
    if (o <= 0) continue;
    for (const e of L.items) {
      const a = +e.dataset.in, b = e.dataset.out ? +e.dataset.out : L.b;
      if (e.classList.contains("arr")) {
        const k = easeOut((t - a) / .5); e.style.opacity = clamp(k * 3) * clamp(vis(t, a, b, .1, .5));
        e.style.transform = `${e._base} scaleX(${k})`;
      } else if (e.classList.contains("fill")) {
        e.style.width = easeOut((t - a) / 1.4) * +e.dataset.w + "%";
      } else if (e.classList.contains("fan")) {
        const k = easeOut((t - a) / .9);
        e.style.opacity = clamp(k) * clamp(vis(t, a, b, .1, .5));
        e.style.transform = `translateY(${(1 - k) * 60}px) rotate(${+e.dataset.r * k}deg)`;
      } else if (e.parentElement && e.parentElement.id === "json") {
        e.style.opacity = clamp(easeOut((t - a) / .6));
      } else {
        const k = clamp(vis(t, a, b, .7, .5));
        e.style.opacity = k;
        e.style.transform = `${e._base} translateY(${(1 - easeOut((t - a) / .7)) * 20}px)`;
      }
    }
    if (L.el.id === "s-sheet") drawTiles(t);
  }
  for (const id in ZOOM) { const fr = document.getElementById(id); if (fr.closest(".layer").style.display !== "none") zoomAt(id, t); }
}

function drawTiles(t) {
  const m = easeInOut((t - 69.6) / 1.8);
  tileEls.forEach((e, i) => {
    const [sx, sy, sw, sr] = START[i], [ex, ey, ew] = END[i];
    const k = easeOut((t - 66.6 - i * 0.35) / .9);
    const x = lerp(sx, SX + ex * SC, m), y = lerp(sy, SY + ey * SC, m), w = lerp(sw, ew * SC, m);
    e.style.left = x + "px"; e.style.top = y + (1 - k) * 50 + "px"; e.style.width = w + "px";
    e.style.transform = `rotate(${lerp(sr, 0, m) * k}deg)`;
    e.style.opacity = clamp(k) * (1 - easeOut((t - 71.4) / .5));
  });
  sheetImg.style.opacity = easeOut((t - 71.2) / .6);
}

// ---------- captions list (for the .srt) ----------
const CAPS = [];
for (const L of layers) for (const e of L.items) {
  if (!(e.classList.contains("cap") || e.classList.contains("sub") || e.classList.contains("src") || (L.el.classList.contains("center") && e.classList.contains("ln")))) continue;
  const text = e.innerText.replace(/\s+\n/g, "\n").trim();
  if (text) CAPS.push([+e.dataset.in, e.dataset.out ? +e.dataset.out : L.b, text]);
}
CAPS.sort((a, b) => a[0] - b[0]);

window.TIMELINE = { total: TOTAL, scenes: Object.fromEntries(layers.map((L) => [L.el.id.slice(2), [L.a, L.b]])), caps: CAPS };
window.ready = Promise.all($$("img").map((i) => i.complete ? 1 : new Promise((r) => { i.onload = r; i.onerror = r; }))).then(() => document.fonts.ready);
window.seek = async (t) => { draw(t); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };
