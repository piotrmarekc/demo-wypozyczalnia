<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Wypożyczenie z odmową konfliktu (S-01)

- **Plan**: context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md
- **Scope**: Full plan
- **Reviewed phases**: 1, 2, 3
- **Date**: 2026-12-01
- **Verdict**: APPROVED
- **Findings**: 0 critical, 2 warnings, 3 observations

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| Plan Adherence | PASS |
| Scope Discipline | PASS |
| Safety & Quality | WARNING |
| Architecture | PASS |
| Pattern Consistency | PASS |
| Success Criteria | WARNING |

Dowody: `./mvnw verify` zielone (22 testy: 7 schematu, 10 API wypożyczeń, 4 API sprzętu, 1 kontekst; Testcontainers, postgres:16-alpine), `npx ng test --watch=false` 2/2, `npm run build` zielone. Każdy plik z „Changes Required” jest w diffie `04-plan..HEAD`. Poza planem: tylko `demo/screenshots/05-konflikt-409.png` i zmiany statusów w `change.md` i roadmapie. Ograniczenie `loan_no_overlap` jest jedynym strażnikiem niezmiennika; serwis nie sprawdza konfliktu w Javie (zgodnie z „What We're NOT Doing”).

## Findings

### F1 — Kroki ręczne odhaczył agent, nie człowiek

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md (Progress 1.3, 2.3, 3.3–3.6)
- **Detail**: Kroki ręczne są `[x]`, ale sprawdził je ten sam agent, który pisał kod: `psql \d loan`, dwa `curl` (201, potem 409) i Playwright MCP (Anna → sukces, Jan → alert 409, zakres od dnia zwrotu → sukces, etykiety dat). Dowody są w logu etapu i na zrzucie `demo/screenshots/05-konflikt-409.png`, ale nie ma potwierdzenia od człowieka.
- **Fix**: Dodaj do logu etapu krótką listę kroków do ręcznego sprawdzenia przez prezentera i podaj wprost, jakim kanałem agent potwierdził wynik.
- **Decision**: ACCEPTED — lista kroków dla Piotra w `demo/stages/05-impl.md` („Niezależna weryfikacja”); kanał agenta: curl + psql + Playwright MCP.

### F2 — Po odmowie 409 lista sprzętu nie jest odświeżana

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: frontend/src/app/app.ts (`rent`, gałąź `error`)
- **Detail**: Po 201 ekran przeładowuje dostępność, po 409 już nie. Jeśli ktoś inny wypożyczył egzemplarz po załadowaniu listy, pracownik widzi alert „już wypożyczony”, a w tabeli wciąż „Dostępny”. Lista i odmowa sobie przeczą, a plan chce tego uniknąć.
- **Fix**: W gałęzi `error` przy statusie 409 wywołaj `loadEquipment()`, a komunikat konfliktu ustaw po przeładowaniu, żeby nie zniknął.
- **Decision**: FIXED (Fix now)

### F3 — Domyślne odpowiedzi 400 Springa mają angielski `detail`

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: backend/src/main/java/com/example/wypozyczalnia/ApiExceptionHandler.java
- **Detail**: Własne 400, 404 i 409 mają polski `detail`. Błędy z bazowego `ResponseEntityExceptionHandler` (zły JSON, brak `equipmentId`, nienumeryczny `X-User-Id`) dostają domyślny angielski tekst Springa. UI z S-01 nie wysyła takich żądań (pola `type="date"`, przycisk nieaktywny bez użytkownika), więc pracownik tego nie zobaczy.
- **Fix**: Nadpisz `handleExceptionInternal` i ustaw polski `detail` dla odpowiedzi 400.
- **Decision**: SKIPPED — UI nie generuje takich żądań; wraca, gdy API dostanie innych klientów.

### F4 — Szybka zmiana dat może pokazać listę dla starego zakresu

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Safety & Quality
- **Location**: frontend/src/app/app.ts (`loadEquipment`)
- **Detail**: Każda zmiana daty wysyła nowe `GET /api/equipment` bez anulowania poprzedniego. Gdy odpowiedzi przyjdą w złej kolejności, tabela pokaże dostępność dla poprzedniego zakresu. Odmowa i tak przyjdzie z bazy (409), więc nie da się wypożyczyć podwójnie.
- **Fix**: Anuluj poprzednią subskrypcję przy nowym zapytaniu (np. `switchMap` na strumieniu zakresu dat).
- **Decision**: SKIPPED — lokalnie odpowiedzi trwają kilka ms; zapisane do etapu e2e.

### F5 — Brak testu mapowania 23514 → 400 i pozostałych naruszeń → 500

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Success Criteria
- **Location**: backend/src/main/java/com/example/wypozyczalnia/ApiExceptionHandler.java
- **Detail**: Testy dowodzą `23P01 → 409` (break-check: zamiana na 400 dała czerwony `LoanApiTests`). Gałęzie `23514 → 400` i „inne → 500, nigdy 409” z kontraktu Fazy 2 nie mają testu, bo serwis blokuje te przypadki wcześniej. Plan nie wymagał tych testów.
- **Fix**: Dodaj test jednostkowy handlera z `DataIntegrityViolationException` opakowującym `SQLException` z SQLState 23514 i 23503.
- **Decision**: SKIPPED — do planu testów w etapie 06 (`/pmc-test-plan`), razem z testem współbieżności.
