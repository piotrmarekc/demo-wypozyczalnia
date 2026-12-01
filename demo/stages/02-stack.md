# Etap 02: Stack, bootstrap, reguły (slajd 25)

Repo: `C:\Claude\demo-wypozyczalnia` · tag: `02-stack` (na bazie `01-prd`) · data: 2026-12-01

Metoda uruchomienia skilli: **narzędzie Skill** (`pmc-tech-stack-selector`, `pmc-bootstrapper`, `pmc-agents-md`) załadowało instrukcje za każdym razem; ręczne czytanie SKILL.md nie było potrzebne (czytane były tylko pliki `references/` wskazane przez skille). Pytania, które skille kierują do użytkownika, agent zadał sam sobie i odpowiedział jako product owner na podstawie `demo/demo-seed.md`.

## Komendy

Dokładnie to, co prezenter wpisuje w Claude Code, w tej kolejności (w katalogu `C:\Claude\demo-wypozyczalnia`):

1. `/pmc-tech-stack-selector`
2. (odpowiedzi na pytania, patrz niżej; kluczowa: „Spring Boot + Angular, to twarde ograniczenie zespołu”)
3. `/pmc-bootstrapper`
4. (odpowiedź „Kontynuuj”, plus polecenie: „backend do `backend/` z zależnościami web, data-jpa, validation, postgresql, flyway, testcontainers, actuator; frontend Angular do `frontend/`, routing, scss, bez SSR; dodaj docker-compose z postgres:16-alpine”)
5. `cd backend && ./mvnw -q -DskipTests package` oraz `cd frontend && npm run build` (pokazać zielone buildy)
6. `/pmc-agents-md`
7. „Dodaj do twardych reguł niezmiennik: brak nakładających się wypożyczeń egzekwowany w bazie (EXCLUDE USING gist) + 409 w API.”
8. „Dodaj .gitignore (target/, node_modules/, dist/, .angular/), zrób commit `02: stack, scaffold i reguły` i tag `02-stack`.”

## Pytania skilla i odpowiedzi

Oznaczenie „(inferencja: seed milczy)” = seed nie zawiera odpowiedzi wprost, agent przyjął wartość zgodną z duchem seeda.

### /pmc-tech-stack-selector

- **Skill (echo przesłanek):** „PRD priors: Project: Wypożyczalnia sprzętu firmowego · Product type: web-app · Scale: large · Timeline: 3 weeks (after-hours: false) · Detected feature signals from FRs: brak (brak auth, płatności, realtime, AI, zadań w tle).”
- **P:** „Czy te przesłanki są poprawne, czy chcesz coś skorygować, zanim przejdziemy dalej?”
  **O (PO):** „Poprawne, przejdź dalej.”
- **P:** „Which language family is this project targeting? [JavaScript / TypeScript / Python / Other (Ruby / Java / Go / Rust / PHP / .NET / Dart)]”
  **O (PO):** „Other → Java. Backend Java 21 + Spring Boot, to twarde ograniczenie zespołu.”
- **P:** „Dla web-app w Javie rekomendowany starter to Spring Boot (`spring`) — domyślny framework backendowy Javy, DI + web + data z autokonfiguracją. Pewność bootstrappera: verified. Bierzesz rekomendację czy projektujesz własny?”
  **O (PO):** „Spring Boot tak, ale frontend to osobna aplikacja Angular. Stack jest twardym ograniczeniem zespołu: Java 21 + Spring Boot (Maven, mvnw), PostgreSQL 16, Angular, Flyway, Testcontainers, E2E Playwright.” → skill: nazwane frameworki = ścieżka własna (`path_taken: custom`), pytanie o wariant frameworka pominięte.
- **P (audyt funkcji):** „Które funkcje wymuszające technologię są w zakresie MVP? [auth / payments / realtime / AI / background jobs / None of the above]”
  **O (PO):** „None of the above. Logowanie w MVP to tylko wybór użytkownika z listy, bez prawdziwej autentykacji; e-maile i SSO poza MVP.”
- **P:** „Kto to będzie budował? [Solo / Small team (2–5) / Mixed-experience team]”
  **O (PO):** „Small team.” (inferencja: seed mówi o „twardym ograniczeniu zespołu”, więc zespół, nie solo; liczebność nieznana)
- **P:** „Miękkie preferencje? [TypeScript over plain JS / PostgreSQL as the database / Mainstream over niche / No soft preferences]”
  **O (PO):** „PostgreSQL 16 (wymagany do EXCLUDE USING gist) + TypeScript (Angular) + mainstream.”
- **P:** „Czego chcesz unikać? [Nothing explicit / PHP / Monorepo / free-text]”
  **O (PO):** „Nothing explicit.” (inferencja: seed milczy)
- **P:** „Gdzie to będzie wdrożone? Spring Boot domyślnie: fly. [fly / render / aws-ecs / self-host / I don't know yet]”
  **O (PO):** „self-host: lokalnie / docker compose na potrzeby demo; infrastruktura produkcyjna poza zakresem.”
- **P:** „Który dostawca CI/CD? [GitHub Actions / GitLab CI / CircleCI / Cloudflare Builds]”
  **O (PO):** „GitHub Actions.” (inferencja: seed milczy; wartość domyślna skilla)
- **P:** „Domyślny przepływ po merge? [Auto-deploy on merge to main / Manual promotion]”
  **O (PO):** „Manual promotion — nie ma środowiska produkcyjnego, wdrożenie jest lokalne.” (inferencja: seed milczy, wynika z „wdrożenie lokalnie”)
- **P (samokontrola, 5 punktów):** „Zaznacz, co dotyczy wybranego stosu: jawne typy / oficjalny starter / rozpoznawalne konwencje / aktualna dokumentacja / potrafię rozpoznać, kiedy agent robi coś niezgodnego z praktyką stosu.”
  **O (PO):** „Wszystkie pięć: Java i TypeScript są typowane, start.spring.io i Angular CLI to oficjalne generatory, konwencje Spring/Angular są znane zespołowi, dokumentacja aktualna, zespół zna ten stack.” → 0 odpowiedzi „nie”, bez dodatkowego ostrzeżenia.
- **P:** „Nazwa projektu w przekazaniu? [`wypozyczalnia-sprzetu-firmowego` (z PRD) / Override]”
  **O (PO):** „`wypozyczalnia-sprzetu-firmowego`.”
- **P (kolizja):** brak — `tech-stack.md` nie istniał.

### /pmc-bootstrapper

- **Skill (echo przekazania):** „Starter: spring — Spring Boot · Project name: wypozyczalnia-sprzetu-firmowego · Package manager: maven · Language: java · Confidence: verified · Path taken: custom · Deployment: self-host · Feature flags: none”
- **P:** „Kontynuować z tym przekazaniem czy najpierw coś poprawić?”
  **O (PO):** „Kontynuuj. Nadpisania dla tego uruchomienia: backend do `backend/` z pełną listą zależności, Angular jako drugi przebieg do `frontend/`.”
- **P (ochrona zapełnionego katalogu):** nie wywołana — w katalogu były tylko `context/` i `demo/`, bez `pom.xml` / `package.json`.

### /pmc-agents-md

- Brak pytań: `AGENTS.md` nie istniał (ścieżka tworzenia), zakres na poziomie repozytorium (cwd = korzeń git). Narzędzie pytań interaktywnych nie było potrzebne.

## Artefakty

- `context/foundation/tech-stack.md` — przekazanie (frontmatter + „Why this stack”):
  ```yaml
  starter_id: spring
  package_manager: maven
  project_name: wypozyczalnia-sprzetu-firmowego
  hints:
    language_family: java
    deployment_target: self-host
    path_taken: custom
    bootstrapper_confidence: verified
    has_auth: false
  ```
  „O wyborze PostgreSQL przesądza niezmiennik #1 z PRD … ograniczenie `EXCLUDE USING gist` na półotwartym `daterange` egzekwuje to w bazie, zanim serwis przetłumaczy naruszenie na HTTP 409.”
- `context/changes/bootstrap-verification/verification.md` — ślad audytowy bootstrappera (dwa przebiegi, nadpisania, wyniki buildów, audyt npm: 0 critical, 0 high, 10 moderate).
- `backend/` — Spring Boot **4.2.0**, Java 21, Maven + `mvnw`; `pom.xml` zawiera: `spring-boot-starter-webmvc`, `-data-jpa`, `-validation`, `-flyway` + `flyway-database-postgresql`, `postgresql`, `-actuator`, `spring-boot-testcontainers`, `testcontainers-postgresql`. `TestcontainersConfiguration` przestawione z `postgres:latest` na `postgres:16-alpine`; `application.properties` wskazuje na bazę z compose, `ddl-auto=validate`.
- `frontend/` — Angular **21.2** (CLI 21), routing, SCSS, bez SSR, bez własnego `.git`.
- `docker-compose.yml` — `postgres:16-alpine`, baza/użytkownik/hasło `wypozyczalnia`, port 5432, healthcheck `pg_isready`.
- `AGENTS.md` (283 słowa) + `CLAUDE.md` (`@AGENTS.md`). Kluczowy fragment:
  > **Niezmiennik #1: brak nakładających się aktywnych wypożyczeń tego samego egzemplarza.** Egzekwuje go baza, nie tylko serwis: migracja Flyway z `CREATE EXTENSION btree_gist` i `EXCLUDE USING gist (equipment_id WITH =, daterange(start_date, end_date, '[)') WITH &&) WHERE (returned_at IS NULL)`. … Naruszenie ograniczenia serwis tłumaczy na HTTP 409 z czytelnym komunikatem. Sprawdzenie w kodzie Javy przed zapisem nie zastępuje ograniczenia w bazie.
- `.gitignore` (korzeń): `target/`, `node_modules/`, `dist/`, `.angular/`.

**Weryfikacja (kroki 3):**

| Komenda | Wynik | Czas |
| --- | --- | --- |
| `cd backend && ./mvnw -q -DskipTests package` | exit 0, `target/wypozyczalnia-0.0.1-SNAPSHOT.jar` | 22,7 s (z pobieraniem zależności) |
| `cd frontend && npm run build` | exit 0, initial 214,34 kB (58,62 kB transfer) | 4,0 s |
| `docker compose up -d --wait` | `wypozyczalnia-db` healthy (potem zatrzymany) | ~6 s |
| `git diff --cached --name-status 01-prd -- context/` | tylko `A` dla `tech-stack.md` i `verification.md`; `prd.md` i `shape-notes.md` bez zmian | – |

## Omówienie dla prezentera

- **Stack nie jest wyborem modelu, tylko kontraktem.** Selektor ma rejestr i rekomendacje, ale gdy zespół podaje twarde ograniczenie, skill je przyjmuje, sprawdza na czterech bramkach jakości dla agentów i zapisuje decyzję w pliku `tech-stack.md`. Pokaż frontmatter: to maszynowo czytelne przekazanie do kolejnego skilla, a nie notatka z czatu.
- **PRD steruje stackiem.** Uzasadnienie wyboru PostgreSQL bierze się wprost z niezmiennika #1 z PRD (EXCLUDE USING gist). To ten sam wątek, który zaczął się w etapie 01 od „dwie osoby dostają ten sam projektor”.
- **Bootstrapper nie ufa sobie na słowo.** Zostawia `verification.md` z dokładną komendą, kodem wyjścia, nadpisaniami i audytem. Pokaż też, że `context/` był chroniony: diff od `01-prd` to same dodane pliki.
- **Reguły dla agenta zamiast promptów w głowie.** `AGENTS.md` ma niezmiennik na samej górze, w sprawdzalnej formie (konkretne SQL + 409 + wymóg testu współbieżności). Każdy kolejny agent w tym repo dostanie go automatycznie (`CLAUDE.md` → `@AGENTS.md`).
- **Szczerość wobec rzeczywistości.** Plan zakładał Boot 3.x i najnowszy Angular, a świat się przesunął: start.spring.io odrzuca 3.x, Angular 22 nie wspiera lokalnego Node. Skille zapisały odstępstwa zamiast je ukryć. Dobry moment na zdanie: „metodyka nie zakłada, że wszystko pójdzie gładko, zakłada, że wszystko będzie zapisane”.

## Problemy i obejścia

- **Spring Boot 3.x niedostępny.** start.spring.io zwraca HTTP 400: „Invalid Spring Boot version '3.5.9', Spring Boot compatibility range is >=4.0.0”. Użyto **4.2.0** (domyślny GA). Nie robiono ręcznego downgrade'u parenta do 3.5, bo Boot 4 zmienił nazwy starterów (`spring-boot-starter-webmvc`, `-flyway`, osobne `*-test`), a 3.5 jest już poza wsparciem OSS. Konsekwencje dla kolejnych etapów: Testcontainers 2.x (`org.testcontainers.postgresql.PostgreSQLContainer`), Jackson 3, nowe identyfikatory starterów.
- **Angular CLI 22 odmówił działania.** `npx @angular/cli@latest new` (22.3.0) zakończył się exit 3: „The Angular CLI requires a minimum Node.js version of v22.22.3 or v24.15.0” (lokalnie Node 24.14.0). Nie aktualizowano Node; użyto `@angular/cli@21` (linia LTS, Node >=24.0.0). Wynik: Angular 21.2. Prezenter na żywo: albo Node >= 24.15, albo od razu `@angular/cli@21`.
- **Karta `spring` w rejestrze scaffolduje do korzenia z `web,devtools`.** Zadanie wymagało `backend/` i pełnej listy zależności, więc bootstrapper uruchomiono z nadpisaniami (`baseDir=backend`, rozszerzone `dependencies`, przypięte `bootVersion`), a Angular jako drugi przebieg wg karty `angular` z `--skip-git` (żeby nie powstało zagnieżdżone `frontend/.git`). Hand-off ma jedno pole `starter_id`, więc Angular jest opisany tylko w „Why this stack”. To luka schematu dla stacków dwuaplikacyjnych.
- **Jak powstały pytania selektora:** agent nie wyświetlał ich narzędziem pytań (zakaz AskUserQuestion), tylko odtworzył je z `references/residual-interview.md` skilla i przetłumaczył; `tech-stack.md` zapisano przed spisaniem tego logu, a odpowiedzi w logu są zgodne z plikiem. Na żywo prezenter zobaczy te same pytania jako okienka wyboru.
- **Build po zmianach konfiguracji:** pierwszy zielony build backendu był przed edycją `application.properties` i `TestcontainersConfiguration`; po commicie powtórzono `./mvnw -q -DskipTests clean package` na HEAD, exit 0.
- **Pytania bez odpowiedzi w seedzie:** wielkość zespołu, dostawca CI, przepływ po merge, „avoid list” — oznaczone jako inferencja.
- **Smoke-run backendu na bazie z compose nie wykonany:** komendę (start jara + `curl /actuator/health` + zabicie procesu java) zablokował klasyfikator uprawnień ze względu na zbyt szerokie `taskkill java.exe`. Nie jest wymagany przez etap; build i healthcheck bazy przeszły. Testy `./mvnw test` (Testcontainers) nie były uruchamiane w tym etapie.
- `npm audit` we frontendzie: 10 podatności moderate w zależnościach deweloperskich świeżego Angulara; 0 high/critical. Nie naprawiano.
- Ostrzeżenia `tar` („LIBARCHIVE.creationtime”, znaczniki czasu z przyszłości) przy rozpakowaniu archiwum z start.spring.io są kosmetyczne.

## Czas

- `/pmc-tech-stack-selector` z odpowiedziami: ~4 min
- `/pmc-bootstrapper` (pobranie start.spring.io + Angular z `npm install` ~30 s): ~4 min
- buildy (Maven ~25 s z pobieraniem zależności, Angular ~5 s): ~1 min
- `/pmc-agents-md` + dopisanie niezmiennika: ~2 min
- `.gitignore`, commit, tag: ~1 min

Razem: **~12 min** na żywo (warto mieć wcześniej zapełnione `~/.m2` i cache npm).
