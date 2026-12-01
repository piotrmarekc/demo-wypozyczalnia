// Duże zrzuty do decku: te same źródła co render.js (pliki z tagów git), ale przycięte do sedna
// (8-12 linii) i z większą czcionką, żeby na slajdzie tekst miał efektywnie >= 14 pt.
// Linie dłuższe niż mieści okno są skracane znakiem „…”; numery linii są prawdziwe.
// Uruchomienie: NODE_PATH=e2e/node_modules node demo/render/render-duzy.js [prefiks]
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const REPO = 'C:/Claude/demo-wypozyczalnia';
const RENDER = path.join(REPO, 'demo/render');
const OUT = path.join(REPO, 'demo/screenshots');
const CH = 'context/changes/wypozyczenie-z-odmowa-konfliktu';
const WIDTH = 1600; // szerokość płótna CSS px (deviceScaleFactor 1)

const cache = {};
function src(tag, file) {
  const k = tag + ':' + file;
  if (!cache[k]) cache[k] = execFileSync('git', ['-C', REPO, 'show', k], { encoding: 'utf8' }).replace(/\r/g, '').split('\n');
  return cache[k];
}
function lineOf(tag, file, re, from = 1) {
  const L = src(tag, file);
  for (let i = from - 1; i < L.length; i++) if (re.test(L[i])) return i + 1;
  throw new Error('brak ' + re + ' w ' + file);
}
// pełna linia
function ln(tag, file, n, m) { return { n, t: src(tag, file)[n - 1], m: !!m }; }
// fragment linii od znacznika `a` (włącznie) do znacznika `b` (wyłącznie) albo do końca; „…” tam, gdzie ucięto
function cut(tag, file, n, a, b, m) {
  const t = src(tag, file)[n - 1];
  const i = a == null ? 0 : t.indexOf(a);
  if (i < 0) throw new Error(`brak „${a}” w ${file}:${n}`);
  let j = b == null ? t.length : t.indexOf(b, i);
  if (j < 0) throw new Error(`brak „${b}” w ${file}:${n}`);
  let s = t.slice(i, j).trimEnd();
  const lead = i > 0 ? (t.match(/^\s*(- |> )?/)[0] || '') + '… ' : '';
  return { n, t: lead + s + (j < t.length ? ' …' : ''), m: !!m };
}
// kilka fragmentów jednej linii złączonych „…”
function parts(tag, file, n, spans, m) {
  const xs = spans.map(([a, b]) => cut(tag, file, n, a, b).t.replace(/^(\s*(- |> )?)… /, '').replace(/ …$/, ''));
  const t = src(tag, file)[n - 1];
  const head = t.indexOf(spans[0][0] ?? '') > 0 ? '… ' : '';
  const last = spans[spans.length - 1][1];
  return { n, t: head + xs.join(' … ') + (last == null ? '' : ' …'), m: !!m };
}
// wiersz tabeli markdown z wybranymi kolumnami, dopełnienie spacjami zwinięte
function row(tag, file, n, cols, m) {
  const cells = src(tag, file)[n - 1].split('|').slice(1, -1).map(c => c.trim());
  return { n, t: '| ' + cols.map(i => cells[i]).join(' | ') + ' |', m: !!m };
}
const GAP = { gap: true };

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function hlMd(t) {
  let s = esc(t);
  if (/^#{1,6} /.test(t)) return `<span class="h">${s}</span>`;
  s = s.replace(/`([^`]+)`/g, '<span class="code">`$1`</span>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>**$1**</b>');
  s = s.replace(/„([^”]+)”/g, '<span class="str">„$1”</span>');
  if (/^\s*&gt; /.test(s)) s = `<span class="quote">${s}</span>`;
  s = s.replace(/^(\s*)([a-z_]+):(?=\s|$)/, '$1<span class="key">$2</span>:');
  s = s.replace(/\|/g, '<span class="dim">|</span>');
  s = s.replace(/^(\s*- )/, '<span class="dim">$1</span>');
  return s;
}
function hlSql(t) {
  if (/^\s*--/.test(t)) return `<span class="cmt">${esc(t)}</span>`;
  const KW = new Set('CREATE EXTENSION IF NOT EXISTS TABLE PRIMARY KEY NULL UNIQUE REFERENCES CONSTRAINT CHECK EXCLUDE USING WITH WHERE IS'.split(' '));
  const TY = new Set('bigserial bigint text date timestamptz gist daterange'.split(' '));
  return t.replace(/('[^']*'|"[^"]*")|([A-Za-z_]+)|([^'"A-Za-z_]+)/g, (m, str, w, o) => {
    if (str) return '<span class="str">' + esc(str) + '</span>';
    if (w) return KW.has(w) ? '<span class="kw">' + w + '</span>' : TY.has(w) ? '<span class="type">' + w + '</span>' : esc(w);
    return esc(o);
  });
}
function shortPath(p) { // nagłówek okna: długie ścieżki skracane od lewej
  const parts = p.split('/');
  return parts.length > 3 ? '…/' + parts.slice(-2).join('/') : p;
}

function panelHtml(p) {
  const hl = p.lang === 'sql' ? hlSql : hlMd;
  const rows = p.lines.map(l => {
    if (l.gap) return `<div class="ln gap">⋮</div><div class="tx gap"></div>`;
    const mk = l.m ? ' mark' : '';
    return `<div class="ln${mk}">${l.n}</div><div class="tx${mk}">${hl(l.t) || ' '}</div>`;
  }).join('\n');
  return `<section class="window">
  <header><span class="dots"><i></i><i></i><i></i></span><span class="file">${esc(shortPath(p.file))}</span><span class="tag">${esc(p.tag)}</span></header>
  <div class="body">${rows}</div>
</section>`;
}

function page(img) {
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>${esc(img.name)}</title>
<style>
:root{--bg:#0d1117;--win:#161b22;--bar:#21262d;--fg:#e6edf3;--dim:#8b949e;--h:#79c0ff;--code:#ffa657;--str:#a5d6ff;--quote:#7ee787;--key:#d2a8ff;--kw:#ff7b72;--mark:rgba(187,128,9,.30)}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);width:${WIDTH}px;padding:12px;font-family:"Cascadia Mono","Cascadia Code",Consolas,"DejaVu Sans Mono",monospace;font-size:${img.font}px;line-height:1.32;color:var(--fg)}
#shot{display:flex;flex-direction:column;gap:14px}
.window{background:var(--win);border:1px solid #30363d;border-radius:12px;overflow:hidden}
header{display:flex;align-items:center;gap:.6em;background:var(--bar);padding:.22em .6em;border-bottom:1px solid #30363d;font-size:.9em}
.dots{white-space:nowrap}.dots i{display:inline-block;width:.55em;height:.55em;border-radius:50%;margin-right:.3em;background:#ff5f56}
.dots i:nth-child(2){background:#ffbd2e}.dots i:nth-child(3){background:#27c93f}
.file{font-weight:600;color:var(--fg);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tag{margin-left:auto;color:#0d1117;background:#7ee787;border-radius:6px;padding:0 .4em;font-weight:700;white-space:nowrap}
.body{display:grid;grid-template-columns:auto 1fr;column-gap:.5em;padding:.25em .5em .3em .3em}
.ln{color:#8b949e;text-align:right;user-select:none;font-size:.9em;line-height:1.467}
.tx{white-space:pre-wrap;overflow-wrap:anywhere}
.gap{color:#8b949e;font-size:.6em;line-height:1.1}
.mark{background:var(--mark)}
.ln.mark{color:#e3b341}
.h{color:var(--h);font-weight:700}.dim{color:var(--dim)}.code{color:var(--code)}.str{color:var(--str)}
.quote{color:var(--quote)}.key{color:var(--key)}b{color:#fff}
.kw{color:var(--kw);font-weight:600}.type{color:var(--key)}.cmt{color:#8b949e;font-style:italic}
</style></head><body><div id="shot">
${img.panels.map(panelHtml).join('\n')}
</div></body></html>`;
}

// ---------------- definicje zrzutów ----------------
const SN = 'context/foundation/shape-notes.md', PRD = 'context/foundation/prd.md';
const TS = 'context/foundation/tech-stack.md', RM = 'context/foundation/roadmap.md';
const PL = CH + '/plan.md', PR = CH + '/reviews/plan-review.md', IR = CH + '/reviews/impl-review.md';
const V1 = 'backend/src/main/resources/db/migration/V1__schemat_wypozyczen.sql';
const WIDE = 32, SIDE = 46; // najmniejszy tekst (numery linii, nagłówek okna) to 0.9 tego rozmiaru // px przy 1600 px: slajd szeroki (12.1 cala) i boczny (7.9 cala)

const images = [];
// slajd 3: shape-notes, FR-003 i runda Sokratesa
{
  const t = '01-prd', w = lineOf(t, SN, /^### Wypożyczenia/), f3 = lineOf(t, SN, /^- FR-003/), s = lineOf(t, SN, /Notatka ze skali/);
  images.push({ name: '01-shape-notes-sokrates-duzy', font: WIDE, panels: [{ file: SN, tag: t, lines: [
    cut(t, SN, f3, null, ' Priority'),
    cut(t, SN, f3 + 1, null, null, true), GAP,
    parts(t, SN, s, [[null, ' przy większej'], ['odporność reguły', null]]),
  ] }] });
}
// slajd 4: PRD, Business Logic
{
  const t = '01-prd', b = lineOf(t, PRD, /^## Business Logic/);
  images.push({ name: '01-prd-reguly-biznesowe-duzy', font: WIDE, panels: [{ file: PRD, tag: t, lines: [
    ln(t, PRD, b), ln(t, PRD, b + 2, true), GAP,
    cut(t, PRD, b + 4, 'Wypożyczenie kończące', ' Dodatkowe walidacje'),
  ] }] });
}
// slajd 5: tech-stack (kontrakt + zdanie o PostgreSQL) i AGENTS.md (niezmiennik)
{
  const t = '02-stack', why = lineOf(t, TS, /^## Why this stack/), r = lineOf(t, 'AGENTS.md', /^## Twarde reguły/);
  images.push({ name: '02-stack-i-agents-md-duzy', font: SIDE, panels: [
    { file: TS, tag: t, lines: [ln(t, TS, 2), ln(t, TS, 3), GAP, parts(t, TS, why + 2, [['O wyborze PostgreSQL', ': brak'], ['ograniczenie `EXCLUDE', ', zanim']], true)] },
    { file: 'AGENTS.md', tag: t, lines: [ln(t, 'AGENTS.md', r), parts(t, 'AGENTS.md', r + 2, [[null, ': migracja']], true)] },
  ] });
}
// slajd 6: roadmap, North star i graf (ID / Prerequisites / Status)
{
  const t = '03-roadmap', ns = lineOf(t, RM, /^## North star/), ag = lineOf(t, RM, /^## At a glance/), st = lineOf(t, RM, /^## Streams/);
  images.push({ name: '03-roadmap-slices-duzy', font: SIDE, panels: [{ file: RM, tag: t, lines: [
    ln(t, RM, ns), cut(t, RM, ns + 2, null, ' —', true), GAP,
    ln(t, RM, ag), row(t, RM, ag + 2, [0, 3, 5]),
    row(t, RM, ag + 4, [0, 3, 5], true), row(t, RM, ag + 5, [0, 3, 5]), row(t, RM, ag + 6, [0, 3, 5]), row(t, RM, ag + 7, [0, 3, 5]), GAP,
    row(t, RM, st + 6, [0, 2]), row(t, RM, st + 7, [0, 2]),
  ] }] });
}
// slajd 7: plan.md, sekcja Progress: fazy i kroki z komendą
{
  const t = '04-plan', L = src(t, PL), pr = lineOf(t, PL, /^## Progress/);
  const find = re => lineOf(t, PL, re, pr);
  const p1 = find(/^### Phase 1/), p2 = find(/^### Phase 2/), p3 = find(/^### Phase 3/);
  images.push({ name: '04-plan-fazy-duzy', font: SIDE, panels: [{ file: PL, tag: t, lines: [
    cut(t, PL, p1, null, ' z ograniczeniem', true), ln(t, PL, find(/^- \[ \] 1\.1/)), GAP,
    cut(t, PL, p2, null, ': lista', true), ln(t, PL, find(/^- \[ \] 2\.3/)), GAP,
    cut(t, PL, p3, null, ': wybór', true), ln(t, PL, find(/^- \[ \] 3\.4/)),
  ] }] });
}
// slajd 8: plan-review, werdykt, F1 i F5
{
  const t = '04-plan', f1 = lineOf(t, PR, /^### F1/), f5 = lineOf(t, PR, /^### F5/);
  const dec = from => lineOf(t, PR, /^- \*\*Decision\*\*/, from), det = from => lineOf(t, PR, /^- \*\*Detail\*\*/, from);
  images.push({ name: '04-plan-review-werdykt-duzy', font: SIDE, panels: [{ file: PR, tag: t, lines: [
    ln(t, PR, lineOf(t, PR, /^- \*\*Verdict\*\*/), true), ln(t, PR, lineOf(t, PR, /^- \*\*Findings\*\*/)), GAP,
    ln(t, PR, f1), ln(t, PR, dec(f1), true), GAP,
    ln(t, PR, f5), cut(t, PR, det(f5), 'to dodatek'), ln(t, PR, dec(f5), true),
  ] }] });
}
// slajd 9: migracja V1, tabela loan i EXCLUDE USING gist
{
  const t = '05-impl', L = src(t, V1), lo = lineOf(t, V1, /^CREATE TABLE loan/), ex = lineOf(t, V1, /EXCLUDE USING gist/);
  const pick = re => lineOf(t, V1, re, lo);
  images.push({ name: '05-migracja-v1-exclude-duzy', font: SIDE, panels: [{ file: V1, tag: t, lang: 'sql', lines: [
    ln(t, V1, lo), ln(t, V1, pick(/equipment_id bigint/)), ln(t, V1, pick(/start_date\s+date/)), ln(t, V1, pick(/end_date\s+date/)), ln(t, V1, pick(/returned_at/)), GAP,
    ln(t, V1, ex, true), ln(t, V1, ex + 1, true), ln(t, V1, ex + 2, true), ln(t, V1, ex + 3, true), ln(t, V1, ex + 4),
  ] }] });
}
// slajd 10: impl-review, werdykt, scorecard 6 wymiarów i dowód z ./mvnw verify
{
  const t = '05-impl', v = lineOf(t, IR, /^## Verdicts/), dow = lineOf(t, IR, /^Dowody:/);
  images.push({ name: '05-impl-review-i-testy-duzy', font: SIDE, panels: [{ file: IR, tag: t, lines: [
    ln(t, IR, lineOf(t, IR, /^- \*\*Verdict\*\*/), true), ln(t, IR, lineOf(t, IR, /^- \*\*Findings\*\*/)), GAP,
    ...[4, 5, 6, 7, 8, 9].map(k => ln(t, IR, v + k)), GAP,
    cut(t, IR, dow, null, ', `npx', true),
  ] }] });
}

(async () => {
  const only = process.argv[2];
  const browser = await chromium.launch();
  const report = [];
  try {
    const pg = await browser.newPage({ viewport: { width: WIDTH, height: 900 }, deviceScaleFactor: 1 });
    for (const img of images) {
      if (only && !img.name.startsWith(only)) continue;
      const f = path.join(RENDER, img.name + '.html');
      fs.writeFileSync(f, page(img), 'utf8');
      await pg.goto('file:///' + f.replace(/\\/g, '/'));
      await pg.evaluate(() => document.fonts.ready);
      const box = await (await pg.$('#shot')).boundingBox();
      const h = Math.ceil(box.height + 24);
      await pg.setViewportSize({ width: WIDTH, height: h });
      await pg.screenshot({ path: path.join(OUT, img.name + '.png'), fullPage: true });
      const m = await pg.evaluate(() => {
        let vis = 0;
        for (const e of document.querySelectorAll('.tx:not(.gap)')) {
          const lh = parseFloat(getComputedStyle(e).lineHeight);
          vis += Math.round(e.getBoundingClientRect().height / lh);
        }
        return { vis, font: parseFloat(getComputedStyle(document.body).fontSize) };
      });
      report.push({ name: img.name, w: WIDTH, h, font: m.font, visual_lines: m.vis });
    }
  } finally { await browser.close(); }
  console.table(report);
})();
