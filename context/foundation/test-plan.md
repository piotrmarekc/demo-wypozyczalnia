# Test Plan

> Phased test rollout for this project. Strategy is frozen at the top
> (§1–§5); cookbook patterns at the bottom (§6) fill in as phases ship.
> Read before writing any new test.
>
> Refresh: re-run `/pmc-test-plan --refresh` when stale (see §8).
>
> Last updated: 2026-12-01

## 1. Strategy

Testy w tym projekcie podlegają trzem nienegocjowalnym zasadom:

1. **Cost × signal.** Wygrywa najtańszy test, który daje prawdziwy sygnał
   dla danego ryzyka. Nie promuj testu do e2e, bo e2e „wydaje się
   bezpieczniejsze”. Nie kładź modelu wizji na deterministycznym diffie,
   który już łapie regresję.
2. **User concerns are first-class evidence.** Ryzyka zakotwiczone w „zespół
   boi się X, a awaria ujawniłaby się gdzieś w <obszar>” ważą tyle samo, co
   linie PRD czy dane hot-spotów.
3. **Risks are scenarios, not code locations.** Ten plan dokumentuje *co
   może się zepsuć* i *dlaczego uważamy to za prawdopodobne* — na podstawie
   dokumentów, wywiadu i *sygnału* z kodu (zmienność, struktura, baza
   testów). NIE twierdzi, że wie, która linia odpowiada za awarię. Tę wiedzę
   wytwarza `/pmc-research` w każdym etapie wdrożenia. Jeśli plan i badanie
   różnią się co do miejsca awarii, źródłem prawdy jest badanie.

Hot-spot scope used for likelihood weighting: `backend/src`, `frontend/src` (11 commitów w 30 dniach; wykluczono `target/`, `node_modules/`, `dist/`, `.angular/`, `context/`, `demo/`).

## 2. Risk Map

Scenariusze awarii biznesowej, uporządkowane wg wpływ × prawdopodobieństwo. Kolumna Source to dowód, który wyniósł ryzyko na listę, nie miejsce awarii w kodzie.

| # | Risk (failure scenario) | Impact | Likelihood | Source (evidence — not anchor) |
|---|---|---|---|---|
| 1 | Dwie osoby wypożyczają ten sam egzemplarz na nakładający się termin w tej samej chwili i obie dostają potwierdzenie (podwójne wypożyczenie, dokładnie błąd z Excela) | High | High | PRD Vision (l. 22–24), US-01 AC „co najwyżej jedno” (l. 58), NFR (l. 110), Success Criteria „zero podwójnych” (l. 37); interview Q1, Q2; hot-spot dir `backend/src/main/java/.../loan` (4 zmiany/30d) |
| 2 | Pracownik dostaje odmowę, ale UI jej nie pokazuje albo pokazuje sprzęt jako „Dostępny” obok komunikatu konfliktu — pracownik myśli, że ma projektor | High | Medium | PRD Guardrails „czytelny komunikat” (l. 44), FR-003 (l. 91); przegląd impl. 05 F2; hot-spot dir `frontend/src/app` (14 zmian/30d) |
| 3 | Granica półotwartego zakresu źle policzona: wypożyczenie zaczynające się w dniu zwrotu poprzedniego zostaje odrzucone (albo odwrotnie: dzień wspólny przechodzi) | Medium | Medium | PRD US-01 AC [od, do) (l. 56), FR-002 Socrates (l. 90); interview Q3 |
| 4 | Ominięcie walidacji UI bezpośrednim POST (data w przeszłości, > 14 dni, koniec ≤ początek, brak użytkownika) kończy się zapisem lub niejasnym 500 zamiast czytelnej odmowy | Medium | Medium | PRD US-01 AC (l. 59–60), Business Logic (l. 119); przegląd impl. 05 F5 (brak testu mapowania naruszenia CHECK); abuse lens: niezaufane dane wejściowe |
| 5 | Zwrócone wypożyczenie nadal blokuje termin albo zwrot cudzego wypożyczenia przez innego pracownika się udaje | High | Medium | PRD US-03 AC (l. 80), Access Control (l. 129); roadmap S-02 Risk (l. 99); abuse lens: autoryzacja/własność |
| 6 | Lista przeterminowanych pomija wypożyczenie po terminie albo pokazuje zwrócone (status liczony źle) | Medium | Low | PRD US-02 (l. 62–71), Reguła #2 (l. 121); roadmap S-03 Unknowns (l. 111) |

Ryzyka #5 i #6 dotyczą wycinków S-02 i S-03, których jeszcze nie ma w kodzie. Zostają na mapie jako kierunek, ale etap wdrożenia otwiera się dopiero razem z wycinkiem (bez kodu nie ma czego zepsuć).

### Risk Response Guidance

| Risk | What would prove protection | Must challenge | Context `/pmc-research` must ground | Likely cheapest layer | Anti-pattern to avoid |
|------|-----------------------------|----------------|--------------------------------------|-----------------------|-----------------------|
| #1 | N równoczesnych żądań o ten sam egzemplarz i wspólny dzień → dokładnie jedno przyjęte, reszta odmowa 409, w bazie dokładnie jedno aktywne wypożyczenie; żaden inny status (500, timeout) | „Skoro sekwencyjny test 409 jest zielony, współbieżność też działa” | gdzie egzekwowany jest niezmiennik (baza czy kod), poziom izolacji transakcji, translacja błędu bazy na 409, pula połączeń | integracja (prawdziwy Postgres w kontenerze, prawdziwe HTTP) | problem wyroczni: oczekiwana liczba sukcesów podniesiona z bieżącego zachowania zamiast z PRD; test sekwencyjny udający współbieżny |
| #2 | Po 409 użytkownik widzi komunikat konfliktu, a wiersz sprzętu „Zajęty w tym terminie” | „Status 409 z API = użytkownik wie, co się stało” | jak UI pobiera i odświeża dostępność, gdzie trafia `detail` | e2e (jeden scenariusz) + test komponentu | e2e dla każdego wariantu walidacji, który łapie integracja |
| #3 | Wypożyczenie [d, d+3) i [d+3, d+5) tego samego egzemplarza oba przyjęte; [d, d+3) i [d+2, d+4) — odmowa | „Porównanie dat w Javie = semantyka zakresu w bazie” | definicja zakresu w ograniczeniu i w zapytaniu o dostępność | integracja + jeden e2e (granica w UI) | asercja skopiowana z wyrażenia w kodzie |
| #4 | Każde z niedozwolonych wejść daje 400 z polskim komunikatem i nic nie zapisuje; nieznane naruszenie → 500 bez szczegółów bazy | „Walidacja w formularzu wystarczy” | kolejność walidacji serwisu i bazy, mapowanie kodów SQLState | integracja (API) | tylko happy path; mock repozytorium zamiast bazy |
| #5 | Po zwrocie ten sam termin znów daje się wypożyczyć; zwrot cudzego → 403/404 | „Jest wybór użytkownika, więc jest kontrola własności” | model tożsamości (nagłówek), predykat „aktywne” | integracja (API) | test tylko dla właściciela |
| #6 | Wypożyczenie z datą końca w przeszłości bez zwrotu jest na liście, zwrócone — nie | „Dane testowe da się utworzyć przez API” | jak wstawić dane z przeszłością z pominięciem walidacji, zegar | integracja (SQL fixture + API) | zamrożony „dziś” niezgodny z bazą |

Challenger findings: odrzucono ryzyko „awaria Dockera/Postgresa w trakcie pilota” (High × Low, należy do obserwowalności, PRD: brak HA); ryzyko „brak testu dla każdego endpointu” odrzucono jako pokrycie, nie scenariusz.

## 3. Phased Rollout

Każdy wiersz to etap wdrożenia. Etapy 1–2 zrealizowano w ramach zmiany S-01 (warunek zamknięcia z przeglądu planu), zamiast otwierać osobne foldery `testing-*`.

| # | Phase name | Goal (one line) | Risks covered | Test types | Status | Change folder |
|---|---|---|---|---|---|---|
| 1 | Współbieżność niezmiennika | Udowodnić, że równoczesne żądania nie dają podwójnego wypożyczenia, z dowodem czerwonego | #1, #3 | integration (Testcontainers, HTTP) | complete | context/changes/wypozyczenie-z-odmowa-konfliktu/ |
| 2 | Krytyczna ścieżka w przeglądarce | Udowodnić, że odmowa jest widoczna dla pracownika, a granica [od, do) działa w UI | #2, #3 | e2e (Playwright) | complete | context/changes/wypozyczenie-z-odmowa-konfliktu/ |
| 3 | Walidacja wejścia i nadużycia API | Zamknąć F5: każde niedozwolone wejście → 400, nieznane naruszenie → 500 | #4 | integration | not started | — |
| 4 | Zwrot i przeterminowane | Chronić zwrot (własność, zwolnienie terminu) i liczony status przy wycinkach S-02/S-03 | #5, #6 | integration | not started | — |
| 5 | Bramki jakości | Uruchomić `./mvnw verify` i Playwright w GitHub Actions na PR | cross-cutting | gates | not started | — |

## 4. Stack

| Layer | Tool | Version | Notes |
|---|---|---|---|
| unit (frontend) | Vitest przez `ng test` | 4.x | testy komponentu Angular w jsdom |
| integration (backend) | JUnit 5 + Spring Boot Test + Testcontainers | Boot 4.2, Testcontainers 2 | prawdziwy `postgres:16-alpine`; bez mocków bazy |
| e2e | Playwright | 1.x (osobny pakiet `e2e/`) | tylko ścieżki krytyczne; aplikacja z docker compose |
| (optional) AI-native | Playwright MCP — checked: 2026-12-01 | n/a | do eksploracji i zrzutów, nie jako bramka; deterministyczny Playwright wystarcza |

Profil bazy testów: **sparse** — konfiguracja Maven/Surefire i Vitest istnieje, 6 klas testów backendu w jednym katalogu + 1 spec frontendu, brak e2e przed etapem 06.

**Stack grounding tools (current session):**
- Docs: Context7 — not available in current session (tylko punkt uwierzytelnienia); oparto się na manifestach `pom.xml`, `package.json` i działających testach; checked: 2026-12-01
- Search: WebSearch (deferred) — nie użyto; wersje potwierdzone lokalnie; checked: 2026-12-01
- Runtime/browser: Playwright MCP — dostępny; użyty w etapie 05 do sprawdzenia ręcznego, w 06 zastąpiony testami Playwright; checked: 2026-12-01
- Provider/platform: GitHub MCP — dostępny, nie użyty (CI poza zakresem etapu 06, zob. §3 etap 5); checked: 2026-12-01

## 5. Quality Gates

| Gate | Where | Required? | Catches |
|---|---|---|---|
| `./mvnw verify` (integracja + współbieżność) | local | required after §3 Phase 1 | regresje niezmiennika, 409, walidacji |
| `npx ng test --watch=false` + `npm run build` | local | required | regresje komponentu i kompilacji |
| `npx playwright test` (e2e) | local | required after §3 Phase 2 | zepsuta ścieżka krytyczna w przeglądarce |
| CI na PR (GitHub Actions) | CI | planned — §3 Phase 5 | to samo, bez polegania na pamięci dewelopera |

## 6. Cookbook Patterns

### 6.1 Adding an integration test (API + baza)

- **Location**: `backend/src/test/java/com/example/wypozyczalnia/`, klasa `<Obszar>ApiTests`.
- **Pattern**: `@Import(TestcontainersConfiguration.class)` + `@SpringBootTest`; czyszczenie tabeli `loan` w `@BeforeEach`; daty względem wstrzykniętego `Clock`. Nie mockuj bazy.
- **Reference test**: `backend/src/test/java/com/example/wypozyczalnia/LoanApiTests.java`.
- **Run locally**: `cd backend && ./mvnw test -Dtest=LoanApiTests` (Docker musi działać).

### 6.2 Adding a concurrency test for an invariant

- **Pattern**: `webEnvironment = RANDOM_PORT` + JDK `HttpClient`; N wątków czeka na wspólny `CountDownLatch` startu; asercja na rozkład statusów (dokładnie jeden sukces, reszta 409, nic innego) ORAZ na stan w bazie. Wyrocznia z PRD, nie z kodu.
- **Proof of red**: przed uznaniem testu za ochronę usuń zabezpieczenie tymczasową migracją w `backend/src/test/resources/db/migration/` (nie commituj) i pokaż czerwony wynik; potem usuń plik i uruchom `./mvnw clean verify`.
- **Reference test**: `backend/src/test/java/com/example/wypozyczalnia/ConcurrentLoanTests.java`.

### 6.3 Adding an e2e test

- **Location**: `e2e/tests/*.e2e.ts` (osobny pakiet, żeby Vitest frontendu go nie zbierał).
- **Pattern**: selektory `getByRole` (combobox, row, button, alert, status); reset tabeli `loan` przed każdym testem; daty w przyszłości; jeden scenariusz na zachowanie widoczne dla użytkownika.
- **Reference test**: `e2e/tests/wypozyczenie-ok.e2e.ts` (wzorzec); przygotowanie danych przez API i sprzątanie bazy: `e2e/tests/support.ts`.
- **Run locally**: `docker compose up -d --wait`, `cd backend && ./mvnw -q -DskipTests package`, potem `cd e2e && npx playwright test` (Playwright sam uruchamia jar backendu i `ng serve` z `webServer` i zatrzymuje je po testach).

### 6.4 Per-rollout-phase notes

- Etap 1: sekwencyjny test 409 pozostał zielony przy sprawdzeniu „check-then-insert” w Javie bez ograniczenia w bazie; tylko test współbieżny zrobił się czerwony. Na niezmienionym kodzie test też był czerwony: przegrani wyścigu dostawali 500 (zakleszczenie przy sprawdzaniu ograniczenia), nie 409. Szczegóły: `demo/stages/06-tests.md`.
- Etap 2: celowe uszkodzenia (brak odświeżenia listy po 409, zakres `[]` w zapytaniu o dostępność) dały czerwony wynik na asercjach ryzyka; sprzątanie zostawia 0 wierszy także po czerwonym przebiegu.

## 7. What We Deliberately Don't Test

- **Wygląd i style ekranu** — prosty ekran wewnętrzny dla ~150 osób; zrzuty do prezentacji wystarczą. Wróć do tematu, gdy powstanie widok admina. (Source: interview Q5.)
- **Wydajność i HA** — kilkadziesiąt wypożyczeń dziennie, PRD wyklucza HA. (Source: interview Q5, PRD Non-Goals.)
- **Dane startowe użytkowników i sprzętu** — tymczasowe do S-04. (Source: interview Q5.)

## 8. Freshness Ledger

- Strategy (§1–§5) last reviewed: 2026-12-01
- Stack versions last verified: 2026-12-01
- AI-native tool references last verified: 2026-12-01

Refresh (`/pmc-test-plan --refresh`) when:

- a new top-3 risk surfaces from the roadmap or archive,
- a recommended tool's `checked:` date is older than three months,
- the project's tech stack changes (new framework, new test runner),
- §7 negative-space no longer matches what the team believes.
