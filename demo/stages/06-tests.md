# Etap 06: Plan testów, test współbieżności i e2e (slajdy 30–32, Blok 3: „Metryką nie jest pokrycie linii, tylko pokrycie ryzyka”)

Repo: `C:\Claude\demo-wypozyczalnia` · tag: `06-tests` (na bazie `05-impl`) · data: 2026-12-01 · change_id: **`wypozyczenie-z-odmowa-konfliktu`** (S-01)

Metoda uruchomienia skilli: **narzędzie Skill** (`pmc-test-plan`, `pmc-tdd`, `pmc-e2e`). Z dysku doczytano pliki wskazane przez skille: `pmc-test-plan/references/test-plan-schema.md`, `pmc-e2e/references/e2e-quality-rules.md` oraz fragmenty `pmc-e2e-setup/SKILL.md`. Pytania skilli agent zadał sobie i odpowiedział jako tech lead / product owner na podstawie `demo/demo-seed.md` i polecenia etapu (zatwierdzenia = TAK).

Commit etapu: `06: plan testów, test współbieżności i e2e` + tag `06-tests`.

## Komendy

Dokładnie to, co prezenter wpisuje w Claude Code (w `C:\Claude\demo-wypozyczalnia`, Docker włączony):

1. `/pmc-test-plan`
2. (odpowiedzi na wywiad, zob. niżej) → brief: „Accept”
3. `/pmc-tdd` z treścią: „Ryzyko #1 z test-plan.md: 10 równoczesnych POST /api/loans na ten sam egzemplarz i nakładający się termin; oczekuję dokładnie jednego 201, reszta 409, w bazie jedno aktywne wypożyczenie. Testcontainers, ExecutorService + CountDownLatch. Najpierw pokaż, że test łapie błąd.”
4. Dowód czerwonego (opcjonalnie na żywo, ~1 min na przebieg):
   ```bash
   mkdir -p backend/src/test/resources/db/migration
   printf 'ALTER TABLE loan DROP CONSTRAINT loan_no_overlap;\n' > backend/src/test/resources/db/migration/V3__czerwony_bez_ograniczenia.sql
   cd backend && ./mvnw -q test -Dtest=ConcurrentLoanTests      # czerwony: {201=10}
   rm -r src/test/resources/db && ./mvnw clean verify            # zielony, 23/23 (clean: usuwa kopię V3 z target/)
   ```
5. `/pmc-e2e` z treścią: „S-01: (a) wypożyczenie OK, (b) nakładający się termin innego użytkownika → komunikat konfliktu, (c) termin stykający się [od,do) przechodzi. getByRole, zrzuty 1440×900 do demo/screenshots/06-e2e-*.png.”
6. Bramki:
   ```bash
   docker compose up -d --wait
   cd backend && ./mvnw verify                                   # 23 testy
   ./mvnw -q -DskipTests package                                 # jar dla e2e (verify też go buduje)
   cd ../e2e && npm install && npx playwright test               # 3 testy; Playwright sam startuje i zatrzymuje :8080 i :4200
   ```
7. „Zrób commit `06: plan testów, test współbieżności i e2e` i tag `06-tests`.”

## Pytania skilla i odpowiedzi

### /pmc-test-plan

- **Skill (Faza 0):** znaczniki projektu: `backend/pom.xml`, `frontend/package.json`, PRD w `context/foundation/`. `test -f context/foundation/test-plan.md` → **MISSING** → pełna ścieżka zapisu.
- **Skill (Faza 1, źródła):** `prd.md` (PRD, l. 22–24, 37, 44–45, 56–60, 110, 117–123), `roadmap.md` (S-01..S-04, ryzyka wycinków), `tech-stack.md`, `AGENTS.md` (twarda reguła: test współbieżności przy zmianie niezmiennika), `context/changes/.../reviews/impl-review.md` (F2, F5). Brak archiwum.
- **Skill (profil bazy testów):** **sparse**: Maven/Surefire + Vitest skonfigurowane, 6 klas testów backendu w jednym pakiecie, 1 spec frontendu, brak e2e.
- **Skill (ugruntowanie MCP):** Context7 niedostępny (tylko uwierzytelnienie), Playwright MCP dostępny, GitHub MCP dostępny i nieużyty. Zapisane w §4.
- **P:** „Wykryte zakresy głównej bazy kodu dla skanu hot-spotów: `backend/src`, `frontend/src`. Wykluczono dokumentację, fixtures, archive, wynik budowania. Accept albo override.”
  **O (tech lead):** „Accept.” → 11 commitów/30 dni; katalogi: `frontend/src/app` 14 zmian, testy backendu 6, `loan/` 4, `equipment/` 4, `user/` 3.
- **P1:** „Czego najbardziej obawiasz się w związku z awarią tego produktu?”
  **O (PO):** „Że dwie osoby dostaną ten sam projektor na to samo spotkanie, czyli dokładnie to, co dziś robi Excel. Zwłaszcza gdy klikną w tej samej chwili.”
- **P2:** „Gdzie wcześniej zawiódł Cię ten kod albo podobny?”
  **O (PO):** „Excel: regularnie podwójne rezerwacje, bo nic nie blokuje konfliktu w chwili zapisu.”
- **P3:** „Który obszar zmieniasz najczęściej bez poczucia pewności?”
  **O (tech lead):** „Granice dat: czy wypożyczenie do 10.12 i od 10.12 kolidują. Łatwo pomylić `[)` z `[]`.”
- **P4 (sparse, przeformułowane):** „Masz kilka testów w `backend/src/test`, ale większość bazy jest pusta. Która luka przeraża Cię najbardziej?”
  **O (tech lead):** „Brak testu równoczesnych żądań (świadomie odłożony z etapu 04) i brak e2e: nie wiemy, czy pracownik naprawdę widzi odmowę.”
- **P5:** „Na co NIE chcesz wydawać budżetu testowego?”
  **O (PO):** „Wygląd ekranu, wydajność (kilkadziesiąt wypożyczeń dziennie), dane startowe, które i tak zastąpi S-04.”
- **Skill (brief):** 6 ryzyk, wiersz nadużycia (#4: obejście walidacji UI bezpośrednim POST), 5 etapów wdrożenia. Challenger findings: odrzucono „awarię Dockera/Postgresa” (High × Low, to temat obserwowalności) i „brak testu każdego endpointu” (pokrycie, nie scenariusz).
  **P:** „Accept / Edit / Cancel?” **O:** „Accept.”
- **Skill (Faza 4):** zapisano `context/foundation/test-plan.md` (§1–§8 wg schematu).
- **Skill (Faza 6, przekazanie A):** proponuje `/pmc-new testing-wspolbieznosc-niezmiennika` i STOP.
  **O (tech lead):** „Nie otwieramy osobnej zmiany: test współbieżności i e2e to warunek zamknięcia S-01 (change.md). Etapy 1–2 rolloutu wskazują na `wypozyczenie-z-odmowa-konfliktu`.” (zob. Problemy)

Mapa ryzyk (§2, skrót):

| # | Scenariusz awarii | Wpływ | Prawdop. |
|---|---|---|---|
| 1 | Dwie osoby wypożyczają ten sam egzemplarz w tej samej chwili i obie dostają potwierdzenie | High | High |
| 2 | Odmowa nie jest widoczna w UI albo lista pokazuje „Dostępny” obok konfliktu | High | Medium |
| 3 | Źle policzona granica `[od, do)` | Medium | Medium |
| 4 | Obejście walidacji bezpośrednim POST → zapis albo niejasne 500 (nadużycie) | Medium | Medium |
| 5 | Zwrot nie zwalnia terminu / zwrot cudzego się udaje (S-02) | High | Medium |
| 6 | Przeterminowane liczone źle (S-03) | Medium | Low |

### /pmc-tdd (ryzyko #1)

- **Skill (Setup):** plan `context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md` przeczytany; runner istnieje (`./mvnw test -Dtest=…`); brak `lessons.md`, brak `test-stack.md`.
- **Skill (bramka TDD):** „Faza ma już wdrożoną implementację (`loan_no_overlap` w `V1__schemat_wypozyczen.sql`, `ApiExceptionHandler` → 409), więc nie mogę prowadzić jej metodą TDD. → `/pmc-implement …`”
  **O (tech lead):** „Rozumiem. Nie robimy test-first dla nowego kodu, tylko test charakteryzujący ryzyko z wymuszonym czerwonym: najpierw usuwamy zabezpieczenie i pokazujemy, że test to łapie, potem zielono. Nie dopisujemy wierszy do Progress zrecenzowanego planu.” (zob. Problemy)
- **Skill (RED):** test `ConcurrentLoanTests` napisany; oczekiwania wzięte z PRD (US-01 AC „co najwyżej jedno”, NFR), nie z kodu. Wyniki czerwonych przebiegów w „Omówieniu dla prezentera”.
- **Skill (GREEN):** test był czerwony również na **niezmienionym** kodzie (`{500=9, 201=1}`), więc GREEN wymagał zmiany produkcyjnej. Pierwsza próba (ponawianie ofiar zakleszczenia w kontrolerze) była niestabilna (2 z 6 przebiegów: timeout po 20 s; jeszcze wcześniej 1 z 5). Druga: blokada wiersza egzemplarza `SELECT … FOR UPDATE` przed zapisem: 8/8 zielono.
- **P (bramka ręczna):** „Faza ukończona — gotowa do ręcznej weryfikacji.” **O:** „Kontynuuj; e2e sprawdzi to samo w przeglądarce.”
- **P (commit):** proponuje `test(wypozyczenie-z-odmowa-konfliktu): …`. **O:** „Override: jeden commit etapu `06: plan testów, test współbieżności i e2e`.” (konwencja repo)

### /pmc-e2e

- **Skill (Setup):** „This E2E run needs the Playwright infrastructure that /pmc-e2e-setup creates — missing: playwright.config.*, seed test. → /pmc-e2e-setup”
  **O (tech lead):** „Zrób minimalny setup w ramach etapu: osobny pakiet `e2e/` (żeby Vitest frontendu go nie zbierał), `webServer` uruchamiający jar backendu i `ng serve` jak w 05-impl. Bez logowania, bo MVP nie ma autentykacji (brak `storageState`). Wzorcem jest test (a).”
- **Skill (bramka):** ryzyka #2 i #3 przekraczają granice UI → proxy → API → baza, funkcja zbudowana, brak istniejących e2e → kwalifikuje się. (c) powtarza integracyjny `adjacentHalfOpenRangesAreBothAccepted`, ale dodaje to, czego integracja nie widzi: lista dostępności w UI dla stykającego się terminu.
- **Skill (REVIEW, 5 antywzorców):** naive assertion: nie, asercje na komunikat, stan wiersza i liczbę wierszy w bazie; brittle selector: nie, `getByRole` (combobox, row, cell, button, alert, status) + `getByLabel` dla pól daty; shared state: nie, każdy test ma własny egzemplarz; hardcoded wait: brak `waitForTimeout`; no cleanup: `afterEach` usuwa i **sprawdza** 0 aktywnych wypożyczeń.
- **Skill (VERIFY):** porty 8080/4200 wolne przed uruchomieniem; 3/3 zielone; celowe uszkodzenia → czerwone (szczegóły niżej); 0 wierszy w `loan` po każdym przebiegu.
- **P (bramka ręczna):** **O:** „Sprawdzone na zrzutach.” · **P (commit):** **O:** „Override: wspólny commit etapu.”

## Artefakty

- `context/foundation/test-plan.md`: mapa 6 ryzyk, Risk Response Guidance, 5 etapów rolloutu (1–2 `complete`, 3–5 `not started`), cookbook §6 z wzorcami testu współbieżności i e2e.
- `backend/src/test/java/com/example/wypozyczalnia/ConcurrentLoanTests.java`: 10 wątków, `CountDownLatch` gotowości i startu, prawdziwe HTTP (losowy port, `HttpClient` HTTP/1.1), Postgres z Testcontainers; asercje: `containsOnlyKeys(201, 409)`, jedno 201, dziewięć 409, `count(*) … returned_at IS NULL` = 1.
- `backend/src/main/java/com/example/wypozyczalnia/equipment/EquipmentRepository.java` (`lockById`: `SELECT id FROM equipment WHERE id = :id FOR UPDATE`), `loan/LoanService.java` (blokada zamiast `existsById`).
- `e2e/`: `package.json` (`@playwright/test` 1.65.1), `playwright.config.ts` (viewport 1440×900, `webServer` ×2, `reuseExistingServer: false`), `tests/support.ts`, `tests/wypozyczenie-ok.e2e.ts`, `tests/konflikt-innego-uzytkownika.e2e.ts`, `tests/termin-stykajacy-sie.e2e.ts`.
- `demo/screenshots/06-e2e-wypozyczenie-ok.png`, `06-e2e-konflikt-409.png`, `06-e2e-termin-stykajacy-sie.png`.
- `context/changes/wypozyczenie-z-odmowa-konfliktu/change.md`: notka „warunek zamknięcia spełniony”; `context/foundation/roadmap.md`: S-01 Blockers z adnotacją, że warunek jest spełniony (status `in-progress`; `done` ustawia `/pmc-archive`).

Poprawka produkcyjna (diff):

```java
// LoanService.create
-		if (!equipment.existsById(equipmentId)) {
+		// Blokada wiersza szereguje równoczesne wypożyczenia tego egzemplarza (zob. lockById).
+		if (equipment.lockById(equipmentId).isEmpty()) {
```

Wyniki bramek na HEAD etapu: `./mvnw clean verify` → 23/23 BUILD SUCCESS · `npx ng test --watch=false` → 2/2 · `npm run build` → OK · `npx playwright test` → 3 passed (~10–16 s, z uruchomieniem serwerów).

## Omówienie dla prezentera

- **Slajd 30: mapa ryzyk zamiast procentu pokrycia.** `test-plan.md` zaczyna od scenariuszy awarii biznesowej z oceną wpływ × prawdopodobieństwo, a nie od listy klas do pokrycia. Ryzyko #1 to zdanie z wizji PRD: „dwie osoby dostają ten sam projektor”. Kolumna Source cytuje dowody (linie PRD, wywiad, katalogi hot-spotów), nigdy `plik:linia`. Każde ryzyko ma w tabeli Response Guidance swoje „Must challenge”; dla #1: „skoro sekwencyjny test 409 jest zielony, współbieżność też działa”.
- **Slajd 31: problem wyroczni, czyli clou.** Dowód czerwonego w trzech wariantach (te same 10 równoczesnych żądań):

  | Wariant (tymczasowy, niezacommitowany) | `LoanApiTests` (sekwencyjne API, 10) | `SchemaMigrationTests` (SQL, 7) | `ConcurrentLoanTests` |
  |---|---|---|---|
  | A. Kod 05-impl + migracja testowa `V3__czerwony_bez_ograniczenia.sql` usuwa `loan_no_overlap` | czerwony 9/10 (`overlapping…409`) | czerwony 6/7 (`overlappingActiveLoans…Rejected`) | **czerwony `{201=10}`** |
  | B. A + naiwne „sprawdź, potem zapisz” w Javie (`overlapExists` → 409), kod **bez** blokady wiersza | **zielony 10/10** | czerwony 6/7 (test SQL omija serwis) | **czerwony `{201=10}`** w 3/3 przebiegach |
  | C. **Kod z tagu 05-impl, bez zmian** | zielony | zielony | **czerwony `{500=9, 201=1}`** |

  Uwaga do A: w pierwszym przebiegu uruchomiono tylko `ConcurrentLoanTests`; kolumny sekwencyjne pochodzą z powtórki A na kodzie z blokadą (blokada nie wpływa na te testy). Kolumna `SchemaMigrationTests` w B pochodzi z powtórki B na kodzie z blokadą; ten test wstawia wiersze SQL-em z pominięciem serwisu, więc wynik od blokady nie zależy.

  Wariant B to slajd: **wszystkie testy API są zielone**, a dziesięć wypożyczeń tego samego projektora (pięć osób) trafia do bazy. Sekwencyjny test 409, którego oczekiwanie pasuje do kodu („sprawdzenie zwraca 409”), potwierdza błąd. Różnicę widzą tylko test schematu (bo sprawdza ograniczenie wprost) i test współbieżności. Wyrocznią jest PRD: „przyjęte co najwyżej jedno”.

  Niuans: na kodzie **z** blokadą `FOR UPDATE` wariant B jest zielony także w teście współbieżności, bo blokada szereguje żądania i wtedy sprawdzenie w Javie wystarcza. Test sprawdza zachowanie (jedno 201, reszta 409), nie mechanizm. To, że regułą jest ograniczenie w bazie, pilnuje `SchemaMigrationTests` i twarda reguła z `AGENTS.md`.
- **Wariant C to bonus, którego nikt nie planował.** Niezmiennik w bazie trzymał (1 wiersz), ale PostgreSQL przy równoczesnych wstawieniach sprawdzanych przez `EXCLUDE` wykrywał zakleszczenie (SQLState `40P01`) i przerywał przegranych, a `ApiExceptionHandler` mapował to na 500 „Nie udało się zapisać wypożyczenia”. Dziewięć osób zamiast „sprzęt zajęty” widziało błąd serwera. Nie wyłapał tego przegląd planu, implementacja z break-checkami ani przegląd implementacji, bo wszystkie testy były sekwencyjne. Poprawka: `SELECT … FOR UPDATE` na wierszu egzemplarza szereguje wypożyczenia tego samego sprzętu; ograniczenie w bazie zostaje jedyną regułą konfliktu (break-check: blokada bez ograniczenia → nadal `{201=10}`, więc blokada sama niczego nie egzekwuje).
- **Pierwsza poprawka była zła i test to pokazał.** Ponawianie ofiar zakleszczenia dało zielono w 4 z 6 przebiegów; w 2 żądanie przekroczyło limit 20 s (`HttpTimeoutException`, ok. 20 zakleszczeń `40P01` w logu; prawdopodobna przyczyna: kaskada kolejnych zakleszczeń, z których każde jest wykrywane dopiero po `deadlock_timeout` = 1 s, ale mechanizmu nie mierzono). Pojedynczy zielony przebieg testu współbieżności nic nie dowodzi; po poprawce z blokadą: 8 przebiegów pod rząd zielonych + pełne `verify`.
- **Slajd 32: e2e tylko tam, gdzie ryzyko żyje w UI.** Trzy testy, nie trzydzieści. (b) odtwarza prawdziwy wyścig: Jan widzi „Dostępny”, w tym czasie Anna wypożycza przez API, Jan klika → alert z treścią 409 i wiersz przełączony na „Zajęty”. Celowe uszkodzenia: usunięcie odświeżenia listy po 409 (poprawka F2 z etapu 05) → (b) czerwony na „Zajęty w tym terminie”; zakres `[]` zamiast `[)` w zapytaniu o dostępność → (c) czerwony na „Dostępny”; (a) zielony w obu, bo nie chroni tych ryzyk. Selektory `getByRole`, sprzątanie sprawdzane asercją.
- **Most do archiwizacji:** warunek zamknięcia S-01 spełniony; następny krok to `/pmc-archive wypozyczenie-z-odmowa-konfliktu`, które przestawi S-01 na `done`.

## Problemy i obejścia

- **`/pmc-tdd` odmawia z definicji.** Bramka skilla: implementacja istnieje → przekieruj do `/pmc-implement`. To, co zrobiono, to **test charakteryzujący ryzyko z wymuszonym czerwonym**, nie test-first. Uczciwie: na żywo prezenter mówi to wprost. Paradoksalnie test i tak poprowadził zmianę produkcyjną (wariant C), więc druga połowa cyklu (RED na prawdziwym błędzie → GREEN) jest prawdziwym TDD. Nie dopisano wierszy do `## Progress` zrecenzowanego `plan.md`.
- **Zmiana produkcyjna po przeglądzie implementacji.** Blokada `FOR UPDATE` weszła po `/pmc-impl-review` z etapu 05 i nie przeszła ponownego przeglądu; `change.md` nadal ma `impl_reviewed`. Przed `/pmc-archive` warto uruchomić `/pmc-impl-review wypozyczenie-z-odmowa-konfliktu` dla tego diffu (`git diff 05-impl 06-tests -- backend/src/main`).
- **`/pmc-test-plan` chciał otworzyć osobną zmianę.** Przekazanie A (`/pmc-new testing-…` + STOP) pominięto: etap 06 realizuje warunek zamknięcia S-01, więc etapy 1–2 rolloutu wskazują na `wypozyczenie-z-odmowa-konfliktu` i mają status `complete`. Słownictwo statusów §3 zostało po angielsku (parser skilla).
- **`/pmc-e2e` wymagał `/pmc-e2e-setup`.** Setup zrobiono ręcznie i minimalnie: bez `seed.spec.ts` (wzorcem jest `wypozyczenie-ok.e2e.ts`), bez projektu `setup`/`storageState` (brak autentykacji w MVP), bez sekcji `## E2E` w `context/foundation/test-stack.md` i bez integracji `playwright-cli`. Eksploracji przeglądarką nie było; selektory wzięto z szablonu `app.html` i potwierdzono pierwszym przebiegiem (zielono za pierwszym razem). Na żywo lepiej uruchomić `/pmc-e2e-setup` raz przed etapem.
- **Pliki e2e mają sufiks `.e2e.ts`, nie `.spec.ts`,** i leżą poza `frontend/`, żeby `ng test` (Vitest) ich nie zbierał. Po dodaniu e2e `npx ng test` dalej 2/2.
- **Pola daty przez `getByLabel`, nie `getByRole`.** `<input type="date">` nie ma roli ARIA, której `getByRole` by użył; reguły E2E skilla dopuszczają `getByLabel` jako lokalizator główny. Reszta: `getByRole`.
- **Daty na zrzutach w formacie `mm/dd/yyyy`.** Format pola daty zależy od języka przeglądarki headless; `locale: 'pl-PL'` w konfiguracji go nie zmienił. Treść komunikatów i tabeli jest po polsku; na slajdzie to drobiazg.
- **Kopia migracji w `target/`.** Po usunięciu `V3__…sql` z `src/test/resources` plik zostaje w `target/test-classes`, więc bez `clean` Flyway dalej usuwałby ograniczenie. Każdy powrót do zielonego robiono przez `./mvnw clean verify`. `git status` przed commitem: brak V3, brak `overlapExists`.
- **Procesy.** Backend i `ng serve` uruchamiał i zatrzymywał wyłącznie `webServer` Playwrighta (`reuseExistingServer: false`, więc zajęty port = błąd, nie ciche ponowne użycie). Po każdym przebiegu `netstat` nie pokazywał nasłuchu na 8080/4200. Kontener `wypozyczalnia-db` był zatrzymany na starcie etapu; uruchomiony `docker compose up -d --wait` i na koniec zatrzymany `docker compose down` (wolumen `pgdata` zostaje, tabela `loan` pusta).
- **Nieśledzone pliki spoza etapu.** W repo leżą nieśledzone `demo/render/` i zrzuty `demo/screenshots/0[1-5]-*.png` z innej sesji; nie weszły do commitu (stage po ścieżkach).
- **Brak subagentów i interaktywnych pytań.** Jak w etapach 03–05: pytania skilli odtworzone z ich kontraktu, decyzje według seeda; wywiad `/pmc-test-plan` prowadził agent sam ze sobą, odpowiedzi PO wynikają z seeda i PRD.

### Niezależna weryfikacja (do wykonania przez Piotra)

Wynik potwierdził tylko agent, który go napisał (kanał: Maven/Surefire, Playwright CLI, psql w tej samej sesji). Sprawdź sam, w katalogu repo, z włączonym Dockerem:

1. `cd backend && ./mvnw clean verify` → `BUILD SUCCESS`, `Tests run: 23`. W raporcie `target/surefire-reports/com.example.wypozyczalnia.ConcurrentLoanTests.txt` → 1 test, 0 failures.
2. Uruchom `./mvnw -q test -Dtest=ConcurrentLoanTests` 3 razy pod rząd → za każdym razem zielono (wykluczenie niestabilności).
3. Dowód czerwonego wg „Komendy” pkt 4 → komunikat `rozkład statusów HTTP: {201=10}`; potem usuń plik i `./mvnw clean verify` → zielono.
4. Wariant C (kod sprzed poprawki), w katalogu `backend/`: `git checkout 05-impl -- src/main && ./mvnw -q test -Dtest=ConcurrentLoanTests` → czerwony z 500 w rozkładzie (w tym przebiegu `{500=9, 201=1}`); potem `git checkout 06-tests -- src/main` i `git status` → czysto.
5. `docker compose up -d --wait`, `cd backend && ./mvnw -q -DskipTests package`, `cd ../e2e && npm install && npx playwright test` → `3 passed`; obejrzyj `demo/screenshots/06-e2e-*.png`; po teście `netstat -ano | grep -E ':(8080|4200) .*LISTENING'` → pusto.

## Czas

- `/pmc-test-plan` (odkrywanie, skan hot-spotów, wywiad 5 pytań, zapis planu): ~5–6 min
- test współbieżności: napisanie ~2 min, każdy przebieg `-Dtest=ConcurrentLoanTests` ~20–25 s (start kontenera + kontekstu)
- dowód czerwonego A + B (3 przebiegi): ~3 min
- diagnoza 500/40P01, nieudane ponawianie, blokada wiersza, 8 przebiegów: ~6 min
- `./mvnw clean verify`: ~1 min
- e2e: setup pakietu i instalacja przeglądarki ~2 min, 3 testy ~3 min pisania, przebieg ~10–16 s, celowe uszkodzenia ~2 min
- log, change.md, roadmapa, commit, tag: ~3 min

Razem: **~30 min** w tym przebiegu. Na żywo (~10 min): pokaż `test-plan.md` §2 (mapa ryzyk), uruchom `ConcurrentLoanTests` w wariancie A z „Komendy” pkt 4 (czerwony `{201=10}`; na kodzie `06-tests` działa bez dodatkowych zmian). Wariant B na żywo wymaga kodu sprzed blokady (`git checkout 05-impl -- backend/src/main`), bo z blokadą jest zielony, potem z tagu `06-tests` `npx playwright test` z otwartym zrzutem `06-e2e-konflikt-409.png`. Wariant C opowiedz z tabeli; odtwarzanie wymaga cofnięcia poprawki.
