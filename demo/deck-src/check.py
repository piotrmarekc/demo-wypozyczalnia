"""Sprawdza kryterium odbioru decku."""
import re, sys
from pptx import Presentation
from pptx.util import Pt

path = sys.argv[1]
p = Presentation(path)
n = len(p.slides)
errs = []
total = 0.0
stages = {s: False for s in ['01-prd', '02-stack', '03-roadmap', '04-plan', '05-impl', '06-tests']}
DASH = re.compile('[–—]')

def texts(shape):
    if shape.has_text_frame:
        for para in shape.text_frame.paragraphs:
            for r in para.runs:
                yield r
    if getattr(shape, 'has_table', False) and shape.has_table:
        for row in shape.table.rows:
            for c in row.cells:
                for para in c.text_frame.paragraphs:
                    for r in para.runs:
                        yield r

rows = []
for i, s in enumerate(p.slides, 1):
    nt = s.notes_slide.notes_text_frame.text if s.has_notes_slide else ''
    m = re.findall(r'Czas: (\d+(?:\.\d+)?) min', nt)
    if len(m) != 1:
        errs.append(f'slajd {i}: Czas w notatkach {m}')
    t = float(m[0]) if m else 0
    total += t
    if DASH.search(nt):
        errs.append(f'slajd {i}: myślnik w notatkach')
    has_pic = any(sh.shape_type == 13 for sh in s.shapes)
    cmd = False
    alltxt = []
    badge = None
    for sh in s.shapes:
        for r in texts(sh):
            alltxt.append(r.text)
            if DASH.search(r.text):
                errs.append(f'slajd {i}: myślnik w treści: {r.text[:40]}')
            if r.font.size is not None and r.font.size < Pt(18):
                errs.append(f'slajd {i}: font {r.font.size.pt} pt: {r.text[:30]}')
            if r.text.strip().startswith('/pmc-') and r.font.name == 'Courier New':
                cmd = True
            if r.text in stages:
                badge = r.text
    bullets = 0
    title = s.shapes.title.text if s.shapes.title else '?'
    if badge and cmd and has_pic and len(nt) > 100:
        stages[badge] = True
    rows.append((i, t, title))

for st, ok in stages.items():
    if not ok:
        errs.append(f'etap {st} bez slajdu z komendą, zrzutem i notatkami')
# ostatni slajd: suma w tabeli
last = p.slides[-1]
tbl = [sh for sh in last.shapes if sh.has_table]
if not tbl:
    errs.append('ostatni slajd bez tabeli')
else:
    cells = [[c.text for c in r.cells] for r in tbl[0].table.rows]
    body = cells[1:-1]
    s_tab = sum(float(r[1]) for r in body)
    if abs(s_tab - total) > 1e-9 or abs(float(cells[-1][1]) - total) > 1e-9:
        errs.append(f'tabela {s_tab} / {cells[-1][1]} != notatki {total}')
if not 14 <= n <= 18:
    errs.append(f'liczba slajdów {n}')
if not 15 <= total <= 20:
    errs.append(f'suma {total}')
for r in rows:
    print(f'{r[0]:2d}  {r[1]:>4}  {r[2]}')
print('slajdów', n, 'suma', total)
print('BŁĘDY:' if errs else 'OK, kryterium spełnione', *errs, sep='\n  ')
sys.exit(1 if errs else 0)
