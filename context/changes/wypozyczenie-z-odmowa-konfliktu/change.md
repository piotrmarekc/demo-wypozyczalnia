---
change_id: wypozyczenie-z-odmowa-konfliktu
title: Wypozyczenie z odmowa konfliktu
status: impl_reviewed
created: 2026-12-01
updated: 2026-12-01
archived_at: null
---

## Notes

- **Warunek zamknięcia (z przeglądu planu, F1):** test integracyjny dwóch równoczesnych żądań o ten sam egzemplarz i nakładające się terminy (Testcontainers) jest świadomie odłożony do etapu jakości 06 (`/pmc-test-plan`, `/pmc-tdd`), razem z e2e Playwright (`/pmc-e2e`). Odstępstwo od reguły z `AGENTS.md`. Nie archiwizuj tej zmiany i nie oznaczaj S-01 jako `done`, dopóki oba testy nie przejdą.
- **Warunek zamknięcia spełniony (etap 06, 2026-12-01).** `ConcurrentLoanTests` (10 równoczesnych POST /api/loans → dokładnie jedno 201, dziewięć 409, jedno aktywne wypożyczenie w bazie) przechodzi w `./mvnw verify` (23/23); e2e Playwright `e2e/tests/{wypozyczenie-ok,konflikt-innego-uzytkownika,termin-stykajacy-sie}.e2e.ts` przechodzi w `npx playwright test` (3/3). Test współbieżności znalazł błąd: przegrani wyścigu dostawali 500 (zakleszczenie 40P01) zamiast 409; poprawka: blokada wiersza egzemplarza przed zapisem. Zmiana gotowa do `/pmc-archive`, które przestawi S-01 na `done`.
