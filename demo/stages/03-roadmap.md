# Etap 03: Roadmapa MVP (slajd 27)

Repo: `C:\Claude\demo-wypozyczalnia` · tag: `03-roadmap` (na bazie `02-stack`) · data: 2026-12-01

Metoda uruchomienia skilla: **narzędzie Skill** (`pmc-roadmap`) załadowało instrukcje; doczytano tylko wskazany przez skill plik `references/milestone-state.md` (pierwsze uruchomienie, stan `NO_MILESTONE`). Pytania skilla agent zadał sam sobie i odpowiedział jako product owner / tech lead na podstawie `demo/demo-seed.md`.

## Komendy

Dokładnie to, co prezenter wpisuje w Claude Code, w tej kolejności (w katalogu `C:\Claude\demo-wypozyczalnia`):

1. `/pmc-roadmap`
2. (źródła) „PRD w context/foundation/prd.md (Rekomendowane)”
3. (punkt bazowy) „Wygląda dobrze — kontynuuj”
4. (cel) „quality (Rekomendowane)”
5. (gwiazda przewodnia) „S-01 — pracownik widzi listę sprzętu i wypożycza egzemplarz na termin; konflikt → 409 w UI (Rekomendowane)”
6. (główne ryzyko) „none (Rekomendowane)”
7. `go`
8. „Zrób commit `03: roadmapa MVP` i tag `03-roadmap`.”

## Pytania skilla i odpowiedzi

Oznaczenie „(inferencja: seed milczy)” = seed nie zawiera odpowiedzi wprost.

### Krok 0: stan kamienia milowego

- **Skill:** „`context/foundation/roadmap.md` nie istnieje — żaden kamień milowy nie jest otwarty, to pierwsze uruchomienie.” (bez pytania)

### Krok 1: źródła

- **P:** „Jakie są materiały źródłowe dla tego kamienia milowego? [PRD w context/foundation/prd.md (Rekomendowane) / Inne dokumenty — podam ścieżki / Sam opiszę kamień milowy / Anuluj]”
  **O (PO):** „PRD w context/foundation/prd.md (Rekomendowane).”

### Krok 3: gotowość PRD (bez pytania)

```
Kontrola gotowości PRD (heurystyka, 4 sygnały, po 1 punkcie):
  [✓] Vision & Problem Statement nietrywialne
  [✓] ≥ 1 wypełniona historia użytkownika (US-01..US-03)
  [✓] ≥ 1 FR must-have (FR-001..FR-008, wszystkie must-have)
  [✓] Business Logic wypełnione
  Wynik: 4/4
  Otwarte pytania w PRD: 1 (nieblokujące: „Brak otwartych pytań blokujących”)
```

### Krok 4: punkt bazowy

- **Skill:** „Punkt bazowy kodu (zbadany automatycznie): Frontend: partial — szkielet SPA, pusta tablica tras (`frontend/src/app/app.routes.ts`) · Backend/API: partial — tylko klasa startowa, brak kontrolerów · Data: partial — połączenie i walidacja schematu skonfigurowane, katalog migracji pusty, baza w `docker-compose.yml`, konfiguracja testów z kontenerem bazy istnieje · Auth: absent — zgodnie z PRD (brak autentykacji w MVP) · Deploy/infra: partial — tylko baza w compose, brak `.github/` · Observability: partial — zależność endpointów zdrowia, bez konfiguracji.”
- **P:** „Czy ten punkt bazowy odpowiada Twojemu rozumieniu? [Wygląda dobrze — kontynuuj / Popraw jedną lub więcej warstw / Dodaj coś niewymienionego]”
  **O (tech lead):** „Wygląda dobrze — kontynuuj.”

### Krok 5: trzy pytania kotwiczące

- **P (Cel):** „Na co ma być nastawiona kolejność prac? [quality (Rekomendowane) — PRD §Kryteria sukcesu: »zero podwójnych wypożyczeń w miesiącu pilota« i guardrail o równoczesnych żądaniach; poprawność reguły #1 jest sednem / speed — rozsądne przy MVP w 3 tygodnie (frontmatter PRD); wybierz, gdy liczy się szybkie domknięcie zakresu / low-complexity — rozsądne przy małej skali (~200 egzemplarzy, kilkadziesiąt wypożyczeń dziennie); wybierz, gdy chcesz najprostszych rozwiązań / Coś innego]”
  **O (PO):** „quality (Rekomendowane). Sukces MVP to zero podwójnych wypożyczeń; reguła musi trzymać przy dwóch równoczesnych żądaniach.”
- **P (Gwiazda przewodnia):** „Która pierwsza historyjka ma udowodnić, że produkt działa? [S-01 (US-01) — pracownik widzi listę sprzętu i wypożycza egzemplarz na termin; konflikt → odmowa 409 widoczna w UI (Rekomendowane) — wprost główne kryterium sukcesu / S-03 (US-02) — administrator widzi przeterminowane; rozsądne, bo to drugie główne kryterium (»10 sekund«), ale wymaga istniejących wypożyczeń / S-04 (FR-006) — administrator dodaje sprzęt; rozsądne, bo ma najmniej warunków wstępnych, ale nie dowodzi niczego o konfliktach / Coś innego]”
  **O (PO):** „S-01 (Rekomendowane). Pierwszy slice z seeda: lista sprzętu i wypożyczenie na termin, konflikt terminów kończy się odmową 409 widoczną w UI. Zwrot, przeterminowane i dodawanie sprzętu to kolejne slice'y.”
- **P (Główne ryzyko):** „Co najbardziej grozi temu, że MVP nie powstanie? [none (Rekomendowane) — PRD nie ma blokujących pytań, skala mała, zakres 8 wymagań / skills — rozsądne, bo stack to nowe wersje główne (Spring Boot 4, Testcontainers 2, Jackson 3, etap 02); wybierz, gdy zespół ich nie zna / time — rozsądne przy 3 tygodniach dla 2–3 osób; wybierz, gdy chcesz agresywnie parkować / Coś innego]”
  **O (tech lead):** „none (Rekomendowane). Zespół zna stack (samokontrola w etapie 02: 5/5), nowe wersje główne to ryzyko implementacyjne, nie blokada.” (inferencja: seed milczy o blokadach; mówi „brak twardego deadline'u”)

### Krok 5e: synteza (bez pytania)

- **Skill:** „Ustalamy ramy mapy drogowej: Cel sekwencjonowania: `quality` · Gwiazda przewodnia: `S-01 — wypożyczenie z odmową konfliktu` · Główne ryzyko: `none` (0 blokujących pytań w PRD) · Inwestycje: w data głęboko (reguła #1 egzekwowana na poziomie danych, współbieżność); reszta lekko. Powiedz »go«, żeby ruszyć dalej, albo nadpisz dowolną linię.”
  **O (PO):** „go”

### Krok 9: kolizja

- Brak — `roadmap.md` nie istniał.

## Artefakty

- `context/foundation/roadmap.md` — 13 sekcji (z `## Streams`), 0 foundations, 4 wycinki pionowe. Kluczowe fragmenty:

  ```yaml
  main_goal: quality
  top_blocker: none
  milestone_id: mvp-bez-podwojnych-wypozyczen
  milestone_seq: 1
  milestone_status: open
  ```

  | ID   | Change ID                       | Prerequisites | PRD refs                             | Status   |
  | ---- | ------------------------------- | ------------- | ------------------------------------ | -------- |
  | S-01 | wypozyczenie-z-odmowa-konfliktu | —             | US-01, FR-001, FR-002, FR-003, FR-008 | ready    |
  | S-02 | zwrot-sprzetu                   | S-01          | US-03, FR-004, FR-005                 | proposed |
  | S-03 | przeterminowane-dla-admina      | S-01, S-02    | US-02, FR-007                         | proposed |
  | S-04 | dodawanie-sprzetu               | S-01          | FR-006                                | proposed |

  Mapa zależności (Streams): A `S-01 → S-02 → S-03` (cykl życia wypożyczenia), B `S-04` (dołącza w S-01, równolegle z S-02/S-03).
  Parked: 8 Non-Goals z PRD (e-mail, AD/SSO, zdjęcia, kary, cykliczne, mobilna, HA, dokładność godzinowa) + środowisko produkcyjne.

- Podsumowanie skilla (Krok 10):

  ```
  Kamień milowy:      M-1: MVP wypożyczalni bez podwójnych wypożyczeń (mvp-bez-podwojnych-wypozyczen) — open
  Główny cel: quality · Blokada nr 1: none · Baseline present: — (wszystkie warstwy partial/absent)
  Foundations: 0 · Wycinki: 4 · ready: 1 | proposed: 3 | blocked: 0
  Pokrycie PRD: 8/8 FR · Otwarte pyt. mapy: 2 · Parked: 9
  ► Twój następny ruch: /pmc-plan wypozyczenie-z-odmowa-konfliktu dla S-01 (to JEST gwiazda przewodnia).
  ```

## Omówienie dla prezentera

- **Slajd 27: roadmapa to graf, nie kalendarz.** W pliku nie ma ani jednej daty ani estymacji. Kolejność wynika z pola `Prerequisites`, a równoległość z `Parallel with` (S-04 może iść obok S-02/S-03 w osobnej sesji agenta).
- **Wycinki pionowe zamiast warstw.** Nie ma „wycinka bazy” ani „wycinka API”. Każdy S-NN to „użytkownik może…” od danych po ekran. Pokaż sekcję `## Foundations`: jest pusta i wyjaśnia dlaczego (reguła stopniowego ujawniania).
- **Gwiazda przewodnia to wątek z etapu 01.** S-01 to dokładnie „dwie osoby, ten sam projektor”: lista, wypożyczenie, odmowa 409 w UI. Jest `ready`, więc skill rekomenduje jeden ruch, nie menu.
- **Skill pyta tylko o 3 rzeczy**, każdą z rekomendacją opartą na cytacie z PRD. Punkt bazowy sam zbadał w kodzie (puste trasy, pusty katalog migracji), nie pytał „co już macie”.
- **Niewiadome są nazwane, nie ukryte.** S-03 ma niewiadomą: przeterminowania nie da się wyklikać, bo PRD zabrania wypożyczeń w przeszłości, więc test potrzebuje danych z datami wstecz. To trafia do planowania, zanim zaskoczy implementującego.
- **Most do slajdu 28:** `## Backlog Handoff` daje gotowe `Change ID` → następna komenda to `/pmc-plan wypozyczenie-z-odmowa-konfliktu` (albo `/pmc-new` z tym ID).

## Problemy i obejścia

- **Brak narzędzia subagentów.** Skill każe badać punkt bazowy równoległymi subagentami (6 warstw). W tej sesji narzędzie `Agent` nie było dostępne, więc sondy wykonano sekwencyjnie w głównym kontekście (lista plików, `pom.xml`, `application.properties`, katalog migracji, trasy, `docker-compose.yml`, brak `.github/`). Skill przewiduje taki fallback. Na żywo Claude Code uruchomi równoległe agenty Explore (~1 min dłużej, ale efektowniej).
- **Cel `quality` a zero foundations.** Krok 6d mówi, że przy `quality` foundations sekwencjonuje się chętnie. Świadomie nie dodano żadnego: wybór użytkownika z listy (FR-008) mieści się w S-01, a warstwa danych i testy integracyjne są w Baseline. Dodanie F-01 przesunęłoby rekomendację następnego ruchu z gwiazdy przewodniej na foundation. Uzasadnienie zapisano w sekcji `## Foundations`.
- **Dane startowe.** Dodawanie sprzętu (S-04) jest po S-01, więc S-01 potrzebuje startowej listy sprzętu i użytkowników. Nie wpisano tego jako warunku wstępnego (wtedy S-01 nie byłby `ready`), tylko jako niewiadomą S-01 z `Block: no` — dane startowe to zakres samego wycinka.
- **Dwuznaczność FR-001.** „Dostępność” na liście: na dziś czy dla wybranego zakresu? PRD i seed tego nie rozstrzygają; zapisane jako niewiadoma S-01, `Block: no`, właściciel product owner.
- **Guardrail „bez szczegółów technicznych”.** `shape-notes.md` w `## Forward: technical-roadmap` zawiera gotowy SQL (`EXCLUDE USING gist`). Skill zabrania nazw frameworków i schematów w roadmapie, więc w S-01 zostało tylko „reguła #1 musi trzymać na poziomie danych przy dwóch równoczesnych żądaniach”. SQL żyje w `AGENTS.md` i trafi do planu.
- **Gotowość PRD 4/4**, pokrycie 8/8 FR i 3/3 US. Samokontrola (17 punktów) przeszła za pierwszym razem; nagłówki sekcji zostały po angielsku (kontrakt skilla dla narzędzi downstream), treść po polsku.
- **CI.** `tech-stack.md` deklaruje GitHub Actions, ale w repo nie ma potoku i żaden wycinek go nie wymaga. Nie zrobiono z tego foundation; zapisane jako nieblokujące pytanie mapy nr 2.
- **Ryzyko `skills` odrzucone świadomie.** Spring Boot 4 / Testcontainers 2 / Jackson 3 to nowe wersje główne (etap 02); jako tech lead wybrano `none`, bo zespół deklaruje znajomość stacku. Jeśli implementacja S-01 utknie na API Boot 4, warto wrócić i zmienić `top_blocker` na `skills`.

### Niezależna weryfikacja (do wykonania przez Piotra)

Wynik sprawdził tylko agent, który go napisał. Sprawdź sam, w katalogu repo:

1. `grep -c '^## ' context/foundation/roadmap.md` → 13 (Milestone … Done).
2. `for i in 1 2 3 4 5 6 7 8; do grep -c "FR-00$i" context/foundation/roadmap.md; done` → każda wartość ≥ 2 (każde FR w co najmniej jednym wycinku).
3. `grep -n 'milestone_status: open' context/foundation/roadmap.md` oraz `grep -n 'Status:\*\* ready' context/foundation/roadmap.md` → dokładnie jeden `ready` (S-01).
4. `grep -niE 'gist|spring|angular|postgres' context/foundation/roadmap.md` → pusty wynik (żadnych szczegółów stacku).
5. `git diff --name-status 03-roadmap~1 03-roadmap` → tylko `A context/foundation/roadmap.md` i `A demo/stages/03-roadmap.md`.

## Czas

- `/pmc-roadmap` do pytania o źródła: ~0,5 min
- sondy punktu bazowego (na żywo równoległe agenty): ~1–2 min
- 3 pytania kotwiczące + „go”: ~2 min
- generowanie i samokontrola, zapis: ~1–2 min
- commit i tag: ~0,5 min

Razem: **~5–7 min** na żywo.
