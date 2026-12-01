# Etap 05: Implementacja fazami i przegląd implementacji (slajdy 28–29, druga część DEMO 2)

Repo: `C:\Claude\demo-wypozyczalnia` · tag: `05-impl` (na bazie `04-plan`) · data: 2026-12-01 · change_id: **`wypozyczenie-z-odmowa-konfliktu`**

Metoda uruchomienia skilli: **narzędzie Skill** (`pmc-implement` trzy razy, osobno dla każdej fazy, potem `pmc-impl-review`). Z dysku doczytano tylko plik wskazany przez skill (`references/implementation-discipline.md`). Pytania skilli agent zadał sobie i odpowiedział jako tech lead / product owner na podstawie `demo/demo-seed.md` i polecenia etapu.

Commity etapu:

| SHA | Treść |
|---|---|
| `7b2266f` | 05: faza 1 — schemat z ograniczeniem wykluczającym i dane startowe |
| `df38485` | 05: faza 2 — API: użytkownicy, sprzęt z dostępnością, wypożyczenie z 409 |
| `1a2de4b` | 05: faza 3 — ekran Angular: wybór użytkownika, sprzęt, wypożyczenie i komunikat konfliktu |
| `8b804ec` | 05: epilog — SHA fazy 3, weryfikacja ręczna, change → implemented |
| (końcowy) | 05: przegląd implementacji, poprawka F2 i log etapu |

## Komendy

Dokładnie to, co prezenter wpisuje w Claude Code, w tej kolejności (w katalogu `C:\Claude\demo-wypozyczalnia`, Docker włączony):

1. `/pmc-implement wypozyczenie-z-odmowa-konfliktu phase 1`
2. (tryb wykonania) „Implement in this context”
3. (bramka ręczna) „Gotowe, sprawdzone” → (commit) „Override entirely”: `05: faza 1 — schemat z ograniczeniem wykluczającym i dane startowe`
4. (następna faza) „Continue to Phase 2 — in context”
5. (bramka ręczna) „Gotowe” → (commit) „Override entirely”: `05: faza 2 — API: użytkownicy, sprzęt z dostępnością, wypożyczenie z 409`
6. (następna faza) „Continue to Phase 3 — in context”
7. (bramka ręczna) „Gotowe” → (commit) „Override entirely”: `05: faza 3 — ekran Angular: …`
8. (epilog) „Override entirely”: `05: epilog — SHA fazy 3, weryfikacja ręczna, change → implemented`
9. (koniec planu) „Run full review (/pmc-impl-review)”. Alternatywnie wpisz wprost: `/pmc-impl-review wypozyczenie-z-odmowa-konfliktu`
10. „Triage findings now” → F1: „Accept risk” (wolny tekst) · F2: „Fix now” → „Apply this? Tak” · F3, F4, F5: „Skip”
11. „Zrób commit `05: przegląd implementacji, poprawka F2 i log etapu` i tag `05-impl`.”

Na żywo między fazami: `docker compose up -d --wait`, `cd backend && ./mvnw spring-boot:run` i drugi terminal z `cd frontend && npm start` (zob. „Jak uruchomić aplikację”), żeby pokazać kroki ręczne.

## Pytania skilla i odpowiedzi

### /pmc-implement: wejście (raz)

- **Skill (preflight):** `./mvnw`, `npx ng test`, `npm run build` istnieją; Docker 29.9.2 działa. Brak `PREFLIGHT: … not runnable`. Brak `context/foundation/lessons.md`.
- **Skill (stan):** `change.md` `plan_reviewed → implementing`; roadmapa: S-01 `planning → in-progress` (tabela `At a glance` i blok S-01). Roadmapa nie była brudna, więc trafiła do commitu fazy 1.
- **P:** „Phase 1 — how should I implement it? [Delegate to a subagent (Recommended) / Implement in this context]”
  **O (tech lead):** „Implement in this context.” (narzędzie subagentów `Task` niedostępne w tej sesji; na żywo lepiej to samo, bo widownia widzi edycje)

### /pmc-implement: faza 1 (schemat)

- **Bramki:** `GATE 1.1 ./mvnw test -Dtest=SchemaMigrationTests: PASS (7/7)` · `GATE 1.2 ./mvnw test: PASS (8/8)` · `GATE break-check: PASS` (predykat `WHERE (returned_at IS NULL)` odwrócony na `IS NOT NULL` → czerwony `overlappingActiveLoansOfSameEquipmentAreRejected`; plik przywrócony `git checkout --`).
- **P:** „Phase 1 Complete - Ready for Manual Verification … Please perform: `\d loan` na bazie z compose pokazuje `loan_no_overlap` jako `EXCLUDE USING gist`. Let me know when manual testing is complete so I can proceed to the commit step.”
  **O (tech lead):** „Kontynuuj; sprawdzimy `\d loan` przy uruchomieniu aplikacji po fazie 3.” (krok 1.3 został `[ ]` do czasu sprawdzenia; wynik niżej)
- **P:** „Approve commit message? `feat(wypozyczenie-z-odmowa-konfliktu): Schemat bazy z ograniczeniem wykluczającym i dane startowe (p1)` Files (6, +159 −5): V1__schemat_wypozyczen.sql (+30), V2__dane_startowe.sql (+17), SchemaMigrationTests.java (+107), change.md, plan.md, roadmap.md [Approve as proposed (Recommended) / Edit subject line / Override entirely]”
  **O (tech lead):** „Override entirely: `05: faza 1 — schemat z ograniczeniem wykluczającym i dane startowe`, treść po polsku, stopka Co-Authored-By.” (konwencja repo z AGENTS.md wygrywa z Conventional Commits skilla)
- **P:** „Phase 1 complete (commit 7b2266f …). How to proceed? [Continue to Phase 2 — delegate / Continue to Phase 2 — in context / Clear context first / Review this phase first]”
  **O:** „Continue to Phase 2 — in context.”

### /pmc-implement: faza 2 (API)

- **Bramki:** `GATE 2.1 ./mvnw test -Dtest='LoanApiTests,EquipmentApiTests': PASS (14/14, za pierwszym razem)` · `GATE 2.2 ./mvnw verify: PASS (22/22)` · `GATE break-check: PASS` (mapowanie `23P01` w `ApiExceptionHandler` zmienione z `CONFLICT` na `BAD_REQUEST` → czerwony `overlappingLoanOfSameEquipmentIsRejectedWith409`; przywrócone).
- **P (bramka ręczna):** „… dwa kolejne `curl -i -X POST localhost:8080/api/loans …` zwracają 201 i 409 z polskim `detail`.”
  **O:** „Kontynuuj; curl po uruchomieniu aplikacji.” (2.3 zostało `[ ]` do sprawdzenia)
- **P (commit):** „Approve commit message? `feat(…): API: lista użytkowników, sprzęt z dostępnością, wypożyczenie z 409 (p2)` Files (16, +645 −4) …”
  **O:** „Override entirely: `05: faza 2 — API: użytkownicy, sprzęt z dostępnością, wypożyczenie z 409`.”
- **P (następna faza):** **O:** „Continue to Phase 3 — in context.”

### /pmc-implement: faza 3 (frontend) i epilog

- **Bramki:** `GATE 3.1 npx ng test --watch=false: PASS (2/2)` · `GATE 3.2 npm run build: PASS` · `GATE break-check: PASS` (`errorDetail` zwraca stały tekst zamiast `detail` z odpowiedzi → czerwony test alertu 409; przywrócone). Pierwsza próba uszkodzenia dała błąd kompilacji TS zamiast czerwonego testu; nie uznano jej, powtórzono z uszkodzeniem behawioralnym.
- **P:** „Phase 3 Complete - Ready for Manual Verification … 3.3–3.6 … Pending manual checks from earlier phases: 1.3 `\d loan` …, 2.3 dwa `curl` …”
  **O (tech lead):** „Sprawdzone po uruchomieniu aplikacji: wszystkie przechodzą.” (wyniki w „Jak uruchomić aplikację”; sprawdzał agent, zob. Problemy)
- **P (commit fazy 3):** **O:** „Override entirely: `05: faza 3 — ekran Angular: …`.”
- **P (epilog):** „Approve commit message? `chore(wypozyczenie-z-odmowa-konfliktu): close out plan (epilogue)` …”
  **O:** „Override entirely: `05: epilog — SHA fazy 3, weryfikacja ręczna, change → implemented`.” (`change.md` → `implemented`)
- **P:** „Plan complete. Would you like a final implementation review? [Run full review (/pmc-impl-review) / Skip review — I'm satisfied]”
  **O:** „Run full review.”

### /pmc-impl-review

- **Skill (zakres):** pełny plan, fazy 1, 2, 3 (12/12 Progress `[x]`). Diff `04-plan..HEAD` zawiera każdy plik z „Changes Required”; poza planem tylko zrzut ekranu i statusy. Warstwa AI: brak.
- **Skill (kryteria):** `./mvnw verify` 22/22, `npx ng test --watch=false` 2/2, `npm run build` OK, uruchomione ponownie na HEAD.
- **Werdykt:** **APPROVED**: 0 krytycznych, 2 ostrzeżenia, 3 obserwacje (szczegóły w Artefaktach).
- **P:** „Review saved to context/changes/wypozyczenie-z-odmowa-konfliktu/reviews/impl-review.md. How would you like to proceed? [Triage findings now / Triage later / Done]”
  **O:** „Triage findings now.”
- **F1 (⚠️ WARNING, 🏃 LOW):** „Kroki ręczne odhaczył agent, nie człowiek. [Fix now / Fix differently / Skip / Record as lesson]”
  **O (tech lead):** „Accept risk: dowody są w logu i na zrzucie, a lista kroków do niezależnego sprawdzenia idzie do logu etapu.” → ACCEPTED
- **F2 (⚠️ WARNING, 🏃 LOW):** „Po odmowie 409 lista sprzętu nie jest odświeżana. [Fix now / …]”
  **O (PO):** „Fix now. Pracownik nie może widzieć »Dostępny« obok komunikatu, że sprzęt jest zajęty.” → FIXED (test rozszerzony, break-check: usunięcie odświeżenia → czerwony)
- **F3 (💡 OBSERVATION):** „Domyślne 400 Springa mają angielski `detail`.” **O:** „Skip, UI nie wysyła takich żądań.”
- **F4 (💡 OBSERVATION):** „Szybka zmiana dat może pokazać listę dla starego zakresu.” **O:** „Skip, odmowa i tak przychodzi z bazy; wrócimy przy e2e.”
- **F5 (💡 OBSERVATION):** „Brak testu mapowania 23514 → 400 i reszty → 500.” **O:** „Skip, do planu testów w etapie 06.”
- **Skill:** `change.md` → `impl_reviewed`.

## Artefakty

- `backend/src/main/resources/db/migration/V1__schemat_wypozyczen.sql`, `V2__dane_startowe.sql` (5 użytkowników, 8 egzemplarzy)
- `backend/src/main/java/com/example/wypozyczalnia/` — `ApiExceptionHandler`, `ClockConfig`, pakiety `user/`, `equipment/`, `loan/`
- `backend/src/test/java/com/example/wypozyczalnia/` — `SchemaMigrationTests` (7), `LoanApiTests` (10), `EquipmentApiTests` (4)
- `frontend/proxy.conf.json`, `frontend/angular.json` (`serve.options.proxyConfig`), `frontend/src/app/{api.service.ts, app.ts, app.html, app.scss, app.spec.ts, app.config.ts}`
- `context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md` (Progress 12/12 z SHA), `change.md` (`impl_reviewed`), `reviews/impl-review.md`
- `context/foundation/roadmap.md` (S-01 `in-progress`, nie `done`: warunek zamknięcia z etapu 06)
- `demo/screenshots/05-konflikt-409.png` (Jan Nowak dostaje odmowę na projektor wypożyczony przez Annę)

Niezmiennik w bazie (`V1__schemat_wypozyczen.sql`):

```sql
CONSTRAINT loan_dates_order CHECK (end_date > start_date),
CONSTRAINT loan_max_14_days CHECK (end_date - start_date <= 14),
CONSTRAINT loan_no_overlap EXCLUDE USING gist (
    equipment_id WITH =,
    daterange(start_date, end_date, '[)') WITH &&
) WHERE (returned_at IS NULL)
```

Tłumaczenie na 409 (`ApiExceptionHandler.java`). Serwis nie sprawdza konfliktu w Javie:

```java
if (EXCLUSION_VIOLATION.equals(sqlState)) {          // "23P01"
    return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
        "Ten sprzęt jest już wypożyczony w wybranym terminie. Wybierz inny termin lub inny egzemplarz.");
}
```

Progress po etapie (`plan.md`):

```
- [x] 1.1 Test schematu przechodzi: … — 7b2266f
- [x] 2.1 Testy API przechodzą: … — df38485
- [x] 3.1 Testy frontendu przechodzą: … — 1a2de4b
- [x] 3.4 Ten sam projektor i termin jako Jan pokazuje komunikat konfliktu z 409
```

Scorecard przeglądu (`reviews/impl-review.md`):

```
Plan Adherence PASS · Scope Discipline PASS · Safety & Quality WARNING (F2, F3, F4)
Architecture PASS · Pattern Consistency PASS · Success Criteria WARNING (F1, F5)
► Overall: APPROVED · Triage: FIXED F2 · ACCEPTED F1 · SKIPPED F3, F4, F5
```

## Jak uruchomić aplikację

Sprawdzone 2026-12-01 (Windows, Git Bash, Docker 29.9.2, JDK 21.0.13, Node 24.14):

```bash
cd /c/Claude/demo-wypozyczalnia
docker compose up -d --wait                       # Postgres 16 na localhost:5432

# terminal 1: backend na :8080 (Flyway wgrywa V1, V2 przy starcie)
cd backend
export JAVA_HOME="/c/Program Files/Eclipse Adoptium/jdk-21.0.13.10002-hotspot"; export PATH="$JAVA_HOME/bin:$PATH"
./mvnw -q -DskipTests package
java -jar target/wypozyczalnia-0.0.1-SNAPSHOT.jar  # albo: ./mvnw spring-boot:run

# terminal 2: frontend na :4200 z proxy /api -> :8080
cd /c/Claude/demo-wypozyczalnia/frontend && npm start   # = ng serve, otwórz http://localhost:4200
```

Sprawdzenie (daty: jutro i jutro+2):

```bash
T1=$(date -d tomorrow +%F); T3=$(date -d '+3 days' +%F)
curl -i -X POST localhost:8080/api/loans -H 'X-User-Id: 1' -H 'Content-Type: application/json' \
  -d "{\"equipmentId\":1,\"startDate\":\"$T1\",\"endDate\":\"$T3\"}"   # 201
curl -i -X POST localhost:8080/api/loans -H 'X-User-Id: 1' -H 'Content-Type: application/json' \
  -d "{\"equipmentId\":1,\"startDate\":\"$T1\",\"endDate\":\"$T3\"}"   # 409
docker exec wypozyczalnia-db psql -U wypozyczalnia -c '\d loan'      # loan_no_overlap EXCLUDE USING gist
```

Wynik z tego przebiegu:

```
HTTP/1.1 201  {"id":1,"equipmentId":1,"userId":1,"startDate":"2026-12-02","endDate":"2026-12-04"}
HTTP/1.1 409  {"detail":"Ten sprzęt jest już wypożyczony w wybranym terminie. Wybierz inny termin lub inny egzemplarz.","status":409,"title":"Conflict"}
"loan_no_overlap" EXCLUDE USING gist (equipment_id WITH =, daterange(start_date, end_date, '[)'::text) WITH &&) WHERE (returned_at IS NULL)
```

Przez proxy (`localhost:4200/api/...`) te same odpowiedzi. W przeglądarce (Playwright MCP): Anna, 02.12–04.12, „Wypożycz” przy Projektor Epson #1 → „Wypożyczono: Projektor Epson #1” i „Zajęty w tym terminie”; Jan, ten sam termin → alert z treścią 409; zakres 04.12–06.12 → „Dostępny” i wypożyczenie się udaje.

Sprzątanie (ważne przed zrzutami i e2e, bo wolumen `pgdata` trzyma wypożyczenia między uruchomieniami i pierwszy klik dałby 409):

```bash
docker exec wypozyczalnia-db psql -U wypozyczalnia -c 'DELETE FROM loan'
# zatrzymaj backend i ng serve (Ctrl+C w terminalach; w tle: netstat -ano | grep ':8080 .*LISTENING' → taskkill //PID <pid> //F)
docker compose down                               # -v kasuje też dane startowe; Flyway odtworzy je przy starcie
```

## Omówienie dla prezentera

- **Slajd 28: plan steruje implementacją.** `/pmc-implement … phase N` czyta tylko sekcję `## Progress`: pierwszy `[ ]` to następny krok. Każda faza kończy się bramkami z planu (`./mvnw test -Dtest=…`, `npx ng test`), a dopiero potem commitem; SHA wraca do wiersza Progress. Pokaż `plan.md` po etapie: 12 wierszy `[x] … — <sha>`.
- **Kontrola celowego uszkodzenia to najlepszy moment demo.** Agent psuje kod produkcyjny (odwraca predykat ograniczenia, zamienia 409 na 400), test robi się czerwony, plik wraca przez `git checkout --`. Test, który nie czerwienieje na zepsutym kodzie, niczego nie chroni. To się da pokazać w 30 sekund.
- **Kolejność faz wynika z architektury.** Najpierw baza (V1 z `EXCLUDE USING gist`, test SQL), potem encje (bo `ddl-auto=validate`), na końcu UI. Odmowa 409 przyszła z bazy już w fazie 1; serwis tylko ją tłumaczy. W kodzie nie ma żadnego `if (overlaps)`.
- **Slajd 29: przegląd porównuje kod z planem, nie z gustem.** Scorecard 6 wymiarów; Plan Adherence PASS, bo każdy plik z „Changes Required” jest w diffie i nic poza zakresem. Ustalenia mają wagę i osobno „wpływ” (wysiłek decyzji).
- **Triage to decyzje, nie lista życzeń.** F2 naprawione od ręki (lista nie mogła przeczyć odmowie), F3–F5 świadomie pominięte z powodem, F1 przyjęte z listą kroków dla człowieka. Każda decyzja jest zapisana w `impl-review.md`.
- **Most do etapu 06:** S-01 jest `in-progress`, nie `done`. Warunek zamknięcia z przeglądu planu (test dwóch równoczesnych żądań + e2e) nadal czeka; `/pmc-archive` nie przejdzie.

## Problemy i obejścia

- **Brak subagentów.** `/pmc-implement` poleca delegować fazę do subagenta, a `/pmc-impl-review` uruchamia dwóch subagentów (dryf planu oraz bezpieczeństwo i wzorce). Narzędzia `Task` nie było w sesji (jak w etapach 03–04), więc kod i przegląd zrobił jeden agent w głównym kontekście. **Przegląd jest więc samoprzeglądem**: ten sam agent pisał kod i go oceniał. Ustalenia F1–F5 są prawdziwe, ale recenzent z zewnątrz pewnie znalazłby inne. Na żywo w świeżej sesji przegląd wypadnie mocniej.
- **Komunikaty commitów wbrew skillowi.** Skill proponuje Conventional Commits (`feat(<change-id>): … (p1)`), a polecenie etapu i AGENTS.md wymagają `05: faza N — …` po polsku. Wygrała konwencja repo; na żywo prezenter wybiera „Override entirely”.
- **Bramki ręczne nie zatrzymały przebiegu.** Skill każe czekać na człowieka po każdej fazie. W trybie autonomicznym kroki ręczne 1.3 i 2.3 zostały `[ ]` przy commitach faz, a sprawdzono je razem po fazie 3, przy jednym uruchomieniu aplikacji. Odhaczono je w commicie epilogu. Sprawdzał agent (psql, curl, Playwright MCP), nie człowiek; stąd F1 i lista niżej.
- **Faza 1 bramkowana `./mvnw test`, nie `verify`.** Polecenie etapu każe użyć `./mvnw verify`. Faza 1 przeszła `./mvnw test`; od fazy 2 bramką było `./mvnw verify` (22/22), a przegląd uruchomił `verify` ponownie na HEAD. Bez failsafe `verify` to `test` + `package`, więc różnica nie zmienia wyniku.
- **Raport przeglądu zapisany od razu z decyzjami.** Skill zapisuje raport z `Decision: PENDING`, a decyzje wpisuje po triage. Tu triage przebiegł w myślach agenta przed zapisem, więc plik powstał od razu z decyzjami. Na żywo prezenter zobaczy najpierw `PENDING`.
- **Odpowiedzi na pytania skilla nie były wyświetlane.** Zakaz AskUserQuestion: agent nie pokazywał okienek, tylko podejmował decyzje według formatu pytań skilla. Pytania w tym logu są odtworzone z kontraktu skilla po fakcie; sformułowania na żywo będą trochę inne, decyzje powinny być te same.
- **Pierwsza próba zapisu plików backendu nie powiodła się.** Jeden duży skrypt bash z wieloma heredocami padł na parsowaniu (`unexpected EOF`) i nic nie zapisał. Pliki zapisano osobno narzędziem Write.
- **Pierwsze uszkodzenie we froncie było nieważne.** Zamiana warunku na `false` dała błąd kompilacji TS (`'error' is of type 'unknown'`), a nie czerwony test. Nie uznano tego za PASS i powtórzono z uszkodzeniem behawioralnym (stały komunikat zamiast `detail`).
- **Przeglądarka sprawdziła kod sprzed poprawki F2.** Kroki w UI (Playwright) i zrzut ekranu pochodzą z `1a2de4b`; odświeżenie listy po 409 (F2, `91288c3`) potwierdza test komponentu z break-checkiem, nie przeglądarka. Krok 3 niezależnej weryfikacji sprawdza to ręcznie.
- **Zrzut ekranu poza repo.** Playwright MCP może zapisywać tylko do `C:\Claude\PMC skills\.playwright-mcp`; plik skopiowano do `demo/screenshots/05-konflikt-409.png`.
- **Procesy i baza po sprawdzeniu.** Zatrzymano tylko własne procesy po PID z `netstat` (backend 46428, ng serve 76972 z dzieckiem), bez hurtowego `taskkill java.exe`. Przed `docker compose down` usunięto wypożyczenia z testów (`DELETE FROM loan`); wolumen `pgdata` został z danymi startowymi.
- **Odstępstwo od AGENTS.md trwa.** Reguła wymaga testu dwóch równoczesnych żądań przy zmianie logiki niezmiennika. Zgodnie z planem (etap 04, poprawka F1) test jest w etapie 06; roadmapa trzyma S-01 jako `in-progress`.
- **Jackson 3 / Boot 4 bez niespodzianek.** `ddl-auto=validate` przyjął `text`/`bigserial`/`timestamptz` bez `columnDefinition`, `LocalDate` serializuje się jako `"YYYY-MM-DD"`, `@AutoConfigureMockMvc` z pakietu `org.springframework.boot.webmvc.test.autoconfigure` działa. Testy API przeszły za pierwszym razem.

### Niezależna weryfikacja (do wykonania przez Piotra)

Wynik sprawdził tylko agent, który go napisał (kanał: curl + psql + Playwright MCP w tej samej sesji). Sprawdź sam, w katalogu repo:

1. `cd backend && ./mvnw verify` → `BUILD SUCCESS`, 22 testy (Docker musi działać).
2. `cd frontend && npx ng test --watch=false` → 2 passed; `npm run build` → bez błędów.
3. Uruchom aplikację wg „Jak uruchomić aplikację”, otwórz `http://localhost:4200`: Anna + jutro–pojutrze + „Wypożycz” przy Projektor Epson #1 → komunikat sukcesu; zmień na Jana, kliknij ten sam przycisk → czerwony komunikat „Ten sprzęt jest już wypożyczony…” i wiersz „Zajęty w tym terminie”.
4. Ustaw „Od” na dzień zwrotu Anny → projektor „Dostępny”, wypożyczenie się udaje.
5. `git diff --name-status 04-plan 05-impl` → tylko `backend/`, `frontend/`, `context/changes/wypozyczenie-z-odmowa-konfliktu/`, `context/foundation/roadmap.md`, `demo/`.

## Czas

- faza 1 (migracje + test SQL, bramki, break-check, commit): ~4–5 min
- faza 2 (encje, 3 endpointy, handler, 14 testów API; `./mvnw verify` ~1 min): ~6–8 min
- faza 3 (ekran Angular + testy komponentu, build): ~4–5 min
- uruchomienie aplikacji i kroki ręczne (curl, klikanie w UI): ~3 min
- `/pmc-impl-review` + triage 5 ustaleń + poprawka F2: ~4–5 min
- commit i tag: ~0,5 min

Razem: **~22–27 min** na żywo, za dużo na jeden slajd. Wersja skrócona (~10 min): pokazać na żywo tylko fazę 1 z break-checkiem, fazy 2–3 przełączyć z tagu `05-impl` (`git checkout 05-impl`), uruchomić aplikację i kliknąć konflikt, potem `/pmc-impl-review` z triage.
