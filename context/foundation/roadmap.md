---
project: "Wypożyczalnia sprzętu firmowego"
version: 1
status: draft
created: 2026-12-01
updated: 2026-12-01
prd_version: 1
main_goal: quality
top_blocker: none
milestone_id: mvp-bez-podwojnych-wypozyczen
milestone_seq: 1
milestone_status: open
---

# Roadmap: Wypożyczalnia sprzętu firmowego

> Wyprowadzone z `context/foundation/prd.md` (v1) + automatycznie zbadanego punktu bazowego kodu.
> Edycja w miejscu; kolejny kamień milowy kontynuuje ten plik. Archiwizuj tylko wtedy, gdy zastąpi go niezależna mapa drogowa.
> Wycinki poniżej są w kolejności zależności. Tabela „At a glance” jest indeksem.

## Milestone

**M-1: MVP wypożyczalni bez podwójnych wypożyczeń** — Status: open

- **Intent:** Pracownicy wypożyczają i oddają sprzęt w aplikacji, która odmawia nakładających się terminów, a administrator widzi przeterminowane i dodaje sprzęt — Excel przestaje być potrzebny. Pierwszym dowodem jest gwiazda przewodnia (najmniejszy przepływ end-to-end, który potwierdza, że produkt rozwiązuje swój główny problem): wypożyczenie z odmową konfliktu widoczną w UI.
- **Source materials:** `context/foundation/prd.md` (v1)
- **Done when:** każdy element S-NN poniżej ma status `done`.
- **Scope anchors:** US-01, US-02, US-03; FR-001 – FR-008 (wszystkie konieczne).

## Vision recap

Biuro ~150 osób prowadzi wypożyczenia laptopów, projektorów i kamer w Excelu, który nie blokuje konfliktów — dwie osoby dostają ten sam projektor na to samo spotkanie, a nikt nie wie, kto trzyma sprzęt po terminie. Sednem produktu jest reguła, która odmawia nakładającego się wypożyczenia w chwili jego tworzenia, także przy dwóch równoczesnych kliknięciach; status „przeterminowane” wynika z dat i faktu zwrotu, a nie z ręcznej adnotacji.

## North star

**S-01: Pracownik widzi listę sprzętu i wypożycza egzemplarz na termin; konflikt terminów kończy się odmową 409 widoczną w UI** — ten wycinek bezpośrednio sprawdza główne kryterium sukcesu („zero podwójnych wypożyczeń”), a przy celu `quality` poprawność reguły #1 pod współbieżnością musi być udowodniona, zanim cokolwiek innego ma znaczenie.

> Gwiazda przewodnia oznacza tu najmniejszy wycinek end-to-end, którego udane dostarczenie potwierdza główną hipotezę produktu; stoi tak wcześnie, jak pozwalają warunki wstępne, bo reszta ma sens tylko wtedy, gdy to działa.

## At a glance

| ID   | Change ID                         | Outcome (user can …)                                                                                     | Prerequisites | PRD refs                                 | Status   |
| ---- | --------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------- | -------- |
| S-01 | wypozyczenie-z-odmowa-konfliktu   | pracownik widzi listę sprzętu i wypożycza egzemplarz na termin; konflikt → odmowa 409 widoczna w UI     | —             | US-01, FR-001, FR-002, FR-003, FR-008     | in-progress |
| S-02 | zwrot-sprzetu                     | pracownik zwraca swoje wypożyczenie, administrator zwraca dowolne; egzemplarz znów jest dostępny        | S-01          | US-03, FR-004, FR-005                     | proposed |
| S-03 | przeterminowane-dla-admina        | administrator widzi listę przeterminowanych wypożyczeń i domyka je zwrotem                              | S-01, S-02    | US-02, FR-007                             | proposed |
| S-04 | dodawanie-sprzetu                 | administrator dodaje sprzęt, który od razu pojawia się na liście dla pracowników                         | S-01          | FR-006                                    | proposed |

## Streams

Pomoc nawigacyjna — grupuje elementy o wspólnym łańcuchu warunków wstępnych. Kanoniczna kolejność pozostaje w grafie zależności poniżej; ta tabela to proponowana kolejność czytania równoległych ścieżek.

| Stream | Theme                        | Chain                        | Note                                                                                       |
| ------ | ---------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------ |
| A      | Cykl życia wypożyczenia      | `S-01` → `S-02` → `S-03`     | Najpierw poprawność reguły #1 (cel `quality`), potem zwrot i liczony status przeterminowania. |
| B      | Ewidencja sprzętu            | `S-04`                       | Dołącza do strumienia A w `S-01`; po nim może iść równolegle z `S-02` i `S-03`.             |

## Baseline

Co już jest w kodzie na dzień `2026-12-01` (zbadane automatycznie + potwierdzone przez użytkownika).
Wycinki poniżej zakładają te elementy i NIE tworzą ich szkieletu ponownie.

- **Frontend:** partial — według tech-stack.md: osobna aplikacja SPA w `frontend/`; szkielet bez ekranów, pusta tablica tras (`frontend/src/app/app.routes.ts`).
- **Backend / API:** partial — według tech-stack.md: aplikacja w `backend/`; tylko klasa startowa (`backend/src/main/java/com/example/wypozyczalnia/WypozyczalniaApplication.java`), brak kontrolerów i endpointów.
- **Data:** partial — według tech-stack.md: relacyjna baza z migracjami; połączenie skonfigurowane (`backend/src/main/resources/application.properties`, walidacja schematu), katalog migracji pusty, baza lokalna w `docker-compose.yml`; konfiguracja testów integracyjnych z kontenerem bazy istnieje (`backend/src/test/java/com/example/wypozyczalnia/TestcontainersConfiguration.java`).
- **Auth:** absent — zgodnie z PRD (Access Control): brak prawdziwej autentykacji w MVP; wybór użytkownika z listy powstaje w S-01.
- **Deploy / infra:** partial — lokalnie przez `docker-compose.yml` (tylko baza); brak potoku CI w repo (`.github/` nie istnieje), produkcja poza zakresem.
- **Observability:** partial — zależność endpointów zdrowia w `backend/pom.xml`, bez dodatkowej konfiguracji; PRD nie stawia wymagań obserwowalności.

## Foundations

Brak foundations w tym kamieniu milowym. Cel `quality` każe sekwencjonować je chętnie, ale żaden nie ma tu uczciwego powodu: PRD nie ma wymagań obserwowalności, kontrola dostępu to wybór użytkownika z listy (mieści się w S-01), a warstwa danych i ścieżka testów integracyjnych są już w Baseline. Zgodnie z regułą stopniowego ujawniania każdy element techniczny pojawia się w pierwszym wycinku, który go potrzebuje.

## Slices

### S-01: Wypożyczenie z odmową konfliktu

- **Outcome:** pracownik wybiera siebie z listy użytkowników, widzi listę sprzętu z dostępnością i wypożycza egzemplarz na zakres dat [od, do); nakładający się termin kończy się odmową HTTP 409 z czytelnym komunikatem widocznym w UI.
- **Change ID:** wypozyczenie-z-odmowa-konfliktu
- **PRD refs:** US-01, FR-001, FR-002, FR-003, FR-008
- **Prerequisites:** —
- **Parallel with:** —
- **Blockers:** — (warunek zamknięcia, nie startu: S-01 nie przechodzi w `done`, dopóki test dwóch równoczesnych żądań i e2e z etapu jakości nie przejdą; zob. `context/changes/wypozyczenie-z-odmowa-konfliktu/change.md`). **Spełniony 2026-12-01 (etap 06):** test współbieżności na Testcontainers i 3 e2e Playwright zielone; `done` ustawi `/pmc-archive wypozyczenie-z-odmowa-konfliktu`.
- **Unknowns:**
  - Skąd pochodzi startowa lista sprzętu i użytkowników, skoro dodawanie sprzętu (S-04) przychodzi później? — Owner: team. Block: no.
  - Czy „dostępność” na liście dotyczy dnia dzisiejszego, czy zakresu dat wybranego przez pracownika? — Owner: product owner. Block: no.
- **Risk:** Reguła #1 musi trzymać na poziomie danych także przy dwóch równoczesnych żądaniach — sprawdzenie w logice aplikacji nie wystarczy, więc wycinek obejmuje test współbieżności; dlatego idzie pierwszy.
- **Status:** in-progress

### S-02: Zwrot sprzętu

- **Outcome:** pracownik zwraca własne wypożyczenie, administrator zwraca dowolne; zwrócone wypożyczenie przestaje blokować termin, a inny pracownik nie może zwrócić cudzego.
- **Change ID:** zwrot-sprzetu
- **PRD refs:** US-03, FR-004, FR-005
- **Prerequisites:** S-01
- **Parallel with:** S-04
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Zwrot zmienia, które wypożyczenia są „aktywne” dla reguły #1 — po zwrocie ten sam termin musi znów dać się wypożyczyć, więc wycinek idzie zaraz po S-01, na jego danych.
- **Status:** proposed

### S-03: Przeterminowane dla administratora

- **Outcome:** administrator w ≤ 10 sekund widzi listę wypożyczeń, których data „do” minęła, a sprzętu nie zwrócono; po oznaczeniu zwrotu wypożyczenie znika z listy.
- **Change ID:** przeterminowane-dla-admina
- **PRD refs:** US-02, FR-007
- **Prerequisites:** S-01, S-02
- **Parallel with:** S-04
- **Blockers:** —
- **Unknowns:**
  - Jak zweryfikować przeterminowanie, skoro aplikacja nie pozwala utworzyć wypożyczenia w przeszłości (data od ≥ dziś)? Potrzebne dane testowe z datami z przeszłości, wstawione z pominięciem walidacji. — Owner: team. Block: no.
- **Risk:** Status jest liczony z dat i faktu zwrotu, nigdy przechowywany; wycinek zależy od S-02, bo kryterium „znika po zwrocie” wymaga działającego zwrotu.
- **Status:** proposed

### S-04: Dodawanie sprzętu przez administratora

- **Outcome:** administrator dodaje nowy sprzęt, który od razu pojawia się na liście sprzętu z dostępnością.
- **Change ID:** dodawanie-sprzetu
- **PRD refs:** FR-006
- **Prerequisites:** S-01
- **Parallel with:** S-02, S-03
- **Blockers:** —
- **Unknowns:** —
- **Risk:** Najmniej ryzykowny wycinek; zależy od S-01 tylko przez listę sprzętu i wybór roli administratora, więc może iść równolegle z zwrotem i przeterminowanymi.
- **Status:** proposed

## Backlog Handoff

| Roadmap ID | Change ID                       | Suggested issue title                                              | Ready for `/pmc-plan` | Notes |
| ---------- | ------------------------------- | ------------------------------------------------------------------ | --------------------- | ----- |
| S-01       | wypozyczenie-z-odmowa-konfliktu | Wypożyczenie sprzętu na termin z odmową 409 przy konflikcie        | yes                   | Run `/pmc-plan wypozyczenie-z-odmowa-konfliktu` |
| S-02       | zwrot-sprzetu                   | Zwrot sprzętu przez pracownika lub administratora                  | no                    | Czeka na S-01 |
| S-03       | przeterminowane-dla-admina      | Widok przeterminowanych wypożyczeń dla administratora              | no                    | Czeka na S-01 i S-02 |
| S-04       | dodawanie-sprzetu               | Dodawanie sprzętu przez administratora                             | no                    | Czeka na S-01 |

## Open Roadmap Questions

1. **Brak otwartych pytań blokujących.** — Kontrola jakości shape-notes: `accepted`, wszystkie gray areas rozstrzygnięte przez product ownera. Block: no.
2. **Kiedy uruchomić potok CI zadeklarowany w tech-stack.md?** Żaden wycinek go nie wymaga do weryfikacji (testy uruchamiane lokalnie). — Owner: team. Block: roadmap-wide, no.

## Parked

- **Powiadomienia e‑mail** — Why parked: PRD §Non-Goals; admin sam sprawdza listę przeterminowanych.
- **Integracja z AD/SSO** — Why parked: PRD §Non-Goals; w MVP wybór użytkownika z listy.
- **Zdjęcia sprzętu** — Why parked: PRD §Non-Goals; nie wpływają na problem podwójnych wypożyczeń.
- **Kary za przeterminowanie** — Why parked: PRD §Non-Goals; MVP tylko pokazuje przeterminowane.
- **Rezerwacje cykliczne** — Why parked: PRD §Non-Goals; każde wypożyczenie to jeden zakres dat.
- **Aplikacja mobilna** — Why parked: PRD §Non-Goals.
- **Wysoka dostępność (HA)** — Why parked: PRD §Non-Goals (niefunkcjonalny).
- **Dokładność godzinowa terminów** — Why parked: PRD §Non-Goals; MVP liczy z dokładnością do dnia.
- **Środowisko produkcyjne** — Why parked: wdrożenie tylko lokalne (tech-stack.md: self-host, docker compose na potrzeby demo).

## Milestone History

(Tylko dopisywanie. Pusta przy pierwszym kamieniu milowym.)

## Done

(Pusta przy pierwszym generowaniu. Wpisy dodaje `/pmc-archive`.)
