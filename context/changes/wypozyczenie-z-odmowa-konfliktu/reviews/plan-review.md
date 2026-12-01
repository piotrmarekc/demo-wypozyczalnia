<!-- PLAN-REVIEW-REPORT -->
# Plan Review: Wypożyczenie z odmową konfliktu (S-01)

- **Plan**: context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md
- **Mode**: Deep (weryfikacja kodu lokalnie, bez subagenta: narzędzie Agent niedostępne w sesji)
- **Date**: 2026-12-01
- **Verdict**: REVISE → SOUND po triage
- **Findings**: 0 critical, 3 warnings, 2 observations

## Verdicts

| Dimension | Verdict |
|-----------|---------|
| End-State Alignment | PASS |
| Lean Execution | WARNING |
| Architectural Fitness | WARNING |
| Blind Spots | WARNING |
| Plan Completeness | WARNING |

## Grounding
Grounding: 5/5 paths ✓ (application.properties, TestcontainersConfiguration.java, angular.json, app.config.ts, app.spec.ts), 3/3 symbols ✓ (`AutoConfigureMockMvc` w `spring-boot-webmvc-test` 4.2, `provideHttpClientTesting` w `@angular/common/http/testing`, blok `serve` w angular.json bez `options`), brief↔plan ✓. Spójność Progress↔Phase: 3/3 fazy, 11/11 kryteriów ✓.

## Findings

### F1 — Odłożony dowód współbieżności nie ma kotwicy poza planem

- **Severity**: ⚠️ WARNING
- **Impact**: 🔬 HIGH — architectural stakes; think carefully before deciding
- **Dimension**: Blind Spots
- **Location**: What We're NOT Doing / Testing Strategy
- **Detail**: Plan świadomie łamie twardą regułę z AGENTS.md („każda zmiana tej logiki wymaga testu integracyjnego na Testcontainers, także dla dwóch równoczesnych żądań”) i ryzyko S-01 z roadmapy („wycinek obejmuje test współbieżności”). Warunek „S-01 nie może dostać `done` ani trafić do `/pmc-archive` bez testu” żyje tylko w treści planu. Po implementacji wszystkie 11 wierszy Progress będzie `[x]`, change dostanie `implemented`, a `/pmc-archive` zamknie S-01 jako `done`, bo ani `change.md`, ani roadmapa nie wiedzą o długu. Główne kryterium sukcesu PRD („zero podwójnych wypożyczeń”, guardrail o równoczesnych żądaniach) zostałoby oznaczone jako dostarczone bez dowodu.
- **Fix A ⭐ Recommended**: Zapisz dług w miejscach, które czytają kolejne skille: `change.md` → `## Notes` oraz roadmapa S-01 → `Blockers` (warunek zamknięcia, nie warunek startu).
  - Strength: `/pmc-archive` i `/pmc-roadmap` czytają te pliki; plan i Progress zostają czyste i zgodne z poleceniem etapu.
  - Tradeoff: Dwie dodatkowe edycje poza folderem planu; to tekst, nie mechaniczna blokada.
  - Confidence: HIGH — roadmapa ma pole `Blockers`, a `change.md` ma `## Notes` na takie ustalenia.
  - Blind spot: Nie sprawdzono, czy `/pmc-archive` aktywnie czyta `Blockers` roadmapy.
- **Fix B**: Dodaj do planu Fazę 4 „Dowód współbieżności (etap 06)” z jednym kryterium automatycznym.
  - Strength: Progress mechanicznie pokazuje < 100%, więc `/pmc-status` sam wykryje niedokończoną pracę.
  - Tradeoff: Faza, której ten change nie realizuje, myli `/pmc-implement` (zaproponuje ją jako następny krok) i przeczy poleceniu „poza zakresem”.
  - Confidence: MED — działa mechanicznie, ale miesza dwa etapy w jednym planie.
  - Blind spot: Jak `/pmc-tdd` w etapie 06 zachowa się wobec fazy z cudzego planu.
- **Decision**: FIXED (Fix A)

### F2 — Półotwarty zakres [od, do) jest niewidoczny w UI

- **Severity**: ⚠️ WARNING
- **Impact**: 🔎 MEDIUM — real tradeoff; pause to reason through it
- **Dimension**: Blind Spots
- **Location**: Phase 3 — Ekran wypożyczeń
- **Detail**: Plan opisuje dwa `<input type="date">` bez etykiet. Pracownik, który potrzebuje projektora na jedno spotkanie 10.12, wpisze od=10.12 i do=10.12 i dostanie 400 „Data zwrotu musi być późniejsza…”. Semantyka „dzień zwrotu nie jest wliczony” jest sednem reguły #1 (sąsiadujące wypożyczenia nie kolidują), a w UI nikt jej nie zobaczy. Guardrail PRD: „pracownik wie, dlaczego nie może wypożyczyć”.
- **Fix**: Etykiety pól: „Od (pierwszy dzień)” i „Do (dzień zwrotu — od tego dnia sprzęt jest wolny)”, domyślnie dziś i jutro (1 dzień); nowe kryterium ręczne 3.6.
  - Strength: Zero logiki; zgodne z PRD (zakresy półotwarte z dokładnością do dnia).
  - Tradeoff: Dłuższe etykiety w formularzu.
  - Confidence: HIGH — wynika wprost z walidacji `endDate <= startDate → 400` w Fazie 2.
  - Blind spot: Nie testowano z prawdziwym użytkownikiem.
- **Decision**: FIXED

### F3 — Test Fazy 1 zależy od zegara, który powstaje w Fazie 2

- **Severity**: ⚠️ WARNING
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Plan Completeness
- **Location**: Phase 1 — Test schematu / Critical Implementation Details
- **Detail**: `SchemaMigrationTests` ma liczyć daty „względem dzisiejszej”, a „Critical Implementation Details” każe testom używać beana `Clock`, który dodaje dopiero Faza 2 (`ClockConfig`). Baza nie ma reguły „od ≥ dziś”, więc test SQL nie potrzebuje bieżącej daty.
- **Fix**: W Fazie 1 stałe daty (np. 2030-01-10…); reguła `Clock` dotyczy testów API z Fazy 2.
- **Decision**: FIXED

### F4 — Pułapka Boot 4 dla MockMvc nienazwana

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Architectural Fitness
- **Location**: Phase 2 — Testy integracyjne API
- **Detail**: Plan nazywa pułapkę Testcontainers 2, ale nie tę samą klasę zmian w Spring Boot 4: `@AutoConfigureMockMvc` przeniesiono do `org.springframework.boot.webmvc.test.autoconfigure` (sprawdzone w `spring-boot-webmvc-test` 4.2). Agent z wiedzą o Boot 3 zaimportuje `org.springframework.boot.test.autoconfigure.web.servlet` i straci iterację na błędzie kompilacji.
- **Fix**: Dopisz pełną nazwę pakietu w kontrakcie testów Fazy 2.
- **Decision**: FIXED

### F5 — Kolumna `created_at` bez konsumenta w S-01

- **Severity**: 💡 OBSERVATION
- **Impact**: 🏃 LOW — quick decision; fix is obvious and narrowly scoped
- **Dimension**: Lean Execution
- **Location**: Phase 1 — Migracja schematu
- **Detail**: Żadne kryterium S-01–S-04 nie czyta `created_at`; to dodatek „skoro już tu jesteśmy”. W odróżnieniu od `returned_at` (część predykatu ograniczenia) nie ma uzasadnienia w tym change.
- **Fix**: Usuń `created_at` z V1; doda go migracja, gdy pojawi się potrzeba.
- **Decision**: FIXED
