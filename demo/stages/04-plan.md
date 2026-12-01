# Etap 04: Change, plan i przegląd planu (slajd 28, pierwsza część DEMO 2)

Repo: `C:\Claude\demo-wypozyczalnia` · tag: `04-plan` (na bazie `03-roadmap`) · data: 2026-12-01 · change_id: **`wypozyczenie-z-odmowa-konfliktu`**

Metoda uruchomienia skilli: **narzędzie Skill** (`pmc-new`, `pmc-plan`, `pmc-plan-review`). Z dysku doczytano tylko pliki wskazane przez skille (`references/plan-templates.md`, `references/progress-format.md`). Pytania skilli agent zadał sam sobie i odpowiedział jako product owner / tech lead na podstawie `demo/demo-seed.md`.

## Komendy

Dokładnie to, co prezenter wpisuje w Claude Code, w tej kolejności (w katalogu `C:\Claude\demo-wypozyczalnia`):

1. `/pmc-new wypozyczenie-z-odmowa-konfliktu`
2. `/pmc-plan wypozyczenie-z-odmowa-konfliktu`
3. (złożoność) „⭐ Recommended: 6 questions (Recommended)”
4. (runda 1) „Migracja Flyway V2” · „Nagłówek X-User-Id + lista użytkowników” · „Bez ról w S-01” · „ProblemDetail z polskim detail”
5. (runda 2) „do − od ≤ 14 (14 dozwolone)” · „Testcontainers: szczęśliwa ścieżka + konflikt sekwencyjny; współbieżność i e2e w etapie 06”
6. (fazy) „⭐ Recommended: Approve phases (Recommended)”
7. `/pmc-plan-review wypozyczenie-z-odmowa-konfliktu`
8. „Triage findings” → F1: „Apply Fix A ⭐”, F2–F5: „Fix in plan”
9. „Zrób commit `04: change, plan i review planu` i tag `04-plan`.”

## Pytania skilla i odpowiedzi

Oznaczenie „(inferencja: seed milczy)” = seed nie zawiera odpowiedzi wprost.

### /pmc-new

- Brak pytań. Walidacja kebab-case i unikalności przeszła; `change.md` ze `status: new`. Skill zaproponował `/pmc-plan wypozyczenie-z-odmowa-konfliktu` jako następny krok (bez sygnałów do `/pmc-research` ani `/pmc-frame`).

### /pmc-plan: rozumienie i złożoność

- **Skill (podsumowanie):** „Rozumiem, że budujemy S-01: wybór użytkownika z listy, lista sprzętu z dostępnością, wypożyczenie na `[od, do)`, konflikt → 409 w UI. Znalazłem: backend to sama klasa startowa, brak migracji; `AGENTS.md` ma gotowy kontrakt `EXCLUDE USING gist`; `ddl-auto=validate` wymusza kolejność migracja → encje; `app.spec.ts` sprawdza »Hello, frontend« i zepsuje się po wymianie szablonu. Niewiadoma z roadmapy »dostępność dziś czy w zakresie« jest już rozstrzygnięta w PRD (notka Socrates przy FR-001: product owner zostawił dostępność w zakresie dat).”
- **P:** „Complexity MEDIUM, 6 questions on dane startowe, tożsamość, role, format błędu, granica 14 dni, zakres testów. Does this assessment match your expectations? [⭐ Recommended: 6 questions (Recommended) / Higher — ask more questions / Lower — fewer questions needed]”
  **O (tech lead):** „⭐ Recommended: 6 questions.” (MEDIUM: trzy warstwy i ograniczenie w bazie; budżet niższy niż 7–10, bo roadmapa, PRD i AGENTS.md rozstrzygają resztę)

### /pmc-plan: runda 1

- **P (Dane):** „Skąd S-01 bierze startową listę sprzętu i użytkowników, skoro dodawanie sprzętu to S-04? [⭐ Recommended: Migracja Flyway V2 (Recommended) — dane w `V2__dane_startowe.sql` · Strength: działa tak samo lokalnie i w Testcontainers · Tradeoff: na produkcji też by się wgrały / Profil dev z `data.sql` · Strength: nie trafia na produkcję · Tradeoff: testy muszą ładować dane osobno / Ręczny INSERT z README · Strength: zero kodu · Tradeoff: demo zależy od ręcznego kroku]”
  **O (tech lead):** „Migracja Flyway V2. Produkcja jest poza zakresem demo, więc wada nie boli.” (seed: „Wdrożenie: lokalnie / docker compose”)
- **P (Tożsamość):** „Jak backend ma wiedzieć, kto wypożycza? [⭐ Recommended: Nagłówek X-User-Id + `GET /api/users` (Recommended) · Strength: zgodne z seedem »nagłówek/selector«, łatwe do podmiany na SSO · Tradeoff: każdy może podać dowolne id / `userId` w body · Strength: najprostsze · Tradeoff: przy zwrocie (S-02) trzeba będzie to przerobić / Cookie sesji · Strength: bliżej prawdziwego logowania · Tradeoff: stan sesji bez autentykacji to przerost]”
  **O (PO):** „Nagłówek X-User-Id + lista użytkowników. W MVP wybór z listy wystarczy, SSO później.”
- **P (Role):** „Czy S-01 ma już rozróżniać pracownika i administratora? [⭐ Recommended: Bez ról w S-01 (Recommended) · Strength: żadne kryterium S-01 nie zależy od roli · Tradeoff: S-02 doda kolumnę nową migracją / Kolumna `role` od razu · Strength: jedna migracja mniej później · Tradeoff: kod na zapas, przegląd planu oznaczy to jako scope creep]”
  **O (tech lead):** „Bez ról w S-01. Rola pierwszy raz decyduje o czymś przy zwrocie.” (inferencja: seed milczy o kolejności)
- **P (Błędy):** „W jakim formacie API zwraca odmowę? [⭐ Recommended: ProblemDetail z polskim `detail` (Recommended) · Strength: wbudowane w Spring (RFC 9457), UI pokazuje `detail` bez mapowania · Tradeoff: format mniej znany frontendowcom / Własny JSON `{code, message}` · Strength: pełna kontrola · Tradeoff: własny kontrakt do utrzymania]”
  **O (PO):** „ProblemDetail z polskim komunikatem. Pracownik ma wiedzieć, dlaczego nie może wypożyczyć.” (seed: „odmowa z czytelnym komunikatem”)

### /pmc-plan: runda 2

- **P (Granica):** „»Maksymalnie 14 dni« przy zakresie półotwartym `[od, do)`: czy 10.12–24.12 (do − od = 14) jest dozwolone? [⭐ Recommended: do − od ≤ 14, 14 dozwolone (Recommended) · Strength: liczba w komunikacie zgadza się z liczbą dni, przez które pracownik ma sprzęt · Tradeoff: brak / do − od < 14 · Strength: ostrożniej · Tradeoff: »14 dni« znaczyłoby w praktyce 13]”
  **O (PO):** „do − od ≤ 14, dokładnie 14 dni jest dozwolone.” (inferencja: seed mówi tylko „14 dni”)
- **P (Testy):** „Jakie testy w tym change? [⭐ Recommended: Testcontainers: ścieżka szczęśliwa + konflikt sekwencyjny + granice; współbieżność i e2e w etapie jakości 06 (Recommended) · Strength: change zostaje mały, ochrona (EXCLUDE) i tak działa od Fazy 1 · Tradeoff: łamie regułę z AGENTS.md o teście współbieżności, trzeba to zapisać / Wszystko teraz, z testem współbieżności · Strength: zgodne z AGENTS.md · Tradeoff: demo traci osobny etap jakości]”
  **O (tech lead):** „Testcontainers dla ścieżki szczęśliwej i konfliktu sekwencyjnego; współbieżność i Playwright świadomie w etapie 06. Zapisz to w planie jako poza zakresem.”

### /pmc-plan: podejście (bez pytania)

- **Skill:** „Jedno podejście jest wyraźnie najlepsze, więc nie pytam: baza jest jedynym strażnikiem niezmiennika, serwis zapisuje przez `saveAndFlush`, a handler mapuje wyłącznie SQLState `23P01` na 409 (`23514` → 400, reszta → 500). Sprawdzenie w Javie przed zapisem odrzucone: AGENTS.md mówi, że nie zastępuje ograniczenia.”

### /pmc-plan: fazy

- **P:** „Does this phase breakdown look right?
  1. Schemat bazy z ograniczeniem wykluczającym i dane startowe — migracje V1/V2 i test SQL
  2. API: lista użytkowników, sprzęt z dostępnością, wypożyczenie z 409 — trzy endpointy, walidacje, testy Testcontainers
  3. Frontend Angular — wybór użytkownika, lista sprzętu, wypożyczenie i komunikat konfliktu
  [⭐ Recommended: Approve phases (Recommended) / Needs adjustment / Too granular]”
  **O (tech lead):** „Approve phases.” (soft-gate z seeda: TAK)

### /pmc-plan-review

- **P:** „Plan review complete. How would you like to proceed? [Triage findings / Save report & triage later / Save report only]”
  **O (tech lead):** „Triage findings.”
- **F1 (⚠️ WARNING, 🔬 HIGH):** „Odłożony dowód współbieżności nie ma kotwicy poza planem. [Apply Fix A ⭐ / Apply Fix B / Fix differently / Skip / Accept risk / Disagree]”
  **O:** „Apply Fix A ⭐: zapis w `change.md` i w roadmapie S-01 (`Blockers`).”
- **F2 (⚠️ WARNING, 🔎 MEDIUM):** „Półotwarty zakres `[od, do)` jest niewidoczny w UI.” **O:** „Fix in plan.”
- **F3 (⚠️ WARNING, 🏃 LOW):** „Test Fazy 1 zależy od zegara, który powstaje w Fazie 2.” **O:** „Fix in plan.”
- **F4 (💡 OBSERVATION, 🏃 LOW):** „Pułapka Boot 4 dla MockMvc nienazwana.” **O:** „Fix in plan.”
- **F5 (💡 OBSERVATION, 🏃 LOW):** „Kolumna `created_at` bez konsumenta w S-01.” **O:** „Fix in plan.”

## Artefakty

- `context/changes/wypozyczenie-z-odmowa-konfliktu/change.md` (status `plan_reviewed`, notka z warunkiem zamknięcia)
- `context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md` (3 fazy, 12 kroków Progress)
- `context/changes/wypozyczenie-z-odmowa-konfliktu/plan-brief.md` (brief na 2 minuty, tabela decyzji)
- `context/changes/wypozyczenie-z-odmowa-konfliktu/reviews/plan-review.md` (5 ustaleń, wszystkie FIXED)
- `context/foundation/roadmap.md` (S-01: `ready` → `planning`, warunek zamknięcia w `Blockers`)

Kluczowe fragmenty planu:

```text
loan(... start_date date, end_date date, returned_at timestamptz NULL)
  CONSTRAINT loan_dates_order CHECK (end_date > start_date)
  CONSTRAINT loan_max_14_days CHECK (end_date - start_date <= 14)
  CONSTRAINT loan_no_overlap EXCLUDE USING gist
    (equipment_id WITH =, daterange(start_date, end_date, '[)') WITH &&) WHERE (returned_at IS NULL)

GET  /api/users                          → 200 [{id, name}]
GET  /api/equipment?from=&to=            → 200 [{id, name, category, available}]
POST /api/loans  (X-User-Id)             → 201 | 400 (daty) | 404 (sprzęt) | 409 (tylko SQLState 23P01)

Faza 1 ✓ cd backend && ./mvnw test -Dtest=SchemaMigrationTests
Faza 2 ✓ cd backend && ./mvnw test -Dtest='LoanApiTests,EquipmentApiTests'
Faza 3 ✓ cd frontend && npx ng test --watch=false  &&  npm run build
```

Z „What We're NOT Doing”: „Test współbieżności — świadome odstępstwo od reguły z `AGENTS.md`. Ochrona istnieje od Fazy 1; w tym change odkładamy tylko dowód. S-01 nie może dostać statusu `done` ani trafić do `/pmc-archive`, zanim ten test nie przejdzie.”

### Najciekawsze uwagi z przeglądu („łapiemy scope creep przed kodem”)

Werdykt: **REVISE → SOUND** (0 krytycznych, 3 ostrzeżenia, 2 obserwacje).

- **F1, dług bez kotwicy:** „Po implementacji wszystkie wiersze Progress będą `[x]`, change dostanie `implemented`, a `/pmc-archive` zamknie S-01 jako `done`, bo ani `change.md`, ani roadmapa nie wiedzą o długu. Główne kryterium sukcesu PRD zostałoby oznaczone jako dostarczone bez dowodu.” Poprawka: warunek zamknięcia w `change.md` i w roadmapie.
- **F2, UX ukrytej reguły:** „Pracownik, który potrzebuje projektora na jedno spotkanie 10.12, wpisze od=10.12 i do=10.12 i dostanie 400. Semantyka »dzień zwrotu nie jest wliczony« jest sednem reguły #1, a w UI nikt jej nie zobaczy.” Poprawka: etykiety pól i nowe kryterium ręczne 3.6.
- **F5, scope creep w miniaturze:** „Kolumna `created_at`: żadne kryterium S-01–S-04 jej nie czyta; to dodatek »skoro już tu jesteśmy«. W odróżnieniu od `returned_at` (część predykatu ograniczenia) nie ma uzasadnienia.” Usunięta.
- **F4, pułapka nowej wersji:** „`@AutoConfigureMockMvc` przeniesiono w Boot 4 do `org.springframework.boot.webmvc.test.autoconfigure`. Agent z wiedzą o Boot 3 straci iterację na błędzie kompilacji.” Sprawdzone w jarze `spring-boot-webmvc-test` 4.2.
- Scope creep złapany jeszcze w samym planowaniu: kolumna `role` (potrzebna dopiero w S-02) wyleciała przed przeglądem. W tym przebiegu decyzję podsunął doradca (zob. „Problemy i obejścia”), w logu zapisano ją jako pytanie „Role”; na żywo powinna wyjść z tego pytania albo z przeglądu.

## Omówienie dla prezentera

- **Slajd 28: change to folder, nie ticket.** `/pmc-new` tworzy tylko `change.md`; wszystko o tej zmianie (plan, brief, przegląd, później implementacja) leży w `context/changes/wypozyczenie-z-odmowa-konfliktu/`. Change ID przyszedł z roadmapy (`## Backlog Handoff`), więc nikt go nie wymyśla.
- **Plan nie pyta o to, co już zapisano.** Niewiadoma z roadmapy „dostępność dziś czy w zakresie” nie stała się pytaniem, bo PRD już ją rozstrzygnął (notka Socrates przy FR-001). Skill zadał 6 pytań, każde z rekomendacją i kompromisem, a o podejście nie pytał wcale, bo jedno było wyraźnie najlepsze.
- **Każda faza kończy się komendą.** Pokaż sekcję `## Progress`: 12 kroków, każdy automatyczny to konkretne `./mvnw test -Dtest=…` albo `npx ng test --watch=false`. To kontrakt dla `/pmc-implement` z kolejnego etapu.
- **„What We're NOT Doing” jest pierwszorzędną sekcją.** Odstępstwo od reguły z AGENTS.md (test współbieżności) jest nazwane, uzasadnione i ma właściciela (etap 06), a nie ukryte.
- **Przegląd planu łapie problemy, zanim powstanie kod.** F1 (dług, który archiwizacja by przeoczyła) i F2 (jednodniowe wypożyczenie dające 400) to rzeczy, które w kodzie kosztowałyby iterację albo zgłoszenie od użytkownika; w planie kosztowały kilka linijek.
- **Most do slajdu 29:** następna komenda to `/pmc-implement wypozyczenie-z-odmowa-konfliktu phase 1`, a po implementacji `/pmc-impl-review` porówna kod z tym planem.

## Problemy i obejścia

- **Change ID inny niż w poleceniu etapu.** Zadanie podsuwało przykład `wypozyczenie-z-blokada-konfliktu`, ale roadmapa (etap 03) ma już `Change ID: wypozyczenie-z-odmowa-konfliktu` dla S-01. Wzięto ID z roadmapy, bo inaczej synchronizacja statusu (`ready` → `planning`) nie znalazłaby elementu.
- **Tytuł w `change.md` bez polskich znaków** („Wypozyczenie z odmowa konfliktu”). `/pmc-new` bez opisu zamiaru buduje tytuł mechanicznie z ID. Na żywo można dopisać zamiar po ID, np. `/pmc-new wypozyczenie-z-odmowa-konfliktu wypożyczenie z odmową 409 przy konflikcie`, i skill ułoży ładny tytuł.
- **Pytania bez okienek i odtworzone po fakcie.** Zakaz AskUserQuestion w trybie autonomicznym: agent podjął decyzje w myślach, odpowiadając z seeda, i od razu zapisał `plan.md` i `plan-brief.md`. Pary pytanie → odpowiedź w sekcji „Pytania skilla i odpowiedzi” (łącznie z cytatem podsumowania skilla) spisano dopiero w tym logu, po zapisaniu planu, według formatu pytań skilla (rekomendacja pierwsza, Strength/Tradeoff). Przed powstaniem `plan.md` nic z tego nie zostało wyświetlone. Na żywo prezenter zobaczy okienka wyboru; sformułowania będą inne, decyzje powinny być te same.
- **Brak subagentów.** `/pmc-plan` każe badać kod 2–3 równoległymi agentami, a `/pmc-plan-review` w trybie głębokim jednym agentem weryfikującym. Narzędzia `Agent` nie było w sesji (jak w etapie 03), więc badanie i weryfikację najbardziej ryzykownych twierdzeń zrobiono lokalnie: odczyt plików, `ls`, sprawdzenie klasy `AutoConfigureMockMvc` w jarze z `~/.m2`, uruchomienie `npx ng test --watch=false` na szkielecie (2/2 zielone, bez trybu watch). Na żywo Claude Code uruchomi agentów Explore (+1–2 min).
- **Reguła z AGENTS.md kontra polecenie etapu.** AGENTS.md wymaga testu współbieżności przy każdej zmianie logiki niezmiennika; polecenie etapu odkłada go do etapu 06. Wygrało polecenie (demo ma osobny etap jakości), a konflikt opisano w planie i zabezpieczono poprawką F1. Uwaga o pochodzeniu: przed napisaniem planu agent skonsultował się z doradcą (silniejszy model, ten sam przebieg), który wskazał ten konflikt jako najbardziej prawdopodobne ustalenie przeglądu, a także zasugerował usunięcie kolumny `role`, ustalenie granicy 14 dni i pułapki dat w testach. Przegląd pisał ten sam agent po przeczytaniu tych rad, więc F1 i usunięcie `role` NIE są niezależnym potwierdzeniem, tylko efektem zewnętrznej rady włączonej do planu i przeglądu.
- **Self-review.** Plan i przegląd napisał ten sam agent, więc przegląd jest słabszy niż na żywo w świeżej sesji. Ustalenia F1–F5 są prawdziwe (każde wskazuje konkretne miejsce w planie), ale recenzent z zewnątrz pewnie znalazłby inne.
- **Commit wbrew skillowi.** `/pmc-plan` mówi, żeby nie commitować artefaktów planowania (commit robi pierwsza faza `/pmc-implement`). Polecenie etapu wymaga commita i tagu `04-plan`, żeby dało się wrócić do stanu sprzed kodu; wygrało polecenie.
- **Status `plan_reviewed`.** `/pmc-plan-review` ustawia ten status w `change.md` przy zapisie raportu (po `planned` z `/pmc-plan`). Roadmapa zostaje `planning`.

### Niezależna weryfikacja (do wykonania przez Piotra)

Wynik sprawdził tylko agent, który go napisał. Sprawdź sam, w katalogu repo:

1. `grep -c '^- \[ \]' context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md` → 12, a `grep -c '^- \[' context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md` też 12 (checkboxy tylko w Progress).
2. `grep -n 'EXCLUDE USING gist' context/changes/wypozyczenie-z-odmowa-konfliktu/plan.md` → kontrakt z `'[)'` i `WHERE (returned_at IS NULL)`.
3. `grep -n 'S-01 |' context/foundation/roadmap.md` → status `planning`; `grep -n 'warunek zamknięcia' context/foundation/roadmap.md` → 1 trafienie.
4. `grep -c 'Decision\*\*: FIXED' context/changes/wypozyczenie-z-odmowa-konfliktu/reviews/plan-review.md` → 5.
5. `git diff --name-status 03-roadmap 04-plan` → tylko pliki w `context/changes/wypozyczenie-z-odmowa-konfliktu/`, `context/foundation/roadmap.md` i `demo/stages/04-plan.md`.

## Czas

- `/pmc-new`: ~0,5 min
- `/pmc-plan` do oceny złożoności (z agentami Explore): ~2–3 min
- 6 pytań w 2 rundach + zatwierdzenie faz: ~2–3 min
- zapis planu i briefu: ~2 min
- `/pmc-plan-review` (z agentem weryfikującym): ~2–3 min
- triage 5 ustaleń: ~2 min
- commit i tag: ~0,5 min

Razem: **~11–14 min** na żywo. Wersja skrócona: pokazać gotowy `plan-brief.md` i sam przegląd z triage (~6 min).
