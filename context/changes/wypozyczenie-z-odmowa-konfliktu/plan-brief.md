# Wypożyczenie z odmową konfliktu (S-01) — Plan Brief

> Full plan: `context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md`

## What & Why

Gwiazda przewodnia roadmapy: pracownik wybiera siebie z listy, widzi sprzęt z dostępnością w wybranym zakresie dat i wypożycza egzemplarz na `[od, do)`. Nakładający się termin kończy się odmową 409 z czytelnym komunikatem w UI. To wprost problem z Excela: „dwie osoby, ten sam projektor, to samo spotkanie”.

## Starting Point

Szkielet bez funkcji: Spring Boot 4.2 z samą klasą startową, brak migracji, Angular 21 z pustymi trasami i domyślnym szablonem. Gotowa jest baza w `docker-compose.yml` i konfiguracja Testcontainers 2.

## Desired End State

Jeden ekran w przeglądarce: wybór użytkownika, zakres dat, lista sprzętu „Dostępny / Zajęty w tym terminie”, przycisk „Wypożycz”. Drugie wypożyczenie tego samego egzemplarza na nakładający się termin pokazuje komunikat z odpowiedzi 409. Baza sama odmawia konfliktu, niezależnie od kodu Javy.

## Key Decisions Made

| Decision | Choice | Why (1 sentence) | Source |
| --- | --- | --- | --- |
| Strażnik niezmiennika #1 | `EXCLUDE USING gist` na `daterange(start, end, '[)')` `WHERE returned_at IS NULL` | Trzyma także przy równoczesnych żądaniach; check w Javie tego nie gwarantuje | AGENTS.md / seed |
| Co znaczy „dostępność” na liście | Dla zakresu dat wybranego przez pracownika (domyślnie dziś–jutro) | PO odrzucił wersję bez dostępności (notka Socrates przy FR-001) | PRD |
| Dane startowe (sprzęt, użytkownicy) | Migracja Flyway `V2__dane_startowe.sql` | Dodawanie sprzętu to dopiero S-04; demo działa tylko lokalnie | Plan |
| Tożsamość w żądaniu | Nagłówek `X-User-Id` + `GET /api/users` | Seed: „wybór użytkownika z listy (nagłówek/selector)”; FR-008 należy do S-01 | Seed / Plan |
| Role użytkowników | Nie w tym change | Pierwsza potrzeba ról to zwrot (S-02) | Plan |
| Format błędu | `ProblemDetail` (RFC 9457), `detail` po polsku | Wbudowane w Spring; UI pokazuje `detail` bez mapowania | Plan |
| Co daje 409 | Wyłącznie SQLState `23P01`; `CHECK` → 400; reszta → 500 | Inne błędy integralności nie mogą udawać konfliktu terminów | Plan |
| „Max 14 dni” przy `[od, do)` | `do − od ≤ 14`; dokładnie 14 dozwolone, 15 → 400 | Jednoznaczna granica, zdublowana w `CHECK` | Plan |
| Testy w tym change | Testcontainers: ścieżka szczęśliwa, konflikt sekwencyjny, granice | Współbieżność i e2e świadomie w etapie 06; warunek zamknięcia zapisany w change.md i roadmapie | Zadanie etapu / Review F1 |
| Pola dat w UI | Etykiety „Od (pierwszy dzień)” / „Do (dzień zwrotu — od tego dnia sprzęt jest wolny)” | Zakres `[od, do)` ma być widoczny; od=do daje 400 | Review F2 |

## Scope

**In scope:**
- Migracje V1 (schemat + ograniczenia) i V2 (5 użytkowników, 8 egzemplarzy)
- `GET /api/users`, `GET /api/equipment?from=&to=`, `POST /api/loans` z walidacją i 409
- Jeden ekran Angular z proxy `/api`

**Out of scope:**
- Test dwóch równoczesnych żądań i e2e Playwright (etap 06) — odstępstwo od reguły z AGENTS.md; S-01 nie jest `done`, dopóki nie przejdą
- Zwrot (S-02), przeterminowane (S-03), dodawanie sprzętu (S-04), role, auth, CI, produkcja

## Architecture / Approach

Angular (dev server z proxy) → REST w Spring Boot → PostgreSQL. Serwis sprawdza tylko walidacje dat (400) i od razu zapisuje (`saveAndFlush`); konflikt wykrywa ograniczenie w bazie, a `@RestControllerAdvice` tłumaczy `23P01` na 409. Lista sprzętu liczy dostępność tym samym predykatem `&&` na `daterange '[)'`, więc lista i odmowa sobie nie przeczą.

## Phases at a Glance

| Phase | What it delivers | Key risk |
| --- | --- | --- |
| 1. Schemat + dane startowe | Migracje i test SQL (stałe daty) dowodzący, że baza odmawia nakładania | `btree_gist` niedostępne dla użytkownika bazy |
| 2. API z 409 | Trzy endpointy, walidacje, `ProblemDetail`, testy Testcontainers | Wyjątek naruszenia złapany dopiero przy commicie |
| 3. Frontend | Ekran wyboru, listy i wypożyczenia z komunikatem konfliktu | Szablonowy `app.spec.ts` przestaje przechodzić |

**Prerequisites:** Docker działa (obraz `postgres:16-alpine`), JDK 21, Node 24.14.
**Estimated effort:** ~3 sesje agenta, po jednej na fazę.

## Open Risks & Assumptions

- Brak dowodu współbieżności do etapu 06 (ochrona jest, testu nie ma).
- Daty w testach liczone względem `Clock`; przejście przez północ w trakcie testu teoretycznie możliwe, pomijalne.
- Dane startowe w migracji: akceptowalne tylko dlatego, że nie ma produkcji.

## Success Criteria (Summary)

- `./mvnw test` i `npx ng test --watch=false` zielone.
- W przeglądarce druga osoba nie wypożyczy tego samego projektora na ten sam termin i widzi, dlaczego.
- Wypożyczenie od dnia zwrotu poprzedniej osoby przechodzi.
