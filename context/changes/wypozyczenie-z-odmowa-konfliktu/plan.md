# Wypożyczenie z odmową konfliktu (S-01) — plan implementacji

## Overview

Pierwszy pionowy wycinek roadmapy (S-01, gwiazda przewodnia): pracownik wybiera siebie z listy użytkowników, widzi listę sprzętu z dostępnością w wybranym zakresie dat i wypożycza egzemplarz na zakres `[od, do)`. Nakładający się termin kończy się odmową HTTP 409 z czytelnym komunikatem widocznym w UI. Niezmiennik #1 egzekwuje baza (`EXCLUDE USING gist`), a serwis tylko tłumaczy naruszenie na 409.

## Current State Analysis

- Backend to sam szkielet: klasa startowa `backend/src/main/java/com/example/wypozyczalnia/WypozyczalniaApplication.java`, brak encji, kontrolerów i migracji (katalog `db/migration` nie istnieje).
- `backend/pom.xml`: Spring Boot 4.2.0, startery `webmvc`, `data-jpa`, `flyway` (+ `flyway-database-postgresql`), `validation`, `actuator`; testowe: osobne `*-test` startery, `spring-boot-testcontainers`, `testcontainers-postgresql` (Testcontainers 2).
- `backend/src/main/resources/application.properties`: `ddl-auto=validate`, `open-in-view=false`, baza z `docker-compose.yml` (`postgres:16-alpine`, `localhost:5432`, `wypozyczalnia`/`wypozyczalnia`).
- `backend/src/test/java/com/example/wypozyczalnia/TestcontainersConfiguration.java`: `@ServiceConnection` na `org.testcontainers.postgresql.PostgreSQLContainer` z obrazem `postgres:16-alpine`. Jedyny test: `WypozyczalniaApplicationTests.contextLoads`.
- Frontend: Angular 21 standalone, `frontend/src/app/app.routes.ts` pusta tablica tras, `app.config.ts` bez `provideHttpClient`, `app.spec.ts` sprawdza domyślny nagłówek „Hello, frontend” (zepsuje się po wymianie `app.html`). `npx ng test --watch=false` działa nieinteraktywnie (vitest, 2/2 zielone, sprawdzone 2026-12-01).
- Brak `context/foundation/lessons.md`.

## Desired End State

- `docker compose up -d --wait` + `cd backend && ./mvnw spring-boot:run` stawia API na `localhost:8080` ze schematem z Flyway i danymi startowymi (użytkownicy, sprzęt).
- `GET /api/users`, `GET /api/equipment?from=&to=`, `POST /api/loans` działają zgodnie z kontraktem z Fazy 2.
- `cd frontend && npm start` pokazuje jeden ekran: wybór użytkownika, zakres dat, lista sprzętu z dostępnością, przycisk „Wypożycz”; konflikt pokazuje komunikat z odpowiedzi 409.
- `cd backend && ./mvnw test` i `cd frontend && npx ng test --watch=false` są zielone.

### Key Discoveries:

- Kontrakt niezmiennika jest już zapisany w `AGENTS.md` (sekcja „Twarde reguły”): `EXCLUDE USING gist (equipment_id WITH =, daterange(start_date, end_date, '[)') WITH &&) WHERE (returned_at IS NULL)`; zmiany schematu tylko nowym `V<n>__opis.sql`.
- PRD FR-001 (notka Socrates) rozstrzyga niewiadomą z roadmapy S-01: dostępność na liście dotyczy **zakresu dat wybranego przez pracownika**, nie dnia dzisiejszego (product owner odrzucił wersję „lista bez dostępności”).
- `ddl-auto=validate` wymusza zgodność encji JPA ze schematem z migracji, więc encje powstają dopiero po migracji (Faza 2 po Fazie 1).
- Testcontainers 2: pakiet `org.testcontainers.postgresql` (nie `org.testcontainers.containers`).

## What We're NOT Doing

- **Test współbieżności (dwa równoczesne żądania) — świadome odstępstwo od reguły z `AGENTS.md`.** Reguła mówi: „Każda zmiana tej logiki wymaga testu integracyjnego na Testcontainers, także dla dwóch równoczesnych żądań”, a ryzyko S-01 w roadmapie mówi, że wycinek obejmuje test współbieżności. Ochrona istnieje od Fazy 1 (ograniczenie `EXCLUDE` w bazie działa niezależnie od liczby równoczesnych transakcji); w tym change odkładamy tylko **dowód**. Test powstaje w osobnym etapie jakości (etap 06: `/pmc-test-plan`, `/pmc-tdd`). **S-01 nie może dostać statusu `done` ani trafić do `/pmc-archive`, zanim ten test nie przejdzie.** Ten warunek jest też zapisany w `change.md` (`## Notes`) i w roadmapie (S-01 → `Blockers`), bo to te pliki czytają `/pmc-archive` i `/pmc-roadmap` (poprawka F1 z przeglądu planu).
- Testy e2e w Playwright (etap 06: `/pmc-e2e`).
- Zwrot sprzętu (S-02), widok przeterminowanych (S-03), dodawanie sprzętu przez admina (S-04).
- Role użytkowników (pracownik / administrator) — pierwszy raz potrzebne w S-02 (kto może zwrócić); tam dojdzie kolumna nową migracją.
- Endpoint zwrotu, mimo że kolumna `returned_at` powstaje już teraz (jest częścią predykatu ograniczenia).
- Prawdziwa autentykacja, SSO, CORS, potok CI, wdrożenie produkcyjne, paginacja, i18n.
- Sprawdzanie konfliktu w Javie przed zapisem jako zabezpieczenie (dozwolone byłoby tylko jako UX, i też go nie robimy).

## Implementation Approach

Baza jest jedynym strażnikiem niezmiennika: wstawienie wypożyczenia idzie prosto do tabeli, a naruszenie ograniczenia wykluczającego (SQLState `23P01`) handler zamienia na 409. Walidacje „od ≥ dziś”, „od < do”, „do − od ≤ 14 dni” sprawdza serwis (400), a dwie ostatnie dubluje `CHECK` w bazie. Dostępność na liście liczona jest tym samym predykatem nakładania `[)` co ograniczenie, więc lista i odmowa nie mogą sobie przeczyć. Frontend to jeden ekran bez routingu wielostronicowego, z proxy `/api` do backendu.

## Critical Implementation Details

- **Timing & lifecycle:** wstawienie musi zostać wypchnięte do bazy w trakcie obsługi żądania (`saveAndFlush` albo zapis przez `JdbcTemplate`), żeby wyjątek z naruszenia ograniczenia pojawił się w serwisie/handlerze, a nie przy commicie poza zasięgiem mapowania.
- **Mapowanie błędów:** na 409 mapujemy **wyłącznie** SQLState `23P01` (albo nazwę ograniczenia `loan_no_overlap`). `23514` (CHECK) → 400, każde inne naruszenie integralności nie może udawać konfliktu terminów.
- **Daty w testach API (Faza 2):** reguła „od ≥ dziś” sprawia, że daty zakodowane na sztywno (np. 10.12) przestaną przechodzić za tydzień. Aplikacja ma bean `Clock` (strefa `Europe/Warsaw`), a testy API liczą daty względem `LocalDate.now(clock)`. Test SQL z Fazy 1 używa stałych dat z przyszłości.
- **Izolacja testów:** kontekst Springa i kontener są współdzielone między klasami testów, a dane startowe z migracji też. Każda klasa testów z wypożyczeniami czyści tabelę `loan` w `@BeforeEach` (dane startowe sprzętu i użytkowników zostają).

## Phase 1: Schemat bazy z ograniczeniem wykluczającym i dane startowe

### Overview

Migracje Flyway tworzą tabele, ograniczenie `EXCLUDE USING gist` i dane startowe. Test integracyjny dowodzi na poziomie SQL, że baza sama odmawia nakładających się aktywnych wypożyczeń.

### Changes Required:

#### 1. Migracja schematu

**File**: `backend/src/main/resources/db/migration/V1__schemat_wypozyczen.sql`

**Intent**: Utworzyć rozszerzenie i trzy tabele; niezmiennik #1 i walidacje zakresu zapisać w bazie, żeby żadna ścieżka kodu nie mogła ich ominąć.

**Contract**:
- `CREATE EXTENSION IF NOT EXISTS btree_gist;`
- `app_user(id bigserial PK, name text NOT NULL UNIQUE)` (nazwa `app_user`, bo `user` to słowo zastrzeżone w PostgreSQL).
- `equipment(id bigserial PK, name text NOT NULL, category text NOT NULL)`.
- `loan(id bigserial PK, equipment_id bigint NOT NULL FK → equipment, user_id bigint NOT NULL FK → app_user, start_date date NOT NULL, end_date date NOT NULL, returned_at timestamptz NULL)` z ograniczeniami (`returned_at` jest tu, bo należy do predykatu ograniczenia; bez kolumn „na zapas”, np. `created_at`):
  - `CONSTRAINT loan_dates_order CHECK (end_date > start_date)`
  - `CONSTRAINT loan_max_14_days CHECK (end_date - start_date <= 14)`
  - `CONSTRAINT loan_no_overlap EXCLUDE USING gist (equipment_id WITH =, daterange(start_date, end_date, '[)') WITH &&) WHERE (returned_at IS NULL)`
- „Od ≥ dziś” NIE trafia do `CHECK` (zależy od bieżącej daty; walidacja w serwisie).

#### 2. Dane startowe

**File**: `backend/src/main/resources/db/migration/V2__dane_startowe.sql`

**Intent**: S-01 potrzebuje listy użytkowników i sprzętu, a dodawanie sprzętu przychodzi dopiero w S-04 (niewiadoma z roadmapy S-01, rozstrzygnięta: migracja). Świadoma decyzja demo: dane startowe w wersjonowanej migracji trafiłyby też na produkcję; dla tego projektu (tylko lokalnie) to akceptowalne.

**Contract**: 5 użytkowników (np. „Anna Kowalska”, „Jan Nowak”, …) i 8 egzemplarzy w kategoriach laptop / projektor / kamera (np. „Projektor Epson #1”, „Projektor Epson #2”, „Laptop Dell #1”, …). Brak wypożyczeń w danych startowych.

#### 3. Test schematu

**File**: `backend/src/test/java/com/example/wypozyczalnia/SchemaMigrationTests.java`

**Intent**: Udowodnić niezmiennik i walidacje na poziomie SQL, zanim powstanie jakikolwiek kod serwisu.

**Contract**: `@SpringBootTest` + `@Import(TestcontainersConfiguration.class)`, `JdbcTemplate`, czyszczenie `loan` w `@BeforeEach`. Przypadki na stałych datach (np. od 2030-01-10; baza nie ma reguły „od ≥ dziś”, a bean `Clock` powstaje dopiero w Fazie 2):
- dane startowe: 5 użytkowników, 8 egzemplarzy;
- dwa nakładające się aktywne wypożyczenia tego samego egzemplarza → drugie odrzucone z SQLState `23P01`;
- sąsiadujące `[a, b)` i `[b, c)` → oba przyjęte;
- nakładające się, gdy pierwsze ma `returned_at` ustawione → drugie przyjęte;
- ten sam termin na różnych egzemplarzach → oba przyjęte;
- `end_date - start_date = 15` → `23514`; `end_date = start_date` → `23514`.

### Success Criteria:

#### Automated Verification:

- Test schematu przechodzi: `cd backend && ./mvnw test -Dtest=SchemaMigrationTests`
- Cały zestaw testów backendu przechodzi: `cd backend && ./mvnw test`

#### Manual Verification:

- Na bazie z compose (`docker compose up -d --wait`, potem `cd backend && ./mvnw spring-boot:run`) polecenie `docker exec wypozyczalnia-db psql -U wypozyczalnia -c '\d loan'` pokazuje `loan_no_overlap` jako `EXCLUDE USING gist`

**Implementation Note**: Po zielonej weryfikacji automatycznej zatrzymaj się na ręczne potwierdzenie przed Fazą 2.

---

## Phase 2: API: lista użytkowników, sprzęt z dostępnością, wypożyczenie z 409

### Overview

Trzy endpointy, walidacja wejścia i mapowanie naruszenia ograniczenia na 409 z czytelnym komunikatem po polsku. Testy integracyjne Testcontainers dla ścieżki szczęśliwej i konfliktu sekwencyjnego.

### Changes Required:

#### 1. Encje i repozytoria

**File**: `backend/src/main/java/com/example/wypozyczalnia/` (pakiety `user`, `equipment`, `loan`)

**Intent**: Odwzorować tabele z Fazy 1; `ddl-auto=validate` sprawdzi zgodność przy starcie.

**Contract**: encje `AppUser`, `Equipment`, `Loan` (z `returnedAt` jako `Instant`, nullable). Repozytorium sprzętu ma zapytanie natywne zwracające sprzęt z flagą dostępności dla zakresu `[from, to)`: egzemplarz jest dostępny, gdy NIE istnieje `loan` z `returned_at IS NULL` i `daterange(start_date, end_date, '[)') && daterange(:from, :to, '[)')`.

#### 2. Zegar

**File**: `backend/src/main/java/com/example/wypozyczalnia/ClockConfig.java`

**Intent**: Jedno źródło „dzisiaj” dla walidacji i testów.

**Contract**: bean `Clock` w strefie `Europe/Warsaw`.

#### 3. Endpointy

**File**: kontrolery w pakietach `user`, `equipment`, `loan`

**Intent**: Dostarczyć dane do ekranu S-01 i przyjąć wypożyczenie. `GET /api/users` wynika z FR-008 (wybór użytkownika z listy), który należy do S-01.

**Contract**:
- `GET /api/users` → `200 [{ "id": 1, "name": "Anna Kowalska" }]`.
- `GET /api/equipment?from=YYYY-MM-DD&to=YYYY-MM-DD` → `200 [{ "id", "name", "category", "available": true|false }]`. Bez parametrów: `from = dziś`, `to = jutro`. `to <= from` → 400.
- `POST /api/loans`, nagłówek `X-User-Id: <id>`, body `{ "equipmentId", "startDate", "endDate" }` → `201` z `{ "id", "equipmentId", "userId", "startDate", "endDate" }`.
- Brak / nieznany `X-User-Id` → 400; nieznany `equipmentId` → 404.

#### 4. Walidacja i mapowanie błędów

**File**: `backend/src/main/java/com/example/wypozyczalnia/loan/LoanService.java`, `backend/src/main/java/com/example/wypozyczalnia/ApiExceptionHandler.java`

**Intent**: Walidacje biznesowe w serwisie (400), konflikt wyłącznie z bazy (409). Odpowiedzi błędów jako `ProblemDetail` (RFC 9457, wbudowane w Spring), pole `detail` po polsku, gotowe do pokazania w UI.

**Contract**:
- `startDate < dziś` → 400, `detail`: „Nie można wypożyczyć sprzętu z datą w przeszłości.”
- `endDate <= startDate` → 400, „Data zwrotu musi być późniejsza niż data wypożyczenia.”
- `endDate - startDate > 14 dni` → 400, „Wypożyczenie może trwać najwyżej 14 dni.” (zakres `[od, do)`: dokładnie 14 dni jest dozwolone).
- Naruszenie z SQLState `23P01` → 409, `detail`: „Ten sprzęt jest już wypożyczony w wybranym terminie. Wybierz inny termin lub inny egzemplarz.”
- `23514` (gdyby walidacja serwisu została ominięta) → 400; inne `DataIntegrityViolationException` → 500 (nigdy 409).
- Zapis przez `saveAndFlush` w transakcji serwisu, żeby naruszenie wyszło w trakcie żądania.

#### 5. Testy integracyjne API

**File**: `backend/src/test/java/com/example/wypozyczalnia/LoanApiTests.java`, `backend/src/test/java/com/example/wypozyczalnia/EquipmentApiTests.java`

**Intent**: Ścieżka szczęśliwa i konflikt sekwencyjny przez HTTP na prawdziwym PostgreSQL; nazwane przypadki brzegowe.

**Contract**: `@SpringBootTest` + MockMvc (`spring-boot-starter-webmvc-test`; w Boot 4 adnotacja to `org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc`, nie pakiet z Boot 3) + `@Import(TestcontainersConfiguration.class)`, czyszczenie `loan` w `@BeforeEach`, daty względem `LocalDate.now(clock)`. Przypadki `LoanApiTests`:
- wolny termin → 201;
- drugie wypożyczenie tego samego egzemplarza na nakładający się termin → 409 z `detail` zawierającym „już wypożyczony”;
- sąsiadujące `[a, b)` i `[b, c)` → 201 i 201;
- ten sam termin, inny egzemplarz → 201;
- dokładnie 14 dni → 201; 15 dni → 400;
- `startDate == endDate` → 400; `startDate` wczoraj → 400;
- brak nagłówka `X-User-Id` → 400; nieznany `equipmentId` → 404.

Przypadki `EquipmentApiTests`: po wypożyczeniu egzemplarza na `[d, d+3)` jest on `available: false` dla `from=d+1&to=d+2` i `available: true` dla `from=d+3&to=d+5`; `GET /api/users` zwraca 5 użytkowników.

### Success Criteria:

#### Automated Verification:

- Testy API przechodzą: `cd backend && ./mvnw test -Dtest='LoanApiTests,EquipmentApiTests'`
- Cały zestaw testów backendu przechodzi: `cd backend && ./mvnw test`

#### Manual Verification:

- Na uruchomionym backendzie dwa kolejne `curl -i -X POST localhost:8080/api/loans -H 'X-User-Id: 1' -H 'Content-Type: application/json' -d '{"equipmentId":1,"startDate":"<jutro>","endDate":"<jutro+2>"}'` zwracają kolejno `201` i `409` z polskim `detail`

**Implementation Note**: Po zielonej weryfikacji automatycznej zatrzymaj się na ręczne potwierdzenie przed Fazą 3.

---

## Phase 3: Frontend Angular: wybór użytkownika, lista sprzętu, wypożyczenie i komunikat konfliktu

### Overview

Jeden ekran: selektor użytkownika, zakres dat (`<input type="date">`), tabela sprzętu z dostępnością dla tego zakresu, przycisk „Wypożycz” przy każdym egzemplarzu, komunikat sukcesu albo treść `detail` z 409/400.

### Changes Required:

#### 1. Proxy i HttpClient

**File**: `frontend/proxy.conf.json`, `frontend/angular.json`, `frontend/src/app/app.config.ts`

**Intent**: Dev server przekazuje `/api` do `localhost:8080`, więc nie potrzebujemy CORS w backendzie.

**Contract**: `proxy.conf.json` z `"/api": { "target": "http://localhost:8080" }`, wpięty w `serve.options.proxyConfig`; `provideHttpClient()` w `appConfig`.

#### 2. Serwis API i bieżący użytkownik

**File**: `frontend/src/app/api.service.ts`

**Intent**: Jedno miejsce wywołań HTTP i stanu „kim jestem”.

**Contract**: `users()`, `equipment(from, to)`, `createLoan(userId, { equipmentId, startDate, endDate })` (ten ostatni ustawia nagłówek `X-User-Id`). Bieżący użytkownik jako signal w komponencie albo serwisie (bez localStorage).

#### 3. Ekran wypożyczeń

**File**: `frontend/src/app/app.ts`, `frontend/src/app/app.html`, `frontend/src/app/app.scss`

**Intent**: Zastąpić szablon startowy ekranem S-01.

**Contract**: `<select>` użytkowników; dwa `<input type="date">` z etykietami „Od (pierwszy dzień)” i „Do (dzień zwrotu — od tego dnia sprzęt jest wolny)” (domyślnie dziś i jutro, czyli 1 dzień; `min` = dziś), żeby zakres `[od, do)` był widoczny i jednodniowe wypożyczenie nie kończyło się zaskakującym 400; po zmianie zakresu odświeżenie listy; tabela: nazwa, kategoria, „Dostępny” / „Zajęty w tym terminie”, przycisk „Wypożycz” (nieaktywny bez wybranego użytkownika). Po 201: komunikat „Wypożyczono: <nazwa>” i odświeżenie listy. Po 409/400: element z `role="alert"` pokazujący `detail` z odpowiedzi. Przycisk przy zajętym egzemplarzu pozostaje klikalny, żeby dało się pokazać 409 (odmowa przychodzi z backendu, nie z UI).

#### 4. Testy komponentu

**File**: `frontend/src/app/app.spec.ts`

**Intent**: Zastąpić test sprawdzający „Hello, frontend” testami ekranu; dowód, że komunikat 409 trafia do UI.

**Contract**: `HttpTestingController` (`provideHttpClient()`, `provideHttpClientTesting()`): (a) ekran renderuje użytkowników i sprzęt z zamockowanych odpowiedzi; (b) po kliknięciu „Wypożycz” i odpowiedzi 409 z `detail` „Ten sprzęt jest już wypożyczony…” element `[role=alert]` zawiera ten tekst.

### Success Criteria:

#### Automated Verification:

- Testy frontendu przechodzą: `cd frontend && npx ng test --watch=false`
- Build frontendu przechodzi: `cd frontend && npm run build`

#### Manual Verification:

- Przy działającym backendzie (`./mvnw spring-boot:run`) i `cd frontend && npm start`: wybór „Anna Kowalska”, zakres jutro–pojutrze, „Wypożycz” przy „Projektor Epson #1” → komunikat sukcesu, egzemplarz „Zajęty w tym terminie”
- Zmiana użytkownika na „Jan Nowak”, ten sam zakres, „Wypożycz” przy tym samym projektorze → widoczny komunikat konfliktu z treścią z 409
- Zakres zaczynający się w dniu zwrotu Anny → ten sam projektor „Dostępny” i wypożyczenie się udaje (zakres półotwarty)
- Etykiety pól dat mówią, że dzień zwrotu nie jest wliczony

**Implementation Note**: Po zielonej weryfikacji automatycznej zatrzymaj się na ręczne potwierdzenie.

---

## Testing Strategy

### Unit Tests:

- Frontend: test komponentu z `HttpTestingController` (renderowanie listy, komunikat 409).

### Integration Tests:

- `SchemaMigrationTests` (Faza 1): niezmiennik i `CHECK` na poziomie SQL.
- `LoanApiTests`, `EquipmentApiTests` (Faza 2): ścieżka szczęśliwa, konflikt sekwencyjny, granice `[od, do)`, 14 dni, przeszłość, nagłówek użytkownika.
- **Poza tym change:** test dwóch równoczesnych żądań (etap 06, `/pmc-test-plan` + `/pmc-tdd`) i e2e Playwright (`/pmc-e2e`). Warunek zamknięcia S-01: oba istnieją i przechodzą.

### Manual Testing Steps:

1. `docker compose up -d --wait`, `cd backend && ./mvnw spring-boot:run`, `cd frontend && npm start`, otwórz `http://localhost:4200`.
2. Wypożycz projektor jako jedna osoba, potem spróbuj jako druga na nakładający się termin → komunikat konfliktu.
3. Wypożycz ten sam projektor od dnia zwrotu pierwszej osoby → sukces.

## Performance Considerations

Skala ~200 egzemplarzy i kilkadziesiąt wypożyczeń dziennie: zapytanie dostępności bez paginacji. Indeks GiST tworzony przez `EXCLUDE` obsługuje też predykat nakładania w zapytaniu listy.

## Migration Notes

Pierwsze migracje w projekcie (V1, V2). `btree_gist` jest rozszerzeniem „trusted” od PostgreSQL 13, więc właściciel bazy z compose może je utworzyć bez superusera; w Testcontainers użytkownik i tak jest superuserem. Wycofanie na etapie demo: `docker compose down -v`.

## References

- Roadmapa: `context/foundation/roadmap.md` (S-01, niewiadome: dane startowe, dostępność)
- PRD: `context/foundation/prd.md` (US-01, FR-001, FR-002, FR-003, FR-008, Business Logic)
- Twarde reguły: `AGENTS.md` (niezmiennik #1, migracje, Testcontainers 2)
- Konfiguracja testów: `backend/src/test/java/com/example/wypozyczalnia/TestcontainersConfiguration.java`
- Szablon do zastąpienia: `frontend/src/app/app.spec.ts` (test „Hello, frontend”)

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Schemat bazy z ograniczeniem wykluczającym i dane startowe

#### Automated

- [x] 1.1 Test schematu przechodzi: `cd backend && ./mvnw test -Dtest=SchemaMigrationTests` — 7b2266f
- [x] 1.2 Cały zestaw testów backendu przechodzi: `cd backend && ./mvnw test` — 7b2266f

#### Manual

- [x] 1.3 `\d loan` na bazie z compose pokazuje `loan_no_overlap` jako `EXCLUDE USING gist`

### Phase 2: API: lista użytkowników, sprzęt z dostępnością, wypożyczenie z 409

#### Automated

- [x] 2.1 Testy API przechodzą: `cd backend && ./mvnw test -Dtest='LoanApiTests,EquipmentApiTests'` — df38485
- [x] 2.2 Cały zestaw testów backendu przechodzi: `cd backend && ./mvnw test` — df38485

#### Manual

- [x] 2.3 Dwa kolejne `curl` POST /api/loans zwracają 201, potem 409 z polskim `detail`

### Phase 3: Frontend Angular: wybór użytkownika, lista sprzętu, wypożyczenie i komunikat konfliktu

#### Automated

- [x] 3.1 Testy frontendu przechodzą: `cd frontend && npx ng test --watch=false` — 1a2de4b
- [x] 3.2 Build frontendu przechodzi: `cd frontend && npm run build` — 1a2de4b

#### Manual

- [x] 3.3 Wypożyczenie projektora jako Anna kończy się sukcesem i statusem „Zajęty w tym terminie”
- [x] 3.4 Ten sam projektor i termin jako Jan pokazuje komunikat konfliktu z 409
- [x] 3.5 Zakres od dnia zwrotu Anny jest dostępny i wypożyczenie się udaje
- [x] 3.6 Etykiety pól dat mówią, że dzień zwrotu nie jest wliczony
