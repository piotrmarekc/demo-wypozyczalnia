// Renderuje fragmenty artefaktów z tagów git do HTML (ciemne okno edytora) i robi zrzuty PNG.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const REPO = 'C:/Claude/demo-wypozyczalnia';
const RENDER = path.join(REPO, 'demo/render');
const OUT = path.join(REPO, 'demo/screenshots');
const CH = 'context/changes/wypozyczenie-z-odmowa-konfliktu';

const cache = {};
function src(tag, file) {
  const k = tag + ':' + file;
  if (!cache[k]) cache[k] = execFileSync('git', ['-C', REPO, 'show', k], { encoding: 'utf8' }).replace(/\r/g, '').split('\n');
  return cache[k];
}
// zakresy [od, do] (1-based, włącznie); między nieciągłymi zakresami wstawia "…"
function pick(tag, file, ranges) {
  const L = src(tag, file);
  const out = [];
  ranges.forEach((r, i) => {
    if (i > 0) out.push({ gap: true });
    for (let n = r[0]; n <= r[1]; n++) out.push({ n, t: L[n - 1] });
  });
  return out;
}
function only(tag, file, nums) { // pojedyncze linie, luki wykrywane automatycznie
  const L = src(tag, file);
  const out = [];
  nums.forEach((n, i) => {
    if (i > 0 && n !== nums[i - 1] + 1) out.push({ gap: true });
    out.push({ n, t: L[n - 1] });
  });
  return out;
}
function lineOf(tag, file, re, from = 1) {
  const L = src(tag, file);
  for (let i = from - 1; i < L.length; i++) if (re.test(L[i])) return i + 1;
  throw new Error('brak ' + re + ' w ' + file);
}
// tabela markdown: wybiera kolumny i zwija dopełnienie spacjami
function table(tag, file, nums, cols) {
  return only(tag, file, nums).map(l => {
    if (l.gap) return l;
    const cells = l.t.split('|').slice(1, -1).map(c => c.trim());
    let sel = cols ? cols.map(i => cells[i]) : cells;
    if (sel.every(c => /^-+$/.test(c))) sel = sel.map(() => '---');
    return { n: l.n, t: '| ' + sel.join(' | ') + ' |', note: true };
  });
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function hlMd(t) {
  let s = esc(t);
  if (/^#{1,6} /.test(t)) return `<span class="h">${s}</span>`;
  if (/^---$/.test(t)) return `<span class="dim">${s}</span>`;
  s = s.replace(/`([^`]+)`/g, '<span class="code">`$1`</span>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>**$1**</b>');
  s = s.replace(/„([^”]+)”/g, '<span class="str">„$1”</span>');
  if (/^&gt; /.test(s)) s = `<span class="quote">${s}</span>`;
  s = s.replace(/^(\s*)([a-z_]+):(?=\s|$)/, '$1<span class="key">$2</span>:');
  s = s.replace(/\|/g, '<span class="dim">|</span>');
  s = s.replace(/^(\s*- )/, '<span class="dim">$1</span>');
  return s;
}
const SQLK = /\b(CREATE|EXTENSION|IF|NOT|EXISTS|TABLE|PRIMARY|KEY|NULL|UNIQUE|REFERENCES|CONSTRAINT|CHECK|EXCLUDE|USING|WITH|WHERE|IS)\b/g;
function hlSql(t) {
  if (/^\s*--/.test(t)) return `<span class="cmt">${esc(t)}</span>`;
  const KW = new Set('CREATE EXTENSION IF NOT EXISTS TABLE PRIMARY KEY NULL UNIQUE REFERENCES CONSTRAINT CHECK EXCLUDE USING WITH WHERE IS'.split(' '));
  const TY = new Set('bigserial bigint text date timestamptz gist daterange'.split(' '));
  let s = t.replace(/('[^']*'|"[^"]*")|([A-Za-z_]+)|([^'"A-Za-z_]+)/g, (m, str, w, o) => {
    if (str) return '<span class="str">' + esc(str) + '</span>';
    if (w) return KW.has(w) ? '<span class="kw">' + w + '</span>' : TY.has(w) ? '<span class="type">' + w + '</span>' : esc(w);
    return esc(o);
  });
  return s;
}
function hlLog(t) {
  let s = esc(t);
  s = s.replace(/^\[INFO\]/, '<span class="info">[INFO]</span>');
  s = s.replace(/(Failures: 0, Errors: 0)/, '<span class="ok">$1</span>');
  s = s.replace(/(BUILD SUCCESS)/, '<span class="okb">$1</span>');
  s = s.replace(/^(\$ .*)$/, '<span class="prompt">$1</span>');
  s = s.replace(/(WARN)/, '<span class="warn">$1</span>');
  return s;
}

function panelHtml(p) {
  const hl = p.lang === 'sql' ? hlSql : p.lang === 'log' ? hlLog : hlMd;
  const rows = p.lines.map(l => {
    if (l.gap) return `<div class="ln gap">⋮</div><div class="tx gap"></div>`;
    const mark = p.mark && p.mark.test(l.t) ? ' mark' : '';
    return `<div class="ln${mark}">${l.n ?? ''}</div><div class="tx${mark}">${hl(l.t) || ' '}</div>`;
  }).join('\n');
  return `<section class="window">
  <header><span class="dots"><i></i><i></i><i></i></span><span class="file">${esc(p.file)}</span><span class="tag">${esc(p.tag)}</span></header>
  ${p.note ? `<div class="note">${esc(p.note)}</div>` : ''}
  <div class="body">${rows}</div>
</section>`;
}

function page(img) {
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>${esc(img.name)}</title>
<style>
:root{--bg:#0d1117;--win:#161b22;--bar:#21262d;--fg:#e6edf3;--dim:#7d8590;--h:#79c0ff;--code:#ffa657;--str:#a5d6ff;--quote:#7ee787;--key:#d2a8ff;--kw:#ff7b72;--mark:rgba(187,128,9,.22)}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);width:1600px;padding:28px;font-family:"Cascadia Mono","Cascadia Code",Consolas,"DejaVu Sans Mono",monospace;font-size:20px;line-height:1.45;color:var(--fg)}
#shot{display:flex;flex-direction:column;gap:22px}
.window{background:var(--win);border:1px solid #30363d;border-radius:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.5)}
header{display:flex;align-items:center;gap:18px;background:var(--bar);padding:12px 18px;border-bottom:1px solid #30363d}
.dots i{display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:8px;background:#ff5f56}
.dots i:nth-child(2){background:#ffbd2e}.dots i:nth-child(3){background:#27c93f}
.file{font-weight:600;color:var(--fg)}
.tag{margin-left:auto;color:#0d1117;background:#7ee787;border-radius:6px;padding:2px 12px;font-weight:700;font-size:18px}
.note{padding:8px 22px;color:var(--dim);font-size:18px;border-bottom:1px solid #30363d;font-style:italic}
.body{display:grid;grid-template-columns:4.2ch 1fr;column-gap:20px;padding:16px 22px 18px 10px}
.ln{color:#484f58;text-align:right;user-select:none}
.tx{white-space:pre-wrap;overflow-wrap:anywhere}
.gap{color:#484f58}
.mark{background:var(--mark)}
.ln.mark{color:#e3b341}
.h{color:var(--h);font-weight:700}.dim{color:var(--dim)}.code{color:var(--code)}.str{color:var(--str)}
.quote{color:var(--quote)}.key{color:var(--key)}b{color:#fff}
.kw{color:var(--kw);font-weight:600}.type{color:var(--key)}.cmt{color:#8b949e;font-style:italic}
.info{color:#58a6ff}.ok{color:#7ee787}.okb{color:#0d1117;background:#7ee787;font-weight:700;padding:0 6px;border-radius:4px}
.prompt{color:#7ee787;font-weight:700}.warn{color:#e3b341}
</style></head><body><div id="shot">
${img.panels.map(panelHtml).join('\n')}
</div></body></html>`;
}

// ---------------- definicje zrzutów ----------------
const SN = 'context/foundation/shape-notes.md', PRD = 'context/foundation/prd.md';
const TS = 'context/foundation/tech-stack.md', RM = 'context/foundation/roadmap.md';
const PR = CH + '/reviews/plan-review.md', IR = CH + '/reviews/impl-review.md';

const images = [];

// 01a: shape-notes — runda Sokratesa (FR-002, FR-003) + notatka 100x
{
  const w = lineOf('01-prd', SN, /^### Wypożyczenia/);
  const s = lineOf('01-prd', SN, /Notatka ze skali/);
  images.push({ name: '01-shape-notes-sokrates', panels: [{
    file: SN, tag: '01-prd', mark: /Socrates|Sokrates/,
    lines: [...pick('01-prd', SN, [[w, w + 4]]), { gap: true }, ...pick('01-prd', SN, [[s, s]])],
  }]});
}
// 01b: prd — reguły biznesowe
{
  const b = lineOf('01-prd', PRD, /^## Business Logic/);
  images.push({ name: '01-prd-reguly-biznesowe', panels: [{
    file: PRD, tag: '01-prd', mark: /^Ten sam egzemplarz/,
    lines: pick('01-prd', PRD, [[b, b + 8]]),
  }]});
}
// 02a: tech-stack — frontmatter + zdanie o PostgreSQL / niezmienniku
{
  const L = src('02-stack', TS);
  const why = lineOf('02-stack', TS, /^## Why this stack/);
  const para = L[why + 1];
  const i = para.indexOf('O wyborze PostgreSQL');
  const j = para.indexOf('Oba frameworki');
  images.push({ name: '02-tech-stack', panels: [{
    file: TS, tag: '02-stack', mark: /O wyborze PostgreSQL/,
    note: 'fragment: frontmatter + akapit „Why this stack” przycięty do zdania o niezmienniku #1',
    lines: [...pick('02-stack', TS, [[1, 6]]), { gap: true }, ...only('02-stack', TS, [11, 12]), { gap: true },
      { n: why, t: L[why - 1] }, { n: why + 2, t: '… ' + para.slice(i, j).trim() + ' …' }],
  }]});
}
// 02b: AGENTS.md — niezmiennik
{
  const r = lineOf('02-stack', 'AGENTS.md', /^## Twarde reguły/);
  images.push({ name: '02-agents-md-niezmiennik', panels: [{
    file: 'AGENTS.md', tag: '02-stack', mark: /Niezmiennik #1/,
    lines: [...pick('02-stack', 'AGENTS.md', [[1, 1]]), { gap: true }, ...pick('02-stack', 'AGENTS.md', [[r, r + 3]])],
  }]});
}
// 03: roadmap — North star, slice'y S-01..S-04, strumienie (mapa zależności)
{
  const ns = lineOf('03-roadmap', RM, /^## North star/);
  const ag = lineOf('03-roadmap', RM, /^## At a glance/);
  const st = lineOf('03-roadmap', RM, /^## Streams/);
  images.push({ name: '03-roadmap-slices', panels: [{
    file: RM, tag: '03-roadmap', mark: /^\| S-01 |^\*\*S-01|^\| A /,
    note: 'fragment; tabele: dopełnienie spacjami zwinięte, pokazane kolumny ID / Outcome / Prerequisites / Status oraz Stream / Chain',
    lines: [
      ...pick('03-roadmap', RM, [[ns, ns + 2]]), { gap: true },
      { n: ag, t: src('03-roadmap', RM)[ag - 1] },
      ...table('03-roadmap', RM, [ag + 2, ag + 3, ag + 4, ag + 5, ag + 6, ag + 7], [0, 2, 3, 5]), { gap: true },
      { n: st, t: src('03-roadmap', RM)[st - 1] },
      ...table('03-roadmap', RM, [st + 4, st + 5, st + 6, st + 7], [0, 2]),
    ],
  }]});
}
// 04a: plan-brief (tabela faz) + plan.md (Progress)
{
  const PB = CH + '/plan-brief.md', PL = CH + '/plan.md';
  const g = lineOf('04-plan', PB, /^## Phases at a Glance/);
  const pr = lineOf('04-plan', PL, /^## Progress/);
  const L = src('04-plan', PL);
  const nums = [];
  for (let n = pr + 4; n <= L.length; n++) if (/^### Phase|^- \[ \] \d\.\d/.test(L[n - 1])) nums.push(n);
  const keep = nums.filter(n => /^### Phase/.test(L[n - 1]) || /^- \[ \] (\d)\.(1|2|3)\b/.test(L[n - 1]) && !/3\.3/.test(L[n - 1]) || /^- \[ \] 3\.4/.test(L[n - 1]));
  images.push({ name: '04-plan-fazy', panels: [
    { file: PB, tag: '04-plan', lines: pick('04-plan', PB, [[g, g + 6]]) },
    { file: PL, tag: '04-plan', mark: /^### Phase/, note: 'sekcja ## Progress, wybrane kryteria (automatyczne + ręczne)', lines: only('04-plan', PL, keep) },
  ]});
}
// 04b: plan-review — werdykt REVISE → SOUND, F1, F5 (scope creep)
{
  const L = src('04-plan', PR);
  const v = lineOf('04-plan', PR, /^## Verdicts/);
  const f1 = lineOf('04-plan', PR, /^### F1/);
  const f5 = lineOf('04-plan', PR, /^### F5/);
  const dec = from => lineOf('04-plan', PR, /^- \*\*Decision\*\*/, from);
  const det = from => lineOf('04-plan', PR, /^- \*\*Detail\*\*/, from);
  const sev = from => lineOf('04-plan', PR, /^- \*\*Severity\*\*/, from);
  images.push({ name: '04-plan-review-werdykt', panels: [{
    file: PR, tag: '04-plan', mark: /Verdict\*\*|Decision|skoro już tu jesteśmy/,
    lines: [
      ...only('04-plan', PR, [2, 7, 8]), { gap: true },
      ...pick('04-plan', PR, [[v + 2, v + 8]]), { gap: true },
      ...only('04-plan', PR, [f1, sev(f1), dec(f1)]), { gap: true },
      ...only('04-plan', PR, [f5, sev(f5), det(f5), dec(f5)]),
    ],
  }]});
}
// 05a: migracja V1
{
  const V1 = 'backend/src/main/resources/db/migration/V1__schemat_wypozyczen.sql';
  const L = src('05-impl', V1);
  let last = L.length; while (!L[last - 1]) last--;
  const ex = lineOf('05-impl', V1, /EXCLUDE USING gist/);
  images.push({ name: '05-migracja-v1-exclude', panels: [{
    file: V1, tag: '05-impl', lang: 'sql', lines: pick('05-impl', V1, [[1, last]]).map(l => ({ ...l })), markRange: [ex, ex + 3],
  }]});
  const p = images[images.length - 1].panels[0];
  p.mark = { test: () => false };
  p.lines.forEach(l => { if (l.n >= ex && l.n <= ex + 3) l.m = true; });
}
// 05b: impl-review scorecard + ./mvnw verify
{
  const v = lineOf('05-impl', IR, /^## Verdicts/);
  const dow = lineOf('05-impl', IR, /^Dowody:/);
  const L = src('05-impl', IR);
  const log = fs.readFileSync(path.join(RENDER, 'mvnw-verify.log'), 'utf8').replace(/\r/g, '').split('\n');
  const want = l => /loan_no_overlap|T E S T S|^\[INFO\] Tests run:|^\[INFO\] Results:|BUILD SUCCESS|Total time/.test(l);
  const logLines = [{ t: '$ cd backend && ./mvnw verify' }];
  log.forEach((t, i) => { if (want(t)) logLines.push({ t: t.replace(/ -- in com\.example\.wypozyczalnia\./, '  ← ').replace(/^\S+\s+WARN .*org\.hibernate\.orm\.jdbc\.error\s+: /, '  WARN  hibernate: ') }); });
  // luki tam, gdzie numeracja nie jest ciągła
  const withGaps = [];
  logLines.forEach((l, i) => {
    const prev = logLines[i - 1];
    if (prev && prev.n && l.n && l.n !== prev.n + 1) withGaps.push({ gap: true });
    withGaps.push(l);
  });
  images.push({ name: '05-impl-review-i-testy', panels: [
    { file: IR, tag: '05-impl', mark: /Verdict\*\*/, lines: [...only('05-impl', IR, [2, 7, 8]), { gap: true }, ...pick('05-impl', IR, [[v + 2, v + 9]]), { gap: true }, { n: dow, t: L[dow - 1].split('. Każdy plik')[0] + '.' }] },
    { file: './mvnw verify (backend/)', tag: '05-impl', lang: 'log', mark: /Tests run: 22|BUILD SUCCESS/, note: 'uruchomione na HEAD = 05-impl; wycięte podsumowanie surefire (+ jedna linia logu z testu konfliktu), nazwy klas skrócone', lines: withGaps },
  ]});
}

// obsługa ręcznego zaznaczenia (l.m)
for (const img of images) for (const p of img.panels) {
  const re = p.mark;
  p.mark = { test: t => false };
  p.lines.forEach(l => { if (!l.gap && (l.m || (re && re.test && re.test(l.t)))) l.m = true; });
}
// podmiana testu zaznaczenia na flagę linii
const _panelHtml = panelHtml;

(async () => {
  fs.mkdirSync(RENDER, { recursive: true });
  const only = process.argv[2];
  const browser = await chromium.launch();
  try {
    const pg = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
    for (const img of images) {
      if (only && !img.name.startsWith(only)) continue;
      let html = page({ ...img, panels: img.panels.map(p => ({ ...p, mark: { test: () => false } })) });
      // zaznaczenia: wstrzyknięte po wyrenderowaniu wierszy
      html = page({ ...img, panels: img.panels.map(p => ({ ...p, lines: p.lines, mark: { test: t => p.lines.some(l => l.m && l.t === t) } })) });
      const f = path.join(RENDER, img.name + '.html');
      fs.writeFileSync(f, html, 'utf8');
      await pg.goto('file:///' + f.replace(/\\/g, '/'));
      await pg.evaluate(() => document.fonts.ready);
      const el = await pg.$('#shot');
      const box = await el.boundingBox();
      await pg.setViewportSize({ width: 1600, height: Math.ceil(box.height + 56) });
      await pg.screenshot({ path: path.join(OUT, img.name + '.png'), fullPage: true });
      const lines = await pg.evaluate(() => [...document.querySelectorAll('.tx')].reduce((a, e) => a + Math.round(e.getBoundingClientRect().height / 29), 0));
      console.log(img.name, 'h=' + Math.ceil(box.height + 56), 'visual_lines~' + lines);
    }
  } finally { await browser.close(); }
})();
