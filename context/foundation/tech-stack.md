---
starter_id: spring
package_manager: maven
project_name: wypozyczalnia-sprzetu-firmowego
hints:
  language_family: java
  team_size: small
  deployment_target: self-host
  ci_provider: github-actions
  ci_default_flow: manual-promotion
  bootstrapper_confidence: verified
  path_taken: custom
  quality_override: false
  self_check_answers:
    typed: true
    from_official_starter: true
    conventions: true
    docs_current: true
    can_judge_agent: true
  has_auth: false
  has_payments: false
  has_realtime: false
  has_ai: false
  has_background_jobs: false
---

## Why this stack

Stack jest twardym ograniczeniem zespołu, więc wybrano ścieżkę własną z nazwanymi frameworkami zamiast rekomendacji domyślnej: backend Spring Boot 3.x na Javie 21 (Maven z wrapperem mvnw, karta `spring`, bootstrapper zweryfikowany), PostgreSQL 16 z migracjami Flyway, testy integracyjne na Testcontainers, a frontend jako osobna aplikacja Angular (karta `angular`, routing, SCSS, bez SSR) w katalogu `frontend/`, obok backendu w `backend/`. O wyborze PostgreSQL przesądza niezmiennik #1 z PRD: brak nakładających się aktywnych wypożyczeń tego samego egzemplarza musi trzymać także przy dwóch równoczesnych żądaniach, a ograniczenie `EXCLUDE USING gist` na półotwartym `daterange` egzekwuje to w bazie, zanim serwis przetłumaczy naruszenie na HTTP 409. Oba frameworki przechodzą cztery bramki jakości dla agentów (typy, konwencje, popularność, aktualna dokumentacja). Skala (~150 użytkowników, kilkadziesiąt wypożyczeń dziennie) i brak wymagań HA pozwalają na wdrożenie self-host przez docker compose; brak prawdziwej autentykacji, płatności, realtime, AI i zadań w tle w MVP. E2E w Playwright dochodzi w późniejszym etapie.
