---
change_id: wypozyczenie-z-odmowa-konfliktu
title: Wypozyczenie z odmowa konfliktu
status: plan_reviewed
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Notes

- **Warunek zamknięcia (z przeglądu planu, F1):** test integracyjny dwóch równoczesnych żądań o ten sam egzemplarz i nakładające się terminy (Testcontainers) jest świadomie odłożony do etapu jakości 06 (`/pmc-test-plan`, `/pmc-tdd`), razem z e2e Playwright (`/pmc-e2e`). Odstępstwo od reguły z `AGENTS.md`. Nie archiwizuj tej zmiany i nie oznaczaj S-01 jako `done`, dopóki oba testy nie przejdą.
