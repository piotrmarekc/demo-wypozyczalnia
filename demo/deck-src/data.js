// Jedno źródło prawdy dla decku i scenariusza. Fakty wyłącznie z demo/stages/*.md, README.md, demo-seed.md.
const SHOTS = 'C:/Claude/demo-wypozyczalnia/demo/screenshots/';
const LOCAL = __dirname.replace(/\\/g, '/') + '/';

const slides = [
  {
    id: 'tytul', stage: 'wstep', min: 0.5, kind: 'title',
    title: 'Wypożyczalnia sprzętu zbudowana skillami /PMC',
    subtitle: 'Jedna reguła biznesowa przeprowadzona od pomysłu do testu współbieżności',
    rule: 'Ten sam egzemplarz nie może mieć dwóch aktywnych wypożyczeń o nakładających się terminach. Zakresy [od, do). Konflikt kończy się odmową 409, także przy dwóch równoczesnych żądaniach.',
    stats: [['8', 'wymagań FR'], ['4', 'wycinki pionowe'], ['23', 'testy backendu'], ['3', 'testy e2e']],
    show: 'Slajd tytułowy: problem z Excela i reguła #1, którą śledzimy przez całe demo.',
    talk: 'Problem z seeda klienta: w biurze ok. 150 osób dwie osoby regularnie dostają ten sam projektor na to samo spotkanie, bo Excel nie blokuje konfliktów. Całą aplikację zbudował agent w łańcuchu skilli /PMC, a na pytania skilli odpowiadał jako product owner na podstawie seeda. Przez całą prezentację śledzimy jedną regułę: brak nakładających się aktywnych wypożyczeń, zakresy [od, do), konflikt kończy się 409. Stack: Java 21 i Spring Boot 4.2, Angular 21, PostgreSQL 16.',
    cmd: null, shots: [], fallback: 'git checkout master',
  },
  {
    id: 'lancuch', stage: 'wstep', min: 1, kind: 'chain',
    title: 'Łańcuch skilli: każdy etap to commit i tag',
    chain: [
      ['01-prd', ['/pmc-init', '/pmc-shape', '/pmc-prd']],
      ['02-stack', ['/pmc-tech-stack-selector', '/pmc-bootstrapper', '/pmc-agents-md']],
      ['03-roadmap', ['/pmc-roadmap']],
      ['04-plan', ['/pmc-new', '/pmc-plan', '/pmc-plan-review']],
      ['05-impl', ['/pmc-implement (3 fazy)', '/pmc-impl-review']],
      ['06-tests', ['/pmc-test-plan', '/pmc-tdd', '/pmc-e2e']],
    ],
    takeaway: 'Skille rozmawiają przez pliki w context/, nie przez czat. Etap 07 (skrypty pokazu) jest na master, bez tagu.',
    show: 'Mapa etapów i tagów; zapowiedź, że z każdego tagu można wznowić demo.',
    talk: 'Każdy etap kończy się commitem i tagiem, więc w każdej chwili można przeskoczyć do gotowego stanu. Skille przekazują sobie pracę przez artefakty na dysku: shape-notes.md, prd.md, tech-stack.md, roadmap.md, plan.md, test-plan.md. Etap 07 to skrypty pokazu na żywo, bez skilla, w commicie abf8678 na gałęzi master.',
    cmd: '(przegląd)', shots: [], fallback: 'git checkout master',
  },
  {
    id: 'shape', stage: '01-prd', min: 1.5, kind: 'wide',
    title: 'Shape: runda Sokratesa na każdym wymaganiu',
    cmd: ['/pmc-shape Chcę prostą aplikację do wypożyczania sprzętu firmowego...'],
    bullets: [
      'Skill pyta, product owner odpowiada: 7 faz, 8 FR, 3 historie',
      'Każdy FR musiał przetrwać jeden konkretny kontrargument',
      'FR-003: „współbieżność to przerost” odrzucone, bo to błąd Excela',
    ],
    shots: ['01-shape-notes-sokrates.png'],
    deck: ['01-shape-notes-sokrates-duzy.png'], deckPx: 32, // duży zrzut na slajd (render-duzy.js); notatki dalej wskazują shots
    show: 'Tabela rundy Sokratesa w shape-notes.md, wiersz FR-003.',
    talk: '/pmc-shape jest facylitatorem: każda treść w shape-notes.md pochodzi od product ownera, a opcja „no counter-argument” jest zawsze ostatnia. Najmocniejszy moment to FR-003: kontrargument „równoczesne kliknięcia są rzadkie, współbieżność to przerost” zostaje odrzucony, bo to dokładnie błąd, który dziś robi Excel. Ta decyzja trafia do kryteriów akceptacji US-01 i wróci w testach. Pełny przebieg shape na żywo to wg logu ok. 15 do 20 min, dlatego pokazujemy wynik z tagu.',
    fallback: 'git checkout 01-prd',
  },
  {
    id: 'prd', stage: '01-prd', min: 1, kind: 'wide',
    title: 'PRD: reguła biznesowa w jednym zdaniu',
    cmd: ['/pmc-prd'],
    bullets: [
      'Wejście ocenione 4/4, schemat 10/10 sekcji przed zapisem',
      'Półotwarte [od, do): koniec 10.12 i start 10.12 nie kolidują',
      'Stack odłożony do Forward, PRD opisuje produkt, nie technologię',
    ],
    shots: ['01-prd-reguly-biznesowe.png'],
    deck: ['01-prd-reguly-biznesowe-duzy.png'], deckPx: 32, // duży zrzut na slajd (render-duzy.js); notatki dalej wskazują shots
    show: 'Sekcja Business Logic w prd.md i przykład 10.12/10.12.',
    talk: '/pmc-prd ocenił wejście heurystyką 4/4 i zwalidował 10 sekcji schematu oraz 8 kluczy frontmatter przed zapisem. Skill wykrywa antywzorzec „pusty CRUD”; tu go nie ma, bo półotwarte [od, do) to prawdziwa decyzja domenowa. Java, Postgres i Angular podane przez PO trafiły do Forward: tech-stack, a grep po nazwach technologii w PRD jest pusty.',
    fallback: 'git checkout 01-prd',
  },
  {
    id: 'stack', stage: '02-stack', min: 1, kind: 'side',
    title: 'Stack, scaffold i reguły dla agenta',
    cmd: ['/pmc-tech-stack-selector → /pmc-bootstrapper → /pmc-agents-md'],
    bullets: [
      'Twarde ograniczenie zespołu zapisane jako kontrakt tech-stack.md',
      'PostgreSQL wybrany przez niezmiennik #1 (EXCLUDE USING gist)',
      'AGENTS.md: niezmiennik na samej górze, dla każdego agenta',
    ],
    shots: ['02-tech-stack.png', '02-agents-md-niezmiennik.png'],
    deck: ['02-stack-i-agents-md-duzy.png'], deckPx: 46, // duży zrzut na slajd (render-duzy.js); notatki dalej wskazują shots
    show: 'Frontmatter tech-stack.md i niezmiennik w AGENTS.md; zielone buildy backendu i frontendu.',
    talk: 'Selektor przyjął twarde ograniczenie zespołu, sprawdził je na bramkach jakości dla agentów i zapisał jako maszynowo czytelny kontrakt. Uzasadnienie wyboru PostgreSQL bierze się wprost z niezmiennika #1 z PRD. Szczerze: start.spring.io odrzucił Spring Boot 3.x (HTTP 400, zakres >=4.0.0), więc jest 4.2.0, a Angular CLI 22 wymagał Node 24.15 przy lokalnym 24.14, więc jest Angular 21. Bootstrapper zostawił verification.md z komendami i kodami wyjścia.',
    fallback: 'git checkout 02-stack',
  },
  {
    id: 'roadmap', stage: '03-roadmap', min: 1, kind: 'side',
    title: 'Roadmapa: graf wycinków i North Star',
    cmd: ['/pmc-roadmap'],
    bullets: [
      '4 wycinki pionowe, 0 foundations, pokrycie PRD 8/8 FR',
      'Graf, nie kalendarz: kolejność z Prerequisites, bez dat',
      'North Star S-01: lista, wypożyczenie i odmowa 409 w UI',
    ],
    shots: ['03-roadmap-slices.png'],
    deck: ['03-roadmap-slices-duzy.png'], deckPx: 46, // duży zrzut na slajd (render-duzy.js); notatki dalej wskazują shots
    show: 'Sekcje North star, At a glance i Streams w roadmap.md.',
    talk: 'Skill sam zbadał punkt bazowy w kodzie i zadał tylko 3 pytania kotwiczące: cel (quality), gwiazdę przewodnią (S-01) i główne ryzyko (none), każde z rekomendacją opartą na cytacie z PRD. W roadmapie nie ma żadnej daty ani estymacji; kolejność wynika z Prerequisites, a S-04 może iść równolegle z S-02 i S-03. S-01 to wątek „dwie osoby, ten sam projektor” i jest jedynym wycinkiem w stanie ready.',
    fallback: 'git checkout 03-roadmap',
  },
  {
    id: 'plan', stage: '04-plan', min: 1, kind: 'side',
    title: 'Change i plan: fazy zakończone komendą',
    cmd: ['/pmc-new wypozyczenie-z-odmowa-konfliktu', '/pmc-plan wypozyczenie-z-odmowa-konfliktu'],
    bullets: [
      '6 pytań, każde z rekomendacją i kompromisem',
      '3 fazy, 12 kroków Progress, każdy z komendą sprawdzającą',
      'Test współbieżności jawnie odłożony do etapu 06',
    ],
    shots: ['04-plan-fazy.png'],
    deck: ['04-plan-fazy-duzy.png'], deckPx: 46, // duży zrzut na slajd (render-duzy.js); notatki dalej wskazują shots
    show: 'plan-brief.md (fazy) i sekcja Progress w plan.md.',
    talk: 'Change to folder, nie ticket: wszystko o zmianie leży w context/changes/wypozyczenie-z-odmowa-konfliktu/, a ID przyszło z roadmapy. /pmc-plan zadał 6 pytań (m.in. dane startowe w migracji V2, nagłówek X-User-Id, ProblemDetail z polskim komunikatem, granica 14 dni); o podejście nie pytał, bo jedno było wyraźnie najlepsze. Każdy z 12 kroków Progress kończy się konkretną komendą, a odstępstwo od AGENTS.md jest nazwane w sekcji „What We\'re NOT Doing”.',
    fallback: 'git checkout 04-plan',
  },
  {
    id: 'planreview', stage: '04-plan', min: 1.5, kind: 'side',
    title: 'Przegląd planu łapie scope creep przed kodem',
    cmd: ['/pmc-plan-review wypozyczenie-z-odmowa-konfliktu'],
    bullets: [
      'REVISE → SOUND: 0 krytycznych, 3 ostrzeżenia, 2 obserwacje',
      'F1: bez kotwicy archiwizacja zamknęłaby S-01 bez dowodu',
      'F5: kolumna created_at bez konsumenta usunięta',
    ],
    shots: ['04-plan-review-werdykt.png'],
    deck: ['04-plan-review-werdykt-duzy.png'], deckPx: 46, // duży zrzut na slajd (render-duzy.js); notatki dalej wskazują shots
    show: 'Werdykt i ustalenia F1 oraz F5 w plan-review.md.',
    talk: 'Przegląd planu łapie problemy, zanim powstanie kod. F1: po implementacji /pmc-archive zamknąłby S-01 jako done bez dowodu głównego kryterium sukcesu, więc warunek zamknięcia trafił do change.md i roadmapy. F2: jednodniowe wypożyczenie od 10.12 do 10.12 dawało 400, więc pola w UI dostały etykiety. F5: kolumna created_at bez konsumenta to scope creep w miniaturze.',
    note: 'Uczciwie: plan i przegląd pisał ten sam agent, a F1 i usunięcie kolumny role podsunął wcześniej doradca, więc to nie jest niezależne potwierdzenie.',
    fallback: 'git checkout 04-plan',
  },
  {
    id: 'implement', stage: '05-impl', min: 1.5, kind: 'side',
    title: 'Implementacja fazami z kontrolą uszkodzenia',
    cmd: ['/pmc-implement wypozyczenie-z-odmowa-konfliktu phase 1'],
    bullets: [
      'Bramki z planu, commit, SHA wraca do wiersza Progress',
      'Break-check: agent psuje kod, test musi zczerwienieć',
      'Odmowę egzekwuje baza; w Javie nie ma if (overlaps)',
    ],
    shots: ['05-migracja-v1-exclude.png'],
    deck: ['05-migracja-v1-exclude-duzy.png'], deckPx: 46, // duży zrzut na slajd (render-duzy.js); notatki dalej wskazują shots
    show: 'Migracja V1 z EXCLUDE USING gist i plan.md z 12 wierszami [x] i SHA.',
    talk: '/pmc-implement czyta sekcję Progress: pierwszy niezaznaczony krok to następny krok. Trzy fazy, trzy commity (7b2266f, df38485, 1a2de4b), bramki 7/7, 14/14, 22/22 i 2/2. Break-check: agent odwrócił predykat ograniczenia na IS NOT NULL i zamienił 409 na 400, testy zczerwieniały, pliki wróciły przez git checkout. Odmowa przychodzi z bazy już od fazy 1; serwis tylko tłumaczy SQLState 23P01 na 409.',
    note: 'Pełny etap na żywo to ok. 22 do 27 min, więc fazy 2 i 3 pokazujemy z tagu.',
    fallback: 'git checkout 05-impl',
  },
  {
    id: 'implreview', stage: '05-impl', min: 1, kind: 'side',
    title: 'Przegląd implementacji: kod kontra plan',
    cmd: ['/pmc-impl-review wypozyczenie-z-odmowa-konfliktu'],
    bullets: [
      'APPROVED: 0 krytycznych, 2 ostrzeżenia, 3 obserwacje',
      'F2 naprawione od ręki: lista odświeża się po 409',
      'Samoprzegląd: ten sam agent pisał i oceniał kod',
    ],
    shots: ['05-impl-review-i-testy.png'],
    deck: ['05-impl-review-i-testy-duzy.png'], deckPx: 46, // duży zrzut na slajd (render-duzy.js); notatki dalej wskazują shots
    show: 'Scorecard 6 wymiarów i ./mvnw verify: 22 testy, BUILD SUCCESS.',
    talk: 'Przegląd porównuje kod z planem, nie z gustem: scorecard 6 wymiarów, Plan Adherence PASS, bo każdy plik z Changes Required jest w diffie. Triage to decyzje: F2 naprawione od razu (pracownik nie może widzieć „Dostępny” obok odmowy), F3 do F5 pominięte z powodem, F1 przyjęte z listą kroków dla człowieka. Bez subagentów był to samoprzegląd, a kroki ręczne odhaczył agent. S-01 zostaje in-progress, bo warunek zamknięcia czeka na etap 06.',
    fallback: 'git checkout 05-impl',
  },
  {
    id: 'ryzyka', stage: '06-tests', min: 1, kind: 'risks',
    title: 'Plan testów: mapa ryzyk zamiast procentu pokrycia',
    cmd: ['/pmc-test-plan'],
    risks: [
      ['1', 'Dwie osoby wypożyczają ten sam egzemplarz w tej samej chwili i obie dostają potwierdzenie', 'High', 'High'],
      ['2', 'Odmowa niewidoczna w UI albo „Dostępny” obok konfliktu', 'High', 'Medium'],
      ['3', 'Źle policzona granica [od, do)', 'Medium', 'Medium'],
      ['4', 'Obejście walidacji bezpośrednim POST (nadużycie)', 'Medium', 'Medium'],
      ['5', 'Zwrot nie zwalnia terminu (S-02)', 'High', 'Medium'],
      ['6', 'Przeterminowane liczone źle (S-03)', 'Medium', 'Low'],
    ],
    bullets: [
      'Metryką jest pokrycie ryzyka, nie linii',
      'Ryzyko #1 to zdanie z wizji PRD',
    ],
    shots: [],
    show: 'Sekcja 2 w context/foundation/test-plan.md: 6 ryzyk z oceną wpływu i prawdopodobieństwa.',
    talk: '/pmc-test-plan zaczyna od scenariuszy awarii biznesowej z oceną wpływu i prawdopodobieństwa, a nie od listy klas do pokrycia. Wywiad miał 5 pytań; pierwsza odpowiedź PO to dokładnie zdanie z wizji PRD: dwie osoby dostają ten sam projektor, zwłaszcza gdy klikną w tej samej chwili. Challenger odrzucił m.in. „brak testu każdego endpointu”, bo to pokrycie, a nie scenariusz. Ryzyka 5 i 6 dotyczą przyszłych wycinków S-02 i S-03.',
    fallback: 'git checkout 06-tests',
  },
  {
    id: 'tdd', stage: '06-tests', min: 2, kind: 'tdd',
    title: 'Test współbieżności: dowód czerwonego',
    cmd: ['/pmc-tdd → ./mvnw -q test -Dtest=ConcurrentLoanTests'],
    variants: [
      ['A. Bez ograniczenia w bazie', 'czerwony 9/10', '{201=10}'],
      ['B. A + „sprawdź, potem zapisz” w Javie', 'zielony 10/10', '{201=10}'],
      ['C. Kod z tagu 05-impl bez zmian', 'zielony', '{500=9, 201=1}'],
    ],
    bullets: [
      '10 równoczesnych POST: oczekiwane jedno 201, reszta 409',
      'B: testy API zielone, a w bazie 10 wypożyczeń',
      'C: prawdziwy błąd; poprawka FOR UPDATE, 8/8 zielono',
    ],
    shots: [],
    show: 'ConcurrentLoanTests na żywo w wariancie A (migracja testowa V3 usuwa loan_no_overlap), wynik {201=10}.',
    talk: 'Problem wyroczni: test sekwencyjny, którego oczekiwanie pasuje do kodu, potwierdza błąd. W wariancie B wszystkie testy API są zielone, a do bazy trafia 10 wypożyczeń tego samego sprzętu; widzą to tylko test schematu i test współbieżności, a wyrocznią jest PRD: „co najwyżej jedno”. Wariant C to bonus: na niezmienionym kodzie z 05-impl wynik {500=9, 201=1}, bo PostgreSQL wykrywał zakleszczenia; nie złapał tego przegląd planu, break-checki ani przegląd implementacji. Pierwsza poprawka (ponawianie) była niestabilna w 2 z 6 przebiegów, blokada wiersza SELECT FOR UPDATE dała 8/8.',
    note: 'Uczciwie: /pmc-tdd odmówił, bo implementacja już istniała; to test charakteryzujący z wymuszonym czerwonym.',
    fallback: 'git checkout 06-tests',
  },
  {
    id: 'e2e', stage: '06-tests', min: 1, kind: 'side',
    title: 'E2E tylko tam, gdzie ryzyko żyje w UI',
    cmd: ['/pmc-e2e → npx playwright test'],
    bullets: [
      '3 testy, nie 30: ryzyka #2 i #3 widziane w przeglądarce',
      'Wyścig: Jan widzi „Dostępny”, Anna wypożycza, Jan dostaje 409',
      'getByRole, sprzątanie sprawdzane asercją',
    ],
    shots: ['06-e2e-konflikt-409.png'], local: ['ui-06-e2e-konflikt-409.png'],
    show: 'npx playwright test: 3 passed; zrzut 06-e2e-konflikt-409.png.',
    talk: 'E2E tylko tam, gdzie ryzyko przechodzi przez UI, proxy, API i bazę: 3 testy. Test (b) odtwarza prawdziwy wyścig: Jan widzi „Dostępny”, w tym czasie Anna wypożycza przez API, Jan klika i dostaje alert z treścią 409, a wiersz przełącza się na „Zajęty”. Celowe uszkodzenia: usunięcie odświeżenia listy po 409 czerwieni (b), zakres [] zamiast [) czerwieni (c). Po etapie: 23 testy backendu zielone, 3 e2e passed.',
    fallback: 'git checkout 06-tests',
  },
  {
    id: 'live', stage: 'live', min: 2, kind: 'live',
    title: 'Pokaz na żywo: http://localhost:8080',
    cmd: ['.\\start-demo.ps1', '.\\reset-demo.ps1', '.\\stop-demo.ps1'],
    steps: [
      'Anna Kowalska, Od J, Do J+3, Laptop Dell #1: Wypożycz → zielony komunikat',
      'Jan Nowak, Od J+1, Do J+4: „Zajęty”, Wypożycz → 409, czerwona odmowa',
      'Jan, Od J+3 (dzień zwrotu Anny), Do J+5: „Dostępny”, wypożyczenie się udaje',
    ],
    shots: ['05-konflikt-409.png'], local: ['ui-05-konflikt.png'],
    show: 'Działająca aplikacja: wypożyczenie, odmowa 409, termin stykający się.',
    talk: 'Jedna komenda, jeden port: Spring Boot serwuje zbudowany frontend i API pod http://localhost:8080. Pełna forma komend: powershell -ExecutionPolicy Bypass -File .\\start-demo.ps1 (tak samo reset-demo.ps1 i stop-demo.ps1). Mocniejsza wersja kroku 2: otwórz okno Jana z terminem J+1..J+4, zanim Anna kliknie; Jan widzi „Dostępny” i i tak dostaje odmowę, bo wymusza ją ograniczenie w bazie. Pierwszy start trwa 1 do 2 min (build), kolejne ok. 20 s, więc uruchom przed prezentacją i zrób reset.',
    note: 'Zrzut pochodzi z etapu 05 (projektor), scenariusz używa laptopa Dell #1.',
    fallback: 'git checkout master (skrypty są w abf8678, bez tagu); gdy przeglądarka zawiedzie: funkcja Wypozycz z README (201, 409, 201)',
  },
  {
    id: 'wnioski', stage: 'koniec', min: 1, kind: 'lessons',
    title: 'Wnioski: co dało /PMC i co wymagało obejść',
    good: [
      'Artefakt na dysku jako interfejs: PRD, stack, roadmapa, plan, testy',
      'Dług i scope creep złapane w planie, przed kodem',
      'Test współbieżności znalazł błąd, którego nie widziały przeglądy',
    ],
    bad: [
      'Boot 4.2 zamiast 3.x, Angular 21 zamiast 22 (Node 24.14)',
      'Luki w seedzie: nazwa, czas MVP, CI, wielkość zespołu',
      'Bez subagentów: samoprzeglądy, pytania odtworzone po fakcie',
    ],
    shots: [],
    show: 'Bilans: korzyści i obejścia zapisane w logach etapów.',
    talk: 'Metodyka nie zakłada, że wszystko pójdzie gładko, zakłada, że wszystko będzie zapisane: każde odstępstwo ma wpis w sekcji „Problemy i obejścia” logu etapu. Największą wartość dały dwie bramki: przegląd planu przed kodem i test współbieżności po kodzie. Słabości tego przebiegu: brak subagentów i interaktywnych pytań, więc przeglądy są samoprzeglądami, a /pmc-tdd odmówił, bo kod już istniał; na żywo w świeżej sesji przeglądy wypadną mocniej. Do domknięcia: blokada FOR UPDATE nie przeszła ponownego /pmc-impl-review, potem /pmc-archive.',
    cmd: null, fallback: 'brak (slajd bez demo)',
  },
  {
    id: 'czas', stage: 'koniec', min: 0.5, kind: 'summary',
    title: 'Podsumowanie czasu',
    shots: [],
    show: 'Tabela etap → minuty i suma.',
    talk: 'Uruchomienie wszystkich skilli na żywo zajęłoby ok. 75 do 95 min (suma szacunków z logów, etap 06 w wersji skróconej), dlatego każdy etap ma tag, a na żywo pokazujemy tylko wybrane komendy i wyniki. Każdy log etapu ma listę „Niezależna weryfikacja” do samodzielnego sprawdzenia.',
    cmd: null, fallback: 'brak (slajd bez demo)',
  },
];

const STAGE_ROWS = [
  ['Wstęp i łańcuch skilli', ['wstep']],
  ['01-prd', ['01-prd']],
  ['02-stack', ['02-stack']],
  ['03-roadmap', ['03-roadmap']],
  ['04-plan', ['04-plan']],
  ['05-impl', ['05-impl']],
  ['06-tests', ['06-tests']],
  ['Pokaz na żywo', ['live']],
  ['Wnioski i podsumowanie', ['koniec']],
];
function stageTable() {
  return STAGE_ROWS.map(([label, keys]) => [label, slides.filter(s => keys.includes(s.stage)).reduce((a, s) => a + s.min, 0)]);
}
const total = slides.reduce((a, s) => a + s.min, 0);
function fmt(n) { return String(n); }
function notes(s) {
  const shots = s.shots.length ? s.shots.map(f => 'demo/screenshots/' + f).join(', ') : 'brak';
  return `Czas: ${fmt(s.min)} min\n\nOmówienie: ${s.talk}${s.note ? '\n\nUwaga: ' + s.note : ''}\n\nCo pokazać: ${s.show}\nZrzut: ${shots}\nPunkt awaryjny: ${s.fallback}`;
}
module.exports = { slides, stageTable, total, fmt, notes, SHOTS, LOCAL };
