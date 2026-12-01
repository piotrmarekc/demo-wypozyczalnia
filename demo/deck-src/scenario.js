// Generuje demo/scenariusz-demo.md z tych samych danych co deck.
const fs = require('fs');
const D = require('./data');
const OUT = 'C:/Claude/demo-wypozyczalnia/demo/scenariusz-demo.md';

function mmss(min) { const s = Math.round(min * 60); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function cmdText(s) {
  if (s.kind === 'live') return s.cmd.map(c => '`' + c + '`').join(', ');
  if (!s.cmd || s.cmd === '(przegląd)') return '(brak, slajd przeglądowy)';
  return s.cmd.map(c => '`' + c + '`').join(', ');
}

function sentences(x) { return x.replace(/\b(ok|m\.in|np|wg)\./g, '$1§').split(/[.!?](?=\s+[A-ZĄĆĘŁŃÓŚŹŻ/„])/).filter(z => z.trim()).length; }
D.slides.forEach((s, i) => { const n = sentences(s.talk); if (n < 2 || n > 4) throw new Error(`slajd ${i + 1}: omówienie ma ${n} zdań`); });
let t = 0;
const L = [];
L.push('# Scenariusz demo: Wypożyczalnia sprzętu zbudowana skillami /PMC');
L.push('');
L.push(`Prezentacja: \`C:\\Claude\\PMC skills\\Demo-wypozyczalnia-PMC-budowa-krok-po-kroku.pptx\` (${D.slides.length} slajdów, ${D.fmt(D.total)} min). Źródła faktów: \`demo/stages/01-prd.md\` … \`07-na-zywo.md\`, \`README.md\`, \`demo/demo-seed.md\`.`);
L.push('');
L.push('## Przed prezentacją');
L.push('');
L.push('1. Docker Desktop włączony, porty 8080 i 5432 wolne.');
L.push('2. `powershell -ExecutionPolicy Bypass -File .\\start-demo.ps1` (pierwszy start ok. 1 do 2 min przez build, kolejne ok. 20 s), potem `.\\reset-demo.ps1`.');
L.push('3. Repo na gałęzi `master` (commit `abf8678` lub nowszy: tylko tam są skrypty pokazu). Tagi etapów: `01-prd`, `02-stack`, `03-roadmap`, `04-plan`, `05-impl`, `06-tests`.');
L.push('4. Punkt awaryjny `git checkout <tag>` przełącza repo na stan etapu. **Po każdym takim przełączeniu wróć przed pokazem na żywo: `git checkout master`.** Gdy backend demo działa, najpierw `.\\stop-demo.ps1`.');
L.push('');
L.push('## Przebieg minuta po minucie');
L.push('');
L.push('| Start | Czas | Slajd | Komenda | Punkt awaryjny |');
L.push('|---|---|---|---|---|');
let tt = 0;
D.slides.forEach((s, i) => {
  L.push(`| ${mmss(tt)} | ${D.fmt(s.min)} min | ${i + 1}. ${s.title} | ${cmdText(s)} | ${s.fallback.startsWith('git') ? '`' + s.fallback.split(' (')[0].split(';')[0] + '`' : s.fallback} |`);
  tt += s.min;
});
L.push(`| ${mmss(tt)} | | koniec | | |`);
L.push('');
D.slides.forEach((s, i) => {
  L.push(`### ${mmss(t)} · Slajd ${i + 1}: ${s.title}`);
  L.push('');
  L.push(`- **Czas:** ${D.fmt(s.min)} min (start ${mmss(t)}, koniec ${mmss(t + s.min)})`);
  L.push(`- **Komenda:** ${cmdText(s)}`);
  L.push(`- **Co pokazać:** ${s.show}`);
  L.push(`- **Omówienie:** ${s.talk}`);
  if (s.note) L.push(`- **Uwaga:** ${s.note}`);
  L.push(`- **Zrzut:** ${s.shots.length ? s.shots.map(f => '`demo/screenshots/' + f + '`').join(', ') : 'brak (slajd z tabelą lub tekstem)'}`);
  L.push(`- **Punkt awaryjny:** ${s.fallback.replace(/(git checkout [\w-]+)/g, '`$1`')}`);
  L.push('');
  t += s.min;
});
const live = D.slides.find(s => s.kind === 'live');
L.push('## Pokaz na żywo (szczegóły)');
L.push('');
L.push('Wszystko działa pod jednym adresem **http://localhost:8080**: Spring Boot serwuje zbudowany frontend i API pod `/api`.');
L.push('');
L.push('```powershell');
L.push('powershell -ExecutionPolicy Bypass -File .\\start-demo.ps1   # baza, build (jeśli trzeba), backend, przeglądarka');
L.push('powershell -ExecutionPolicy Bypass -File .\\reset-demo.ps1   # usuwa wszystkie wypożyczenia, demo od zera (bez restartu)');
L.push('powershell -ExecutionPolicy Bypass -File .\\stop-demo.ps1    # zatrzymuje backend i bazę');
L.push('```');
L.push('');
L.push('Klikanie (ok. 2 min, J = jutro), przed pokazem `.\\reset-demo.ps1`:');
L.push('');
live.steps.forEach((st, i) => L.push(`${i + 1}. ${st}`));
L.push('4. Po pokazie: `.\\reset-demo.ps1`.');
L.push('');
L.push('Mocniejsza wersja kroku 2: otwórz okno Jana z terminem J+1..J+4, zanim Anna kliknie **Wypożycz**. Jan widzi „Dostępny”, klika po Annie i i tak dostaje czerwoną odmowę, bo wymusza ją ograniczenie `EXCLUDE USING gist` w bazie.');
L.push('');
L.push('Zapas, gdy przeglądarka zawiedzie (funkcja `Wypozycz` z `README.md`): `Wypozycz 1 1 4` → 201, `Wypozycz 2 2 5` → 409, `Wypozycz 2 4 6` → 201.');
L.push('');
L.push('Troubleshooting: zajęty port 8080 → `netstat -ano | findstr :8080`; stary frontend → `.\\stop-demo.ps1`, potem `.\\start-demo.ps1 -Rebuild`; baza nie działa → `.\\reset-demo.ps1 -Full`.');
L.push('');
L.push('## Suma czasu');
L.push('');
L.push('| Etap | Minuty |');
L.push('|---|---|');
D.stageTable().forEach(([l, m]) => L.push(`| ${l} | ${D.fmt(m)} |`));
L.push(`| **Suma** | **${D.fmt(D.total)}** |`);
L.push('');
L.push('Uruchomienie wszystkich skilli na żywo zajęłoby ok. 75 do 95 min, licząc sumę szacunków z logów (01: 15 do 25, 02: 12, 03: 5 do 7, 04: 11 do 14, 05: 22 do 27, 06: ok. 10 w wersji skróconej). Dlatego każdy etap ma tag, a na prezentacji pokazujemy wyniki.');
L.push('');
const md = L.join('\n');
if (/[\u2013\u2014]/.test(md)) { throw new Error('myślnik w scenariuszu'); }
fs.writeFileSync(OUT, md, 'utf8');
console.log('zapisano', OUT, 'suma', D.total);
