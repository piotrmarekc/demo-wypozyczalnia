# Repository Guidelines

Wypożyczalnia sprzętu firmowego: Spring Boot 4.2 na Javie 21 (Maven, `mvnw`) w `backend/`, Angular 21 w `frontend/`, PostgreSQL 16 z `docker-compose.yml`. Wymagania produktu: @context/foundation/prd.md, decyzja o stosie: @context/foundation/tech-stack.md.

## Twarde reguły

- **Niezmiennik #1: brak nakładających się aktywnych wypożyczeń tego samego egzemplarza.** Egzekwuje go baza, nie tylko serwis: migracja Flyway z `CREATE EXTENSION btree_gist` i `EXCLUDE USING gist (equipment_id WITH =, daterange(start_date, end_date, '[)') WITH &&) WHERE (returned_at IS NULL)`. Zakresy są półotwarte `[od, do)`. Naruszenie ograniczenia serwis tłumaczy na HTTP 409 z czytelnym komunikatem. Sprawdzenie w kodzie Javy przed zapisem nie zastępuje ograniczenia w bazie. Każda zmiana tej logiki wymaga testu integracyjnego na Testcontainers, także dla dwóch równoczesnych żądań.
- Status „przeterminowane” liczysz w zapytaniu (`end_date < current_date AND returned_at IS NULL`); nie dodawaj kolumny statusu.
- Schemat zmieniasz wyłącznie nowym plikiem w `backend/src/main/resources/db/migration/` (`V<n>__opis.sql`); nie edytuj zastosowanych migracji. `spring.jpa.hibernate.ddl-auto=validate` zostaje.
- Nie zmieniaj niczego w `context/archive/`.

## Struktura projektu

- `backend/` – pakiet `com.example.wypozyczalnia`, konfiguracja w `backend/src/main/resources/application.properties`, testy w `backend/src/test/java/` (kontener Postgres: @backend/src/test/java/com/example/wypozyczalnia/TestcontainersConfiguration.java).
- `frontend/` – aplikacja standalone, trasy w `frontend/src/app/app.routes.ts`.
- `context/` – PRD, stos, plany zmian; `demo/` – materiały prezentacji.

## Polecenia

- `docker compose up -d --wait` – baza na `localhost:5432` (db/user/hasło: `wypozyczalnia`).
- `cd backend && ./mvnw test` – testy (wymaga działającego Dockera).
- `cd backend && ./mvnw -q -DskipTests package` – build backendu.
- `cd frontend && npm run build` / `npm start` / `npm test` – build, serwer dev, testy jednostkowe.

## Styl kodu

- Java 21, Spring Boot 4 (Testcontainers 2: pakiet `org.testcontainers.postgresql`).
- Frontend: Prettier wg @frontend/.prettierrc (szerokość 100, pojedyncze cudzysłowy), SCSS, bez SSR.
- `mvnw` ma końce linii LF (@backend/.gitattributes).

## Commity

Komunikaty po polsku, prefiks numeru etapu (np. `02: …`), zakończone linią `Co-Authored-By`. Każdy etap kończy się tagiem git (`01-prd`, `02-stack`). Bez `git push`.
