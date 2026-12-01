d=open('data.js',encoding='utf-8').read()
moves=[
 (" Uczciwie: plan i przegląd pisał ten sam agent, a F1 i usunięcie kolumny role podsunął wcześniej doradca, więc to nie jest niezależne potwierdzenie.',", "',\n    note: 'Uczciwie: plan i przegląd pisał ten sam agent, a F1 i usunięcie kolumny role podsunął wcześniej doradca, więc to nie jest niezależne potwierdzenie.',"),
 (" Pełny etap na żywo to ok. 22 do 27 min, więc fazy 2 i 3 pokazujemy z tagu.',", "',\n    note: 'Pełny etap na żywo to ok. 22 do 27 min, więc fazy 2 i 3 pokazujemy z tagu.',"),
 (" Uczciwie: /pmc-tdd odmówił, bo implementacja już istniała; to test charakteryzujący z wymuszonym czerwonym.',", "',\n    note: 'Uczciwie: /pmc-tdd odmówił, bo implementacja już istniała; to test charakteryzujący z wymuszonym czerwonym.',"),
 (" Zrzut pochodzi z etapu 05 (projektor), scenariusz używa laptopa Dell #1.',", "',\n    note: 'Zrzut pochodzi z etapu 05 (projektor), scenariusz używa laptopa Dell #1.',"),
 ("blokada SELECT ... FOR UPDATE dała 8/8", "blokada wiersza SELECT FOR UPDATE dała 8/8"),
 ("talk: 'Pełne uruchomienie wszystkich skilli na żywo zajęłoby wg logów ok. 75 do 95 min,", "talk: 'Uruchomienie wszystkich skilli na żywo zajęłoby ok. 75 do 95 min (suma szacunków z logów, etap 06 w wersji skróconej),"),
]
for a,b in moves:
    assert d.count(a)==1, a[:50]
    d=d.replace(a,b)
open('data.js','w',encoding='utf-8').write(d)
b=open('build.js',encoding='utf-8').read()
a="'Pełne uruchomienie skilli na żywo: ok. 75 do 95 min według logów. Dlatego każdy etap ma tag, a pokazujemy wyniki.'"
assert b.count(a)==1
b=b.replace(a,"'Wszystkie skille na żywo: ok. 75 do 95 min (suma szacunków z logów, 06 skrócony). Dlatego każdy etap ma tag.'")
open('build.js','w',encoding='utf-8').write(b)
s=open('scenario.js',encoding='utf-8').read()
a1="  L.push(`- **Omówienie:** ${s.talk}`);"
a2="let t = 0;"
a3="L.push('Pełne uruchomienie wszystkich skilli na żywo zajęłoby według logów ok. 75 do 95 min (01:"
for a in (a1,a2,a3): assert s.count(a)==1, a
s=s.replace(a1, a1+"\n  if (s.note) L.push(`- **Uwaga:** ${s.note}`);")
s=s.replace(a2, r"""function sentences(x) { return x.replace(/\b(ok|m\.in|np|wg)\./g, '$1§').split(/[.!?](?=\s+[A-ZĄĆĘŁŃÓŚŹŻ/„])/).filter(z => z.trim()).length; }
D.slides.forEach((s, i) => { const n = sentences(s.talk); if (n < 2 || n > 4) throw new Error(`slajd ${i + 1}: omówienie ma ${n} zdań`); });
let t = 0;""")
s=s.replace(a3, "L.push('Uruchomienie wszystkich skilli na żywo zajęłoby ok. 75 do 95 min, licząc sumę szacunków z logów (01:")
open('scenario.js','w',encoding='utf-8').write(s)
print('ok')
