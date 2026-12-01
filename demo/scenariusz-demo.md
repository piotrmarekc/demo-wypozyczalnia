# Scenariusz demo: Wypożyczalnia sprzętu zbudowana skillami /PMC

Prezentacja: `C:\Claude\PMC skills\Demo-wypozyczalnia-PMC-budowa-krok-po-kroku.pptx` (16 slajdów, 18.5 min). Źródła faktów: `demo/stages/01-prd.md` … `07-na-zywo.md`, `README.md`, `demo/demo-seed.md`.

## Przed prezentacją

1. Docker Desktop włączony, porty 8080 i 5432 wolne.
2. `powershell -ExecutionPolicy Bypass -File .\start-demo.ps1` (pierwszy start ok. 1 do 2 min przez build, kolejne ok. 20 s), potem `.\reset-demo.ps1`.
3. Repo na gałęzi `master` (commit `abf8678` lub nowszy: tylko tam są skrypty pokazu). Tagi etapów: `01-prd`, `02-stack`, `03-roadmap`, `04-plan`, `05-impl`, `06-tests`.
4. Punkt awaryjny `git checkout <tag>` przełącza repo na stan etapu. **Po każdym takim przełączeniu wróć przed pokazem na żywo: `git checkout master`.** Gdy backend demo działa, najpierw `.\stop-demo.ps1`.

## Przebieg minuta po minucie

| Start | Czas | Slajd | Komenda | Punkt awaryjny |
|---|---|---|---|---|
| 0:00 | 0.5 min | 1. Wypożyczalnia sprzętu zbudowana skillami /PMC | (brak, slajd przeglądowy) | `git checkout master` |
| 0:30 | 1 min | 2. Łańcuch skilli: każdy etap to commit i tag | (brak, slajd przeglądowy) | `git checkout master` |
| 1:30 | 1.5 min | 3. Shape: runda Sokratesa na każdym wymaganiu | `/pmc-shape Chcę prostą aplikację do wypożyczania sprzętu firmowego...` | `git checkout 01-prd` |
| 3:00 | 1 min | 4. PRD: reguła biznesowa w jednym zdaniu | `/pmc-prd` | `git checkout 01-prd` |
| 4:00 | 1 min | 5. Stack, scaffold i reguły dla agenta | `/pmc-tech-stack-selector → /pmc-bootstrapper → /pmc-agents-md` | `git checkout 02-stack` |
| 5:00 | 1 min | 6. Roadmapa: graf wycinków i North Star | `/pmc-roadmap` | `git checkout 03-roadmap` |
| 6:00 | 1 min | 7. Change i plan: fazy zakończone komendą | `/pmc-new wypozyczenie-z-odmowa-konfliktu`, `/pmc-plan wypozyczenie-z-odmowa-konfliktu` | `git checkout 04-plan` |
| 7:00 | 1.5 min | 8. Przegląd planu łapie scope creep przed kodem | `/pmc-plan-review wypozyczenie-z-odmowa-konfliktu` | `git checkout 04-plan` |
| 8:30 | 1.5 min | 9. Implementacja fazami z kontrolą uszkodzenia | `/pmc-implement wypozyczenie-z-odmowa-konfliktu phase 1` | `git checkout 05-impl` |
| 10:00 | 1 min | 10. Przegląd implementacji: kod kontra plan | `/pmc-impl-review wypozyczenie-z-odmowa-konfliktu` | `git checkout 05-impl` |
| 11:00 | 1 min | 11. Plan testów: mapa ryzyk zamiast procentu pokrycia | `/pmc-test-plan` | `git checkout 06-tests` |
| 12:00 | 2 min | 12. Test współbieżności: dowód czerwonego | `/pmc-tdd → ./mvnw -q test -Dtest=ConcurrentLoanTests` | `git checkout 06-tests` |
| 14:00 | 1 min | 13. E2E tylko tam, gdzie ryzyko żyje w UI | `/pmc-e2e → npx playwright test` | `git checkout 06-tests` |
| 15:00 | 2 min | 14. Pokaz na żywo: http://localhost:8080 | `.\start-demo.ps1`, `.\reset-demo.ps1`, `.\stop-demo.ps1` | `git checkout master` |
| 17:00 | 1 min | 15. Wnioski: co dało /PMC i co wymagało obejść | (brak, slajd przeglądowy) | brak (slajd bez demo) |
| 18:00 | 0.5 min | 16. Podsumowanie czasu | (brak, slajd przeglądowy) | brak (slajd bez demo) |
| 18:30 | | koniec | | |

### 0:00 · Slajd 1: Wypożyczalnia sprzętu zbudowana skillami /PMC

- **Czas:** 0.5 min (start 0:00, koniec 0:30)
- **Komenda:** (brak, slajd przeglądowy)
- **Co pokazać:** Slajd tytułowy: problem z Excela i reguła #1, którą śledzimy przez całe demo.
- **Omówienie:** Problem z seeda klienta: w biurze ok. 150 osób dwie osoby regularnie dostają ten sam projektor na to samo spotkanie, bo Excel nie blokuje konfliktów. Całą aplikację zbudował agent w łańcuchu skilli /PMC, a na pytania skilli odpowiadał jako product owner na podstawie seeda. Przez całą prezentację śledzimy jedną regułę: brak nakładających się aktywnych wypożyczeń, zakresy [od, do), konflikt kończy się 409. Stack: Java 21 i Spring Boot 4.2, Angular 21, PostgreSQL 16.
- **Zrzut:** brak (slajd z tabelą lub tekstem)
- **Punkt awaryjny:** `git checkout master`

### 0:30 · Slajd 2: Łańcuch skilli: każdy etap to commit i tag

- **Czas:** 1 min (start 0:30, koniec 1:30)
- **Komenda:** (brak, slajd przeglądowy)
- **Co pokazać:** Mapa etapów i tagów; zapowiedź, że z każdego tagu można wznowić demo.
- **Omówienie:** Każdy etap kończy się commitem i tagiem, więc w każdej chwili można przeskoczyć do gotowego stanu. Skille przekazują sobie pracę przez artefakty na dysku: shape-notes.md, prd.md, tech-stack.md, roadmap.md, plan.md, test-plan.md. Etap 07 to skrypty pokazu na żywo, bez skilla, w commicie abf8678 na gałęzi master.
- **Zrzut:** brak (slajd z tabelą lub tekstem)
- **Punkt awaryjny:** `git checkout master`

### 1:30 · Slajd 3: Shape: runda Sokratesa na każdym wymaganiu

- **Czas:** 1.5 min (start 1:30, koniec 3:00)
- **Komenda:** `/pmc-shape Chcę prostą aplikację do wypożyczania sprzętu firmowego...`
- **Co pokazać:** Tabela rundy Sokratesa w shape-notes.md, wiersz FR-003.
- **Omówienie:** /pmc-shape jest facylitatorem: każda treść w shape-notes.md pochodzi od product ownera, a opcja „no counter-argument” jest zawsze ostatnia. Najmocniejszy moment to FR-003: kontrargument „równoczesne kliknięcia są rzadkie, współbieżność to przerost” zostaje odrzucony, bo to dokładnie błąd, który dziś robi Excel. Ta decyzja trafia do kryteriów akceptacji US-01 i wróci w testach. Pełny przebieg shape na żywo to wg logu ok. 15 do 20 min, dlatego pokazujemy wynik z tagu.
- **Zrzut:** `demo/screenshots/01-shape-notes-sokrates.png`
- **Punkt awaryjny:** `git checkout 01-prd`

### 3:00 · Slajd 4: PRD: reguła biznesowa w jednym zdaniu

- **Czas:** 1 min (start 3:00, koniec 4:00)
- **Komenda:** `/pmc-prd`
- **Co pokazać:** Sekcja Business Logic w prd.md i przykład 10.12/10.12.
- **Omówienie:** /pmc-prd ocenił wejście heurystyką 4/4 i zwalidował 10 sekcji schematu oraz 8 kluczy frontmatter przed zapisem. Skill wykrywa antywzorzec „pusty CRUD”; tu go nie ma, bo półotwarte [od, do) to prawdziwa decyzja domenowa. Java, Postgres i Angular podane przez PO trafiły do Forward: tech-stack, a grep po nazwach technologii w PRD jest pusty.
- **Zrzut:** `demo/screenshots/01-prd-reguly-biznesowe.png`
- **Punkt awaryjny:** `git checkout 01-prd`

### 4:00 · Slajd 5: Stack, scaffold i reguły dla agenta

- **Czas:** 1 min (start 4:00, koniec 5:00)
- **Komenda:** `/pmc-tech-stack-selector → /pmc-bootstrapper → /pmc-agents-md`
- **Co pokazać:** Frontmatter tech-stack.md i niezmiennik w AGENTS.md; zielone buildy backendu i frontendu.
- **Omówienie:** Selektor przyjął twarde ograniczenie zespołu, sprawdził je na bramkach jakości dla agentów i zapisał jako maszynowo czytelny kontrakt. Uzasadnienie wyboru PostgreSQL bierze się wprost z niezmiennika #1 z PRD. Szczerze: start.spring.io odrzucił Spring Boot 3.x (HTTP 400, zakres >=4.0.0), więc jest 4.2.0, a Angular CLI 22 wymagał Node 24.15 przy lokalnym 24.14, więc jest Angular 21. Bootstrapper zostawił verification.md z komendami i kodami wyjścia.
- **Zrzut:** `demo/screenshots/02-tech-stack.png`, `demo/screenshots/02-agents-md-niezmiennik.png`
- **Punkt awaryjny:** `git checkout 02-stack`

### 5:00 · Slajd 6: Roadmapa: graf wycinków i North Star

- **Czas:** 1 min (start 5:00, koniec 6:00)
- **Komenda:** `/pmc-roadmap`
- **Co pokazać:** Sekcje North star, At a glance i Streams w roadmap.md.
- **Omówienie:** Skill sam zbadał punkt bazowy w kodzie i zadał tylko 3 pytania kotwiczące: cel (quality), gwiazdę przewodnią (S-01) i główne ryzyko (none), każde z rekomendacją opartą na cytacie z PRD. W roadmapie nie ma żadnej daty ani estymacji; kolejność wynika z Prerequisites, a S-04 może iść równolegle z S-02 i S-03. S-01 to wątek „dwie osoby, ten sam projektor” i jest jedynym wycinkiem w stanie ready.
- **Zrzut:** `demo/screenshots/03-roadmap-slices.png`
- **Punkt awaryjny:** `git checkout 03-roadmap`

### 6:00 · Slajd 7: Change i plan: fazy zakończone komendą

- **Czas:** 1 min (start 6:00, koniec 7:00)
- **Komenda:** `/pmc-new wypozyczenie-z-odmowa-konfliktu`, `/pmc-plan wypozyczenie-z-odmowa-konfliktu`
- **Co pokazać:** plan-brief.md (fazy) i sekcja Progress w plan.md.
- **Omówienie:** Change to folder, nie ticket: wszystko o zmianie leży w context/changes/wypozyczenie-z-odmowa-konfliktu/, a ID przyszło z roadmapy. /pmc-plan zadał 6 pytań (m.in. dane startowe w migracji V2, nagłówek X-User-Id, ProblemDetail z polskim komunikatem, granica 14 dni); o podejście nie pytał, bo jedno było wyraźnie najlepsze. Każdy z 12 kroków Progress kończy się konkretną komendą, a odstępstwo od AGENTS.md jest nazwane w sekcji „What We're NOT Doing”.
- **Zrzut:** `demo/screenshots/04-plan-fazy.png`
- **Punkt awaryjny:** `git checkout 04-plan`

### 7:00 · Slajd 8: Przegląd planu łapie scope creep przed kodem

- **Czas:** 1.5 min (start 7:00, koniec 8:30)
- **Komenda:** `/pmc-plan-review wypozyczenie-z-odmowa-konfliktu`
- **Co pokazać:** Werdykt i ustalenia F1 oraz F5 w plan-review.md.
- **Omówienie:** Przegląd planu łapie problemy, zanim powstanie kod. F1: po implementacji /pmc-archive zamknąłby S-01 jako done bez dowodu głównego kryterium sukcesu, więc warunek zamknięcia trafił do change.md i roadmapy. F2: jednodniowe wypożyczenie od 10.12 do 10.12 dawało 400, więc pola w UI dostały etykiety. F5: kolumna created_at bez konsumenta to scope creep w miniaturze.
- **Uwaga:** Uczciwie: plan i przegląd pisał ten sam agent, a F1 i usunięcie kolumny role podsunął wcześniej doradca, więc to nie jest niezależne potwierdzenie.
- **Zrzut:** `demo/screenshots/04-plan-review-werdykt.png`
- **Punkt awaryjny:** `git checkout 04-plan`

### 8:30 · Slajd 9: Implementacja fazami z kontrolą uszkodzenia

- **Czas:** 1.5 min (start 8:30, koniec 10:00)
- **Komenda:** `/pmc-implement wypozyczenie-z-odmowa-konfliktu phase 1`
- **Co pokazać:** Migracja V1 z EXCLUDE USING gist i plan.md z 12 wierszami [x] i SHA.
- **Omówienie:** /pmc-implement czyta sekcję Progress: pierwszy niezaznaczony krok to następny krok. Trzy fazy, trzy commity (7b2266f, df38485, 1a2de4b), bramki 7/7, 14/14, 22/22 i 2/2. Break-check: agent odwrócił predykat ograniczenia na IS NOT NULL i zamienił 409 na 400, testy zczerwieniały, pliki wróciły przez git checkout. Odmowa przychodzi z bazy już od fazy 1; serwis tylko tłumaczy SQLState 23P01 na 409.
- **Uwaga:** Pełny etap na żywo to ok. 22 do 27 min, więc fazy 2 i 3 pokazujemy z tagu.
- **Zrzut:** `demo/screenshots/05-migracja-v1-exclude.png`
- **Punkt awaryjny:** `git checkout 05-impl`

### 10:00 · Slajd 10: Przegląd implementacji: kod kontra plan

- **Czas:** 1 min (start 10:00, koniec 11:00)
- **Komenda:** `/pmc-impl-review wypozyczenie-z-odmowa-konfliktu`
- **Co pokazać:** Scorecard 6 wymiarów i ./mvnw verify: 22 testy, BUILD SUCCESS.
- **Omówienie:** Przegląd porównuje kod z planem, nie z gustem: scorecard 6 wymiarów, Plan Adherence PASS, bo każdy plik z Changes Required jest w diffie. Triage to decyzje: F2 naprawione od razu (pracownik nie może widzieć „Dostępny” obok odmowy), F3 do F5 pominięte z powodem, F1 przyjęte z listą kroków dla człowieka. Bez subagentów był to samoprzegląd, a kroki ręczne odhaczył agent. S-01 zostaje in-progress, bo warunek zamknięcia czeka na etap 06.
- **Zrzut:** `demo/screenshots/05-impl-review-i-testy.png`
- **Punkt awaryjny:** `git checkout 05-impl`

### 11:00 · Slajd 11: Plan testów: mapa ryzyk zamiast procentu pokrycia

- **Czas:** 1 min (start 11:00, koniec 12:00)
- **Komenda:** `/pmc-test-plan`
- **Co pokazać:** Sekcja 2 w context/foundation/test-plan.md: 6 ryzyk z oceną wpływu i prawdopodobieństwa.
- **Omówienie:** /pmc-test-plan zaczyna od scenariuszy awarii biznesowej z oceną wpływu i prawdopodobieństwa, a nie od listy klas do pokrycia. Wywiad miał 5 pytań; pierwsza odpowiedź PO to dokładnie zdanie z wizji PRD: dwie osoby dostają ten sam projektor, zwłaszcza gdy klikną w tej samej chwili. Challenger odrzucił m.in. „brak testu każdego endpointu”, bo to pokrycie, a nie scenariusz. Ryzyka 5 i 6 dotyczą przyszłych wycinków S-02 i S-03.
- **Zrzut:** brak (slajd z tabelą lub tekstem)
- **Punkt awaryjny:** `git checkout 06-tests`

### 12:00 · Slajd 12: Test współbieżności: dowód czerwonego

- **Czas:** 2 min (start 12:00, koniec 14:00)
- **Komenda:** `/pmc-tdd → ./mvnw -q test -Dtest=ConcurrentLoanTests`
- **Co pokazać:** ConcurrentLoanTests na żywo w wariancie A (migracja testowa V3 usuwa loan_no_overlap), wynik {201=10}.
- **Omówienie:** Problem wyroczni: test sekwencyjny, którego oczekiwanie pasuje do kodu, potwierdza błąd. W wariancie B wszystkie testy API są zielone, a do bazy trafia 10 wypożyczeń tego samego sprzętu; widzą to tylko test schematu i test współbieżności, a wyrocznią jest PRD: „co najwyżej jedno”. Wariant C to bonus: na niezmienionym kodzie z 05-impl wynik {500=9, 201=1}, bo PostgreSQL wykrywał zakleszczenia; nie złapał tego przegląd planu, break-checki ani przegląd implementacji. Pierwsza poprawka (ponawianie) była niestabilna w 2 z 6 przebiegów, blokada wiersza SELECT FOR UPDATE dała 8/8.
- **Uwaga:** Uczciwie: /pmc-tdd odmówił, bo implementacja już istniała; to test charakteryzujący z wymuszonym czerwonym.
- **Zrzut:** brak (slajd z tabelą lub tekstem)
- **Punkt awaryjny:** `git checkout 06-tests`

### 14:00 · Slajd 13: E2E tylko tam, gdzie ryzyko żyje w UI

- **Czas:** 1 min (start 14:00, koniec 15:00)
- **Komenda:** `/pmc-e2e → npx playwright test`
- **Co pokazać:** npx playwright test: 3 passed; zrzut 06-e2e-konflikt-409.png.
- **Omówienie:** E2E tylko tam, gdzie ryzyko przechodzi przez UI, proxy, API i bazę: 3 testy. Test (b) odtwarza prawdziwy wyścig: Jan widzi „Dostępny”, w tym czasie Anna wypożycza przez API, Jan klika i dostaje alert z treścią 409, a wiersz przełącza się na „Zajęty”. Celowe uszkodzenia: usunięcie odświeżenia listy po 409 czerwieni (b), zakres [] zamiast [) czerwieni (c). Po etapie: 23 testy backendu zielone, 3 e2e passed.
- **Zrzut:** `demo/screenshots/06-e2e-konflikt-409.png`
- **Punkt awaryjny:** `git checkout 06-tests`

### 15:00 · Slajd 14: Pokaz na żywo: http://localhost:8080

- **Czas:** 2 min (start 15:00, koniec 17:00)
- **Komenda:** `.\start-demo.ps1`, `.\reset-demo.ps1`, `.\stop-demo.ps1`
- **Co pokazać:** Działająca aplikacja: wypożyczenie, odmowa 409, termin stykający się.
- **Omówienie:** Jedna komenda, jeden port: Spring Boot serwuje zbudowany frontend i API pod http://localhost:8080. Pełna forma komend: powershell -ExecutionPolicy Bypass -File .\start-demo.ps1 (tak samo reset-demo.ps1 i stop-demo.ps1). Mocniejsza wersja kroku 2: otwórz okno Jana z terminem J+1..J+4, zanim Anna kliknie; Jan widzi „Dostępny” i i tak dostaje odmowę, bo wymusza ją ograniczenie w bazie. Pierwszy start trwa 1 do 2 min (build), kolejne ok. 20 s, więc uruchom przed prezentacją i zrób reset.
- **Uwaga:** Zrzut pochodzi z etapu 05 (projektor), scenariusz używa laptopa Dell #1.
- **Zrzut:** `demo/screenshots/05-konflikt-409.png`
- **Punkt awaryjny:** `git checkout master` (skrypty są w abf8678, bez tagu); gdy przeglądarka zawiedzie: funkcja Wypozycz z README (201, 409, 201)

### 17:00 · Slajd 15: Wnioski: co dało /PMC i co wymagało obejść

- **Czas:** 1 min (start 17:00, koniec 18:00)
- **Komenda:** (brak, slajd przeglądowy)
- **Co pokazać:** Bilans: korzyści i obejścia zapisane w logach etapów.
- **Omówienie:** Metodyka nie zakłada, że wszystko pójdzie gładko, zakłada, że wszystko będzie zapisane: każde odstępstwo ma wpis w sekcji „Problemy i obejścia” logu etapu. Największą wartość dały dwie bramki: przegląd planu przed kodem i test współbieżności po kodzie. Słabości tego przebiegu: brak subagentów i interaktywnych pytań, więc przeglądy są samoprzeglądami, a /pmc-tdd odmówił, bo kod już istniał; na żywo w świeżej sesji przeglądy wypadną mocniej. Do domknięcia: blokada FOR UPDATE nie przeszła ponownego /pmc-impl-review, potem /pmc-archive.
- **Zrzut:** brak (slajd z tabelą lub tekstem)
- **Punkt awaryjny:** brak (slajd bez demo)

### 18:00 · Slajd 16: Podsumowanie czasu

- **Czas:** 0.5 min (start 18:00, koniec 18:30)
- **Komenda:** (brak, slajd przeglądowy)
- **Co pokazać:** Tabela etap → minuty i suma.
- **Omówienie:** Uruchomienie wszystkich skilli na żywo zajęłoby ok. 75 do 95 min (suma szacunków z logów, etap 06 w wersji skróconej), dlatego każdy etap ma tag, a na żywo pokazujemy tylko wybrane komendy i wyniki. Każdy log etapu ma listę „Niezależna weryfikacja” do samodzielnego sprawdzenia.
- **Zrzut:** brak (slajd z tabelą lub tekstem)
- **Punkt awaryjny:** brak (slajd bez demo)

## Pokaz na żywo (szczegóły)

Wszystko działa pod jednym adresem **http://localhost:8080**: Spring Boot serwuje zbudowany frontend i API pod `/api`.

```powershell
powershell -ExecutionPolicy Bypass -File .\start-demo.ps1   # baza, build (jeśli trzeba), backend, przeglądarka
powershell -ExecutionPolicy Bypass -File .\reset-demo.ps1   # usuwa wszystkie wypożyczenia, demo od zera (bez restartu)
powershell -ExecutionPolicy Bypass -File .\stop-demo.ps1    # zatrzymuje backend i bazę
```

Klikanie (ok. 2 min, J = jutro), przed pokazem `.\reset-demo.ps1`:

1. Anna Kowalska, Od J, Do J+3, Laptop Dell #1: Wypożycz → zielony komunikat
2. Jan Nowak, Od J+1, Do J+4: „Zajęty”, Wypożycz → 409, czerwona odmowa
3. Jan, Od J+3 (dzień zwrotu Anny), Do J+5: „Dostępny”, wypożyczenie się udaje
4. Po pokazie: `.\reset-demo.ps1`.

Mocniejsza wersja kroku 2: otwórz okno Jana z terminem J+1..J+4, zanim Anna kliknie **Wypożycz**. Jan widzi „Dostępny”, klika po Annie i i tak dostaje czerwoną odmowę, bo wymusza ją ograniczenie `EXCLUDE USING gist` w bazie.

Zapas, gdy przeglądarka zawiedzie (funkcja `Wypozycz` z `README.md`): `Wypozycz 1 1 4` → 201, `Wypozycz 2 2 5` → 409, `Wypozycz 2 4 6` → 201.

Troubleshooting: zajęty port 8080 → `netstat -ano | findstr :8080`; stary frontend → `.\stop-demo.ps1`, potem `.\start-demo.ps1 -Rebuild`; baza nie działa → `.\reset-demo.ps1 -Full`.

## Suma czasu

| Etap | Minuty |
|---|---|
| Wstęp i łańcuch skilli | 1.5 |
| 01-prd | 2.5 |
| 02-stack | 1 |
| 03-roadmap | 1 |
| 04-plan | 2.5 |
| 05-impl | 2.5 |
| 06-tests | 4 |
| Pokaz na żywo | 2 |
| Wnioski i podsumowanie | 1.5 |
| **Suma** | **18.5** |

Uruchomienie wszystkich skilli na żywo zajęłoby ok. 75 do 95 min, licząc sumę szacunków z logów (01: 15 do 25, 02: 12, 03: 5 do 7, 04: 11 do 14, 05: 22 do 27, 06: ok. 10 w wersji skróconej). Dlatego każdy etap ma tag, a na prezentacji pokazujemy wyniki.
