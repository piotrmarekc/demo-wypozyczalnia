---
project: "Wypożyczalnia sprzętu firmowego"
version: 1
status: draft
created: 2026-12-01
context_type: greenfield
product_type: web-app
target_scale:
  users: large
  qps: low
  data_volume: small
timeline_budget:
  mvp_weeks: 3
  hard_deadline: null
  after_hours_only: false
---

# Wypożyczalnia sprzętu firmowego — PRD

## Vision & Problem Statement

Biuro liczące ok. 150 osób prowadzi wypożyczenia sprzętu firmowego (laptopy, projektory, kamery) w Excelu. Excel nie blokuje konfliktów, więc regularnie dwie osoby dostają ten sam projektor na to samo spotkanie. Drugi koszt: nikt nie wie, kto trzyma sprzęt po terminie.

Wgląd: problemem nie jest brak listy sprzętu, tylko brak reguły, która odmawia nakładającego się wypożyczenia w chwili jego tworzenia, także wtedy, gdy dwie osoby klikają jednocześnie. Arkusz tego nie potrafi z definicji. Status „przeterminowane” ma wynikać z dat i faktu zwrotu, a nie z czyjejś ręcznej adnotacji.

## User & Persona

**Pracownik** — członek biura ~150 osób. Sięga po aplikację, gdy potrzebuje sprzętu (np. projektora na spotkanie) na konkretny termin: przegląda listę sprzętu z dostępnością, wypożycza na zakres dat, potem oddaje.

### Secondary persona

**Administrator IT** — dodaje sprzęt do ewidencji, widzi, co jest przeterminowane, oznacza zwrot.

## Success Criteria

### Primary
- Zero podwójnych wypożyczeń w miesiącu pilota.
- Administrator w 10 sekund widzi listę przeterminowanych wypożyczeń.

### Secondary
- Pracownik sam, bez pytania administratora, sprawdza dostępność sprzętu i wypożycza go na termin.

### Guardrails
- Odmowa przy konflikcie zawsze ma czytelny komunikat (pracownik wie, dlaczego nie może wypożyczyć).
- Reguła braku nakładania się trzyma także przy dwóch równoczesnych żądaniach.

## User Stories

### US-01: Pracownik wypożycza sprzęt na termin

- **Given** pracownik wybrany z listy użytkowników i egzemplarz sprzętu bez aktywnego wypożyczenia w terminie 10.12–12.12
- **When** wypożycza ten egzemplarz na zakres od 10.12 do 12.12
- **Then** wypożyczenie zostaje przyjęte, a egzemplarz jest niedostępny w tym zakresie

#### Acceptance Criteria
- Zakresy są półotwarte [od, do): wypożyczenie kończące się 10.12 i wypożyczenie zaczynające się 10.12 NIE kolidują.
- Wypożyczenie nakładające się na aktywne wypożyczenie tego samego egzemplarza jest odrzucane z czytelnym komunikatem i kodem HTTP 409.
- Przy dwóch równoczesnych żądaniach o ten sam egzemplarz i nakładające się terminy przyjęte zostaje co najwyżej jedno; drugie dostaje 409.
- Data od wcześniejsza niż dziś → odmowa.
- Wypożyczenie dłuższe niż 14 dni → odmowa.

### US-02: Administrator widzi przeterminowane

- **Given** wypożyczenie, którego data do minęła, a sprzętu nie zwrócono
- **When** administrator otwiera widok przeterminowanych
- **Then** widzi to wypożyczenie na liście przeterminowanych

#### Acceptance Criteria
- Status „przeterminowane” jest liczony z daty do i braku zwrotu; nikt nie ustawia go ręcznie.
- Po oznaczeniu zwrotu wypożyczenie znika z listy przeterminowanych.
- Administrator dociera do listy w ≤ 10 sekund.

### US-03: Zwrot sprzętu

- **Given** aktywne wypożyczenie pracownika
- **When** ten pracownik albo administrator oznacza zwrot
- **Then** wypożyczenie przestaje być aktywne, a egzemplarz znów jest dostępny w tym terminie

#### Acceptance Criteria
- Inny pracownik nie może zwrócić cudzego wypożyczenia.

## Functional Requirements

### Sprzęt i dostępność
- FR-001: Pracownik can przeglądać listę sprzętu z dostępnością. Priority: must-have
  > Socrates: Kontrargument rozważony: „lista z dostępnością w zakresie dat to najdroższy ekran MVP; wystarczyłaby lista bez dostępności i odmowa przy konflikcie”. Rozstrzygnięcie: zostaje. Product owner: dostępność na liście to sedno MVP, bez niej pracownik zgaduje jak w Excelu.

### Wypożyczenia
- FR-002: Pracownik can wypożyczyć egzemplarz sprzętu na zakres dat od–do z dokładnością do dnia. Priority: must-have
  > Socrates: Kontrargument rozważony: „dokładność do dnia nie obsłuży spotkania 2-godzinnego — projektor zablokowany na cały dzień”. Rozstrzygnięcie: zostaje. Product owner: dokładność do dnia wystarczy; zakresy półotwarte [od, do) pozwalają oddać i wydać sprzęt tego samego dnia.
- FR-003: Pracownik can otrzymać odmowę z czytelnym komunikatem, gdy wybrany termin nakłada się na aktywne wypożyczenie tego samego egzemplarza. Priority: must-have
  > Socrates: Kontrargument rozważony: „przy kilkudziesięciu wypożyczeniach dziennie równoczesne kliknięcia są rzadkie, obsługa współbieżności to przerost”. Rozstrzygnięcie: zostaje, łącznie ze współbieżnością. Product owner: reguła musi trzymać także przy dwóch równoczesnych żądaniach; to dokładnie ten błąd, który dziś robi Excel.
- FR-004: Pracownik can zwrócić sprzęt, który sam wypożyczył. Priority: must-have
  > Socrates: Kontrargument rozważony: „zwrot powinien potwierdzać tylko admin, bo pracownik może kliknąć ‚oddane’ bez oddania”. Rozstrzygnięcie: zostaje. Product owner: zwraca pracownik, który wypożyczył, albo admin.
- FR-005: Administrator can oznaczyć zwrot dowolnego wypożyczenia. Priority: must-have
  > Socrates: Kontrargument rozważony: „dwie ścieżki zwrotu (pracownik i admin) to podwójny kod przy tym samym efekcie”. Rozstrzygnięcie: zostaje. Product owner: admin musi móc domknąć przeterminowane, gdy pracownik zapomni kliknąć.

### Administracja
- FR-006: Administrator can dodawać sprzęt. Priority: must-have
  > Socrates: Kontrargument rozważony: „przy ~200 egzemplarzach wystarczy jednorazowy import z Excela zamiast formularza”. Rozstrzygnięcie: zostaje. Product owner: dodawanie sprzętu przez admina jest w MVP; import nie jest wymagany.
- FR-007: Administrator can zobaczyć listę przeterminowanych wypożyczeń. Priority: must-have
  > Socrates: Kontrargument rozważony: „bez powiadomień e‑mail lista przeterminowanych jest pasywna — admin musi pamiętać, żeby ją otworzyć”. Rozstrzygnięcie: zostaje; powiadomienia świadomie poza MVP. Product owner: wystarczy, że admin w 10 sekund widzi listę.

### Tożsamość
- FR-008: Użytkownik can wybrać, kim jest, z prostej listy użytkowników. Priority: must-have
  > Socrates: Kontrargument rozważony: „bez autentykacji każdy może podszyć się pod admina i zwrócić cudzy sprzęt”. Rozstrzygnięcie: zostaje. Product owner: na MVP / pilota wystarcza wybór z listy; SSO później.

## Non-Functional Requirements

- Przy dwóch (lub więcej) równoczesnych próbach wypożyczenia tego samego egzemplarza na nakładające się terminy przyjęta zostaje co najwyżej jedna; pozostałe dostają odmowę z czytelnym komunikatem.
- Administrator widzi listę przeterminowanych w ≤ 10 sekund od otwarcia aplikacji.
- Produkt obsługuje ~150 użytkowników, ~200 egzemplarzy sprzętu i kilkadziesiąt wypożyczeń dziennie.
- Brak wymagań wysokiej dostępności (HA) w MVP.

## Business Logic

Ten sam egzemplarz sprzętu nie może mieć dwóch aktywnych wypożyczeń o nakładających się terminach, gdzie terminy są zakresami półotwartymi [od, do).

Wejściem reguły jest egzemplarz sprzętu i zakres dat od–do wybrany przez pracownika. Wypożyczenie kończące się 10.12 i wypożyczenie zaczynające się 10.12 nie kolidują. Konflikt kończy się odmową z czytelnym komunikatem (HTTP 409 Conflict); reguła musi trzymać także wtedy, gdy dwa żądania przychodzą równocześnie. Wypożyczenie zwrócone przestaje być aktywne i nie blokuje terminu. Dodatkowe walidacje: data od >= dziś (brak wypożyczeń w przeszłości), maksymalna długość wypożyczenia 14 dni.

Reguła #2: wypożyczenie jest „przeterminowane”, gdy data do minęła, a sprzętu nie zwrócono. Status jest liczony z dat i faktu zwrotu, nie przechowywany ani ustawiany ręcznie. Administrator spotyka go w widoku przeterminowanych.

Zwrotu może dokonać pracownik, który wypożyczył, albo administrator.

## Access Control

- Brak prawdziwej autentykacji w MVP. Użytkownik wybiera, kim jest, z prostej listy użytkowników. Wystarcza na pilota; SSO później.
- Role: **Pracownik** (przegląda sprzęt, wypożycza, zwraca własne wypożyczenia) i **Administrator** (dodaje sprzęt, widzi przeterminowane, oznacza zwrot dowolnego wypożyczenia).
- Zwrotu może dokonać pracownik, który wypożyczył, albo administrator. Inny pracownik nie może zwrócić cudzego wypożyczenia.

## Non-Goals

- Powiadomienia e‑mail — świadomie parkowane; admin sam sprawdza listę przeterminowanych.
- Integracja z AD/SSO — w MVP wybór użytkownika z listy; SSO później.
- Zdjęcia sprzętu — nie wpływają na problem podwójnych wypożyczeń.
- Kary za przeterminowanie — poza MVP; MVP tylko pokazuje przeterminowane.
- Rezerwacje cykliczne — poza MVP; każde wypożyczenie to jeden zakres dat.
- Aplikacja mobilna — poza MVP.
- Wysoka dostępność (HA) — brak wymagań HA (non-goal niefunkcjonalny).
- Dokładność godzinowa terminów — MVP liczy z dokładnością do dnia.

## Open Questions

1. **Brak otwartych pytań blokujących.** — Kontrola jakości shape-notes: `accepted`, wszystkie gray areas rozstrzygnięte przez product ownera. Block: no.
