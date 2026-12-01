const pptxgen = require('pptxgenjs');
const { imageSize } = require('./imgsize');
const { applyTheme } = require('C:/Users/Piotr/.claude/skills/synced/04df4a99-435d-403f-bcb5-acea272d62e4_4a00bafc-cba7-4aab-8b84-d4a63c282e77/pptx/scripts/apply_theme.js');
const D = require('./data');

const OUT = process.argv[2] || 'C:/Claude/PMC skills/Demo-wypozyczalnia-PMC-budowa-krok-po-kroku.pptx';
const MONO = 'Courier New';
const HEX = { ink: '1D2433', ink2: '2B3A55', tint: 'EEF1F5', amber: 'E8A33D', red: 'B03A2E', green: '2E7D4F', gray: '5B6472', line: 'C9CFD8' };
const THEME = {
  name: 'Wypozyczalnia PMC', headFontFace: 'Calibri', bodyFontFace: 'Calibri',
  colors: { dk1: HEX.ink, lt1: 'FFFFFF', dk2: HEX.ink2, lt2: HEX.tint, accent1: HEX.amber, accent2: HEX.red,
    accent3: HEX.green, accent4: '3D5A80', accent5: '98C1D9', accent6: HEX.gray, hlink: '3D5A80', folHlink: '6C5B7B' },
};

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = 'Wypożyczalnia sprzętu: budowa krok po kroku z /PMC';
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: 'CONTENT', background: { color: 'FFFFFF' },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.35, w: 9.7, h: 0.85, fontSize: 32, bold: true, color: C.text1, valign: 'middle', align: 'left', margin: 0 }, text: '' } }],
  slideNumber: { x: 12.3, y: 7.0, w: 0.6, h: 0.3, fontSize: 12, color: C.accent6, align: 'right' },
});
pres.defineSlideMaster({
  title: 'DARK', background: { color: HEX.ink },
  objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.5, w: 12.1, h: 1.0, fontSize: 36, bold: true, color: C.background1, valign: 'middle', align: 'left', margin: 0 }, text: '' } }],
  slideNumber: { x: 12.3, y: 7.0, w: 0.6, h: 0.3, fontSize: 12, color: 'D5DAE2', align: 'right' },
});

const W = 13.333, M = 0.6, CW = W - 2 * M;

function badge(slide, text, dark) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 10.55, y: 0.47, w: 2.18, h: 0.6, rectRadius: 0.12, fill: { color: C.accent1 }, line: { type: 'none' }, objectName: 'Znacznik etapu' });
  slide.addText(text, { x: 10.55, y: 0.47, w: 2.18, h: 0.6, fontFace: MONO, fontSize: 18, bold: true, color: C.text1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
}
function cmdBar(slide, lines, y) {
  const h = 0.22 + 0.42 * lines.length;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y, w: CW, h, rectRadius: 0.08, fill: { color: C.text1 }, line: { type: 'none' }, objectName: 'Pasek komendy' });
  slide.addText(lines.map((t, i) => ({ text: t, options: { breakLine: i < lines.length - 1 } })),
    { x: M + 0.25, y, w: CW - 0.5, h, fontFace: MONO, fontSize: 18, bold: true, color: C.accent1, valign: 'middle', margin: 0, isTextBox: true, paraSpaceAfter: 4 });
  return y + h;
}
function fit(file, box) {
  const { width, height } = imageSize(file);
  const r = width / height;
  let w = box.w, h = w / r;
  if (h > box.h) { h = box.h; w = h * r; }
  return { x: box.x + (box.w - w) / 2, y: box.y, w, h };
}
function img(slide, file, box, alt, border) {
  const p = fit(file, box);
  if (border) slide.addShape(pres.shapes.RECTANGLE, { x: p.x - 0.03, y: p.y - 0.03, w: p.w + 0.06, h: p.h + 0.06, fill: { color: C.background1 }, line: { color: HEX.line, width: 1 }, objectName: 'Ramka zrzutu' });
  slide.addImage({ path: file, x: p.x, y: p.y, w: p.w, h: p.h, altText: alt });
  return p;
}
function bullets(slide, items, box, size = 20) {
  slide.addText(items.map((t, i) => ({ text: t, options: { bullet: { indent: 18 }, breakLine: i < items.length - 1 } })),
    { ...box, fontSize: size, color: C.text1, valign: 'top', margin: 0, paraSpaceAfter: 16, isTextBox: true });
}
function shotPath(s, i) { return s.deck ? D.SHOTS + s.deck[i] : s.local && s.local[i] ? D.LOCAL + s.local[i] : D.SHOTS + s.shots[i]; }
// efektywny rozmiar czcionki zrzutu na slajdzie: px w renderze * (szerokość na slajdzie w calach * 72 / szerokość PNG)
const PT = [];
function ptCheck(s, idx, p) {
  if (!s.deck) return;
  const { width, height } = imageSize(shotPath(s, 0));
  const pt = s.deckPx * p.w * 72 / width;
  const ptMin = pt * 0.9; // numery linii i nagłówek okna w render-duzy.js mają 0.9em
  PT.push({ slajd: idx, plik: s.deck[0], png: width + 'x' + height, px: s.deckPx, w_in: +p.w.toFixed(2), h_in: +p.h.toFixed(2), pt: +pt.toFixed(1), pt_min: +ptMin.toFixed(1) });
  if (ptMin < 14) throw new Error(`slajd ${idx}: zrzut ${s.deck[0]} ma najmniejszy tekst ${ptMin.toFixed(1)} pt < 14`);
}
let idx = 0;

let sectionNow = null;
function newSlide(s, master) {
  const sec = { wstep: 'Wstęp', '01-prd': '01 PRD', '02-stack': '02 Stack', '03-roadmap': '03 Roadmapa', '04-plan': '04 Plan', '05-impl': '05 Implementacja', '06-tests': '06 Testy', live: 'Pokaz na żywo', koniec: 'Zakończenie' }[s.stage];
  if (sec !== sectionNow) { pres.addSection({ title: sec }); sectionNow = sec; }
  const slide = pres.addSlide({ masterName: master, sectionTitle: sec });
  slide.addText(s.title, { placeholder: 'title' });
  slide.addNotes(D.notes(s));
  return slide;
}

for (const s of D.slides) {
  idx++;
  if (s.kind === 'title') {
    const sl = newSlide(s, 'DARK');
    sl.addText(s.subtitle, { x: M, y: 1.55, w: CW, h: 0.6, fontSize: 24, color: 'D5DAE2', margin: 0, isTextBox: true });
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 2.55, w: CW, h: 1.75, rectRadius: 0.12, fill: { color: HEX.ink2 }, line: { type: 'none' }, objectName: 'Reguła 1' });
    sl.addText([{ text: 'Reguła #1  ', options: { bold: true, color: HEX.amber } }, { text: s.rule, options: { color: 'FFFFFF' } }],
      { x: M + 0.35, y: 2.55, w: CW - 0.7, h: 1.75, fontSize: 22, valign: 'middle', margin: 0, isTextBox: true });
    const cw = (CW - 3 * 0.35) / 4;
    s.stats.forEach(([n, l], i) => {
      const x = M + i * (cw + 0.35);
      sl.addText(n, { x, y: 4.75, w: cw, h: 1.0, fontSize: 60, bold: true, color: HEX.amber, margin: 0, isTextBox: true });
      sl.addText(l, { x, y: 5.75, w: cw, h: 0.5, fontSize: 20, color: 'D5DAE2', margin: 0, isTextBox: true });
    });
    sl.addText('Java 21 + Spring Boot 4.2 · Angular 21 · PostgreSQL 16', { x: M, y: 6.6, w: 9, h: 0.45, fontSize: 18, color: 'A9B1BE', margin: 0, isTextBox: true });
    continue;
  }
  if (s.kind === 'chain') {
    const sl = newSlide(s, 'CONTENT');
    const cw = (CW - 2 * 0.2) / 3, ch = 2.05;
    s.chain.forEach(([tag, cmds], i) => {
      const x = M + (i % 3) * (cw + 0.2), y = 1.5 + Math.floor(i / 3) * (ch + 0.3);
      sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h: ch, rectRadius: 0.1, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'Etap ' + tag });
      sl.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.2, w: 0.5, h: 0.5, fill: { color: C.accent1 }, line: { type: 'none' } });
      sl.addText(String(i + 1), { x: x + 0.2, y: y + 0.2, w: 0.5, h: 0.5, fontSize: 18, bold: true, color: C.text1, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
      sl.addText('tag ' + tag, { x: x + 0.85, y: y + 0.2, w: cw - 1.0, h: 0.5, fontFace: MONO, fontSize: 20, bold: true, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
      sl.addText(cmds.map((c, k) => ({ text: c, options: { breakLine: k < cmds.length - 1 } })),
        { x: x + 0.12, y: y + 0.85, w: cw - 0.17, h: ch - 0.95, fontFace: MONO, fontSize: 18, bold: true, color: HEX.ink, valign: 'top', margin: 0, isTextBox: true, paraSpaceAfter: 2 });
    });
    sl.addText(s.takeaway, { x: M, y: 6.3, w: CW, h: 0.7, fontSize: 20, italic: true, color: C.text2, margin: 0, isTextBox: true });
    continue;
  }
  if (s.kind === 'wide') {
    const sl = newSlide(s, 'CONTENT');
    badge(sl, s.stage);
    const y0 = cmdBar(sl, s.cmd, 1.4) + 0.25;
    const yb = s.deck ? 5.95 : 5.8, hb = s.deck ? 1.0 : 1.15;
    ptCheck(s, idx, img(sl, shotPath(s, 0), { x: M, y: y0, w: CW, h: yb - 0.2 - y0 }, 'Zrzut ' + (s.deck || s.shots)[0]));
    const cw = (CW - 2 * 0.3) / 3;
    s.bullets.forEach((b, i) => {
      const x = M + i * (cw + 0.3);
      sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: yb, w: cw, h: hb, rectRadius: 0.1, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'Punkt ' + (i + 1) });
      sl.addText(b, { x: x + 0.2, y: yb, w: cw - 0.4, h: hb, fontSize: 18, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
    });
    continue;
  }
  if (s.kind === 'side') {
    const sl = newSlide(s, 'CONTENT');
    badge(sl, s.stage);
    const y0 = cmdBar(sl, s.cmd, 1.4) + 0.3;
    const bw = s.deck ? 3.9 : 4.3, ix = s.deck ? M + bw + 0.25 : 5.25;
    const bx = { x: M, y: y0, w: bw, h: 7.0 - y0 };
    bullets(sl, s.bullets, bx);
    const ib = { x: ix, y: y0, w: W - M - ix, h: 7.05 - y0 };
    const ui = !!s.local;
    if (s.deck) ptCheck(s, idx, img(sl, shotPath(s, 0), ib, 'Zrzut ' + s.deck[0]));
    else if (s.shots.length === 1) img(sl, shotPath(s, 0), ib, 'Zrzut ' + s.shots[0], ui);
    else {
      const a = imageSize(shotPath(s, 0)), b = imageSize(shotPath(s, 1));
      const gap = 0.2, wmax = Math.min(ib.w, (ib.h - gap) / (a.height / a.width + b.height / b.width));
      const p1 = img(sl, shotPath(s, 0), { x: ib.x, y: ib.y, w: wmax, h: ib.h }, 'Zrzut ' + s.shots[0]);
      img(sl, shotPath(s, 1), { x: ib.x, y: p1.y + p1.h + gap, w: wmax, h: ib.h }, 'Zrzut ' + s.shots[1]);
    }
    continue;
  }
  if (s.kind === 'risks') {
    const sl = newSlide(s, 'CONTENT');
    badge(sl, s.stage);
    const y0 = cmdBar(sl, s.cmd, 1.4) + 0.3;
    const hdr = ['#', 'Scenariusz awarii', 'Wpływ', 'Prawdop.'].map(t => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: HEX.ink } } }));
    const rows = s.risks.map((r, i) => r.map((c, k) => ({ text: c, options: { fill: { color: i === 0 ? 'FBEBD0' : 'FFFFFF' }, bold: i === 0 && k > 0 } })));
    sl.addTable([hdr, ...rows], { x: M, y: y0, w: 8.9, colW: [0.5, 6.0, 1.15, 1.25], fontSize: 18, color: HEX.ink, border: { type: 'solid', pt: 1, color: HEX.line }, valign: 'middle', margin: [3, 6, 3, 6], rowH: 0.5 });
    bullets(sl, s.bullets, { x: 9.85, y: y0 + 0.1, w: 2.9, h: 3.0 });
    continue;
  }
  if (s.kind === 'tdd') {
    const sl = newSlide(s, 'CONTENT');
    badge(sl, s.stage);
    const y0 = cmdBar(sl, s.cmd, 1.4) + 0.3;
    const hdr = ['Wariant', 'LoanApiTests', 'ConcurrentLoanTests'].map(t => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: HEX.ink } } }));
    const rows = s.variants.map((v, i) => [
      { text: v[0], options: { bold: true } },
      { text: v[1], options: { color: v[1].startsWith('zielony') ? HEX.green : HEX.red, bold: true } },
      { text: 'czerwony ' + v[2], options: { color: HEX.red, bold: true, fontFace: MONO } },
    ]);
    sl.addTable([hdr, ...rows], { x: M, y: y0, w: CW, colW: [5.0, 2.4, 4.73], fontSize: 20, color: HEX.ink, border: { type: 'solid', pt: 1, color: HEX.line }, valign: 'middle', margin: [4, 8, 4, 8], rowH: 0.62, fill: { color: 'FFFFFF' } });
    const yb = y0 + 4 * 0.62 + 0.4;
    const cw = (CW - 2 * 0.3) / 3;
    s.bullets.forEach((b, i) => {
      const x = M + i * (cw + 0.3);
      sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: yb, w: cw, h: 1.3, rectRadius: 0.1, fill: { color: i === 2 ? 'FBEBD0' : HEX.tint }, line: { type: 'none' }, objectName: 'Wniosek ' + (i + 1) });
      sl.addText(b, { x: x + 0.2, y: yb, w: cw - 0.4, h: 1.3, fontSize: 20, color: C.text1, valign: 'middle', margin: 0, isTextBox: true });
    });
    continue;
  }
  if (s.kind === 'live') {
    const sl = newSlide(s, 'CONTENT');
    badge(sl, 'na żywo');
    // komendy w jednym rzędzie
    sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 1.4, w: CW, h: 0.64, rectRadius: 0.08, fill: { color: C.text1 }, line: { type: 'none' }, objectName: 'Pasek komend' });
    const lbl = ['start', 'reset', 'stop'];
    s.cmd.forEach((c, i) => sl.addText([{ text: lbl[i] + ': ', options: { color: 'E6EAF0', bold: true } }, { text: c, options: { color: HEX.amber, bold: true } }],
      { x: M + 0.25 + i * 4.0, y: 1.4, w: 3.9, h: 0.64, fontFace: MONO, fontSize: 18, valign: 'middle', margin: 0, isTextBox: true }));
    const y0 = 2.35;
    s.steps.forEach((t, i) => {
      const y = y0 + i * 1.5;
      sl.addShape(pres.shapes.OVAL, { x: M, y: y + 0.05, w: 0.55, h: 0.55, fill: { color: i === 1 ? HEX.red : HEX.amber }, line: { type: 'none' } });
      sl.addText(String(i + 1), { x: M, y: y + 0.05, w: 0.55, h: 0.55, fontSize: 20, bold: true, color: i === 1 ? 'FFFFFF' : HEX.ink, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
      sl.addText(t, { x: M + 0.75, y, w: 3.75, h: 1.35, fontSize: 18, color: C.text1, valign: 'top', margin: 0, isTextBox: true });
    });
    img(sl, shotPath(s, 0), { x: 5.4, y: y0, w: W - M - 5.4, h: 7.05 - y0 }, 'Zrzut UI z odmową konfliktu', true);
    continue;
  }
  if (s.kind === 'lessons') {
    const sl = newSlide(s, 'CONTENT');
    const cw = (CW - 0.4) / 2;
    [['Co dało podejście /PMC', s.good, HEX.green, 'E6F2EA'], ['Co wymagało obejść', s.bad, HEX.red, 'F8E7E4']].forEach(([h, items, col, bg], i) => {
      const x = M + i * (cw + 0.4);
      sl.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.5, w: cw, h: 4.1, rectRadius: 0.12, fill: { color: bg }, line: { type: 'none' }, objectName: h });
      sl.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 1.75, w: 0.6, h: 0.6, fill: { color: col }, line: { type: 'none' } });
      sl.addText(i === 0 ? '+' : '!', { x: x + 0.3, y: 1.75, w: 0.6, h: 0.6, fontSize: 24, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle', margin: 0, isTextBox: true });
      sl.addText(h, { x: x + 1.1, y: 1.75, w: cw - 1.3, h: 0.6, fontSize: 24, bold: true, color: col, valign: 'middle', margin: 0, isTextBox: true });
      bullets(sl, items, { x: x + 0.35, y: 2.65, w: cw - 0.7, h: 2.9 }, 20);
    });
    sl.addText('„Metodyka nie zakłada, że wszystko pójdzie gładko, zakłada, że wszystko będzie zapisane.”', { x: M, y: 5.95, w: CW, h: 0.8, fontSize: 24, italic: true, color: C.text2, align: 'center', valign: 'middle', margin: 0, isTextBox: true });
    continue;
  }
  if (s.kind === 'summary') {
    const sl = newSlide(s, 'DARK');
    const st = D.stageTable();
    const hdr = [{ text: 'Etap', options: { bold: true, color: HEX.ink, fill: { color: HEX.amber } } }, { text: 'Minuty', options: { bold: true, color: HEX.ink, fill: { color: HEX.amber }, align: 'right' } }];
    const rows = st.map(([l, m]) => [{ text: l, options: { fontFace: /^\d\d-/.test(l) ? MONO : undefined, bold: /^\d\d-/.test(l) } }, { text: D.fmt(m), options: { align: 'right' } }]);
    rows.push([{ text: 'Suma', options: { bold: true, color: HEX.amber } }, { text: D.fmt(D.total), options: { bold: true, color: HEX.amber, align: 'right' } }]);
    sl.addTable([hdr, ...rows], { x: M, y: 1.65, w: 6.6, colW: [5.0, 1.6], fontSize: 18, color: 'FFFFFF', fill: { color: HEX.ink2 }, border: { type: 'solid', pt: 1, color: HEX.ink }, valign: 'middle', margin: [3, 10, 3, 10], rowH: 0.45 });
    sl.addText(D.fmt(D.total) + ' min', { x: 7.8, y: 1.9, w: 4.9, h: 1.4, fontSize: 72, bold: true, color: HEX.amber, margin: 0, isTextBox: true });
    sl.addText('łącznie, 16 slajdów', { x: 7.8, y: 3.3, w: 4.9, h: 0.5, fontSize: 22, color: 'E6EAF0', margin: 0, isTextBox: true });
    sl.addText('Wszystkie skille na żywo: ok. 75 do 95 min (suma szacunków z logów, 06 skrócony). Dlatego każdy etap ma tag.', { x: 7.8, y: 4.2, w: 4.9, h: 1.8, fontSize: 20, color: 'E6EAF0', margin: 0, isTextBox: true, valign: 'top' });
    continue;
  }
  throw new Error('nieznany typ ' + s.kind);
}

(async () => {
  console.table(PT);
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('zapisano', OUT, 'slajdów', D.slides.length, 'suma', D.total);
})();
