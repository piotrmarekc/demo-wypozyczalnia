# Etap 01: PRD (DEMO 1 — „Od pomysłu do PRD — metoda sokratejska”)

Repo: `C:\Claude\demo-wypozyczalnia` · tag: `01-prd` · data: 2026-12-01

Metoda uruchomienia skilli: **narzędzie Skill** (`pmc-init`, `pmc-shape`, `pmc-prd`) zadziałało za każdym razem; ręczne czytanie SKILL.md nie było potrzebne. Pytania, które skille kierują do użytkownika (AskUserQuestion), agent zadał sam sobie i odpowiedział jako product owner na podstawie `demo/demo-seed.md`.

## Komendy

Dokładnie to, co prezenter wpisuje w Claude Code, w tej kolejności (w katalogu `C:\Claude\demo-wypozyczalnia`):

1. `/pmc-init`
2. `/pmc-shape Chcę prostą aplikację do wypożyczania sprzętu firmowego (laptopy, projektory, kamery). Pracownik widzi listę sprzętu, rezerwuje go na konkretny termin i oddaje. Administrator dodaje sprzęt i widzi, co jest przeterminowane. Dziś robimy to w Excelu i regularnie dwie osoby dostają ten sam projektor na to samo spotkanie.`
3. (odpowiadanie na pytania skilla, patrz niżej)
4. `/pmc-prd`

## Pytania skilla i odpowiedzi

Oznaczenie „(inferencja: seed milczy)” = seed nie zawiera odpowiedzi wprost, agent przyjął wartość zgodną z duchem seeda.

### /pmc-init
Brak pytań. Wynik: 6 × `created` (3 katalogi + 3 README).

### /pmc-shape — Krok 0 / 0.5 / 0.7
- **P:** (Krok 0) „Czy istnieje context/foundation?” → istnieje po `/pmc-init`, pytanie o init pominięte.
- **P:** (Krok 0.5) Wznowienie? → brak `shape-notes.md`, nowa sesja.
- **P:** „Wykryty kontekst: greenfield. Czy to poprawne?” (sygnały: brak historii git — repo bez commitów, brak lockfile, brak manifestów)
  **O (PO):** „Greenfield — poprawnie.”

### /pmc-shape — Faza 1: Wizja i problem
- **P:** „Zacznijmy od bólu. W jednym lub dwóch zdaniach — kto go odczuwa, w jakim momencie go odczuwa i ile go to dziś kosztuje?”
  **O (PO):** „Podwójne wypożyczenia tego samego sprzętu i brak wiedzy, kto ma sprzęt po terminie. Excel nie blokuje konfliktów — regularnie dwie osoby dostają ten sam projektor na to samo spotkanie. Odczuwa to pracownik biura ~150 osób przy rezerwacji i administrator IT przy pilnowaniu zwrotów.”
- **P (gray area):** „Kategoria bólu? [tarcie w workflow / brakująca funkcja / dane uwięzione gdzieś / paraliż decyzyjny / narzut koordynacyjny / inne]”
  **O (PO):** „Narzut koordynacyjny + dane uwięzione w Excelu.”
- **P (Sokrates):** „Jeśli twój pomysł jest oczywisty, dlaczego nikt jeszcze tego nie zbudował / dlaczego Excel nie wystarcza?”
  **O (PO):** „Bo Excel nie blokuje konfliktów. Potrzebujemy reguły, która odmawia nakładającego się wypożyczenia, także przy dwóch równoczesnych żądaniach.”
- **P (gray area):** „Zakres głównej persony? [konkretna rola w organizacji / osoby w wielu organizacjach / jeden nazwany użytkownik / nisza hobbystyczna / nie wiem]”
  **O (PO):** „Konkretna rola w jednej organizacji: Pracownik (rezerwuje, oddaje). Druga persona: Administrator IT (dodaje sprzęt, widzi przeterminowane, oznacza zwrot).”

### /pmc-shape — Faza 2: Persona i kontrola dostępu
- **P:** „Jak ta osoba dostaje się do aplikacji? [Login / Local profile / Access key / N/A]”
  **O (PO):** „Brak prawdziwej autentykacji w MVP; wybór użytkownika z prostej listy wystarczy. SSO później.” (najbliżej: Access key / brak kont)
- **P:** „Czy jest to płaski model użytkowników, czy istnieją role?”
  **O (PO):** „Dwie role: Pracownik i Administrator.”
- **P (Sokrates):** „Jaki jest najmniejszy model dostępu, który nadal uczyniłby MVP użytecznym?”
  **O (PO):** „Wybór z listy + rola. Zwrócić może pracownik, który wypożyczył, albo admin.”

### /pmc-shape — Faza 3: Dyscyplina MVP
- **P:** „Naszkicuj najmniejszy kompletny przepływ użytkownika, który udowodni, że ten produkt działa. Klik po kliku.”
  **O (PO):** „1. Wybieram siebie z listy. 2. Widzę listę sprzętu z dostępnością. 3. Wybieram egzemplarz i zakres od–do (z dokładnością do dnia), wypożyczam albo dostaję czytelną odmowę. 4. Oddaję. 5. Admin dodaje sprzęt i widzi przeterminowane, może oznaczyć zwrot.”
- **P:** „Czy przy trzech tygodniach pracy po godzinach możesz dostarczyć ten przepływ?”
  **O (PO):** „Tak, 3 tygodnie.” (inferencja: seed milczy o czasie; przepływ ma 5 kroków, bez integracji, więc ujawnienie kosztu zakresu nie zadziałało)
- **P:** „Co jest Primary success?”
  **O (PO):** „Zero podwójnych wypożyczeń w miesiącu pilota; admin w 10 sekund widzi listę przeterminowanych.”
- **P:** „Secondary (1 element mile widziany)?”
  **O (PO):** „Pracownik sam sprawdza dostępność bez pytania admina.” (inferencja z MVP: „lista sprzętu z dostępnością”)
- **P:** „Guardrails (1–2 rzeczy, które nie mogą się zepsuć)?”
  **O (PO):** „Czytelny komunikat przy odmowie; reguła trzyma także przy dwóch równoczesnych żądaniach.”

### /pmc-shape — Faza 4: FR i user stories
- **P:** „Co aktor musi *móc* zrobić? Wymień możliwości — sformatuję je jako FR.”
  **O (PO):** „Lista sprzętu z dostępnością; wypożyczenie na zakres dat; czytelna odmowa przy konflikcie; zwrot; zwrot przez admina; dodawanie sprzętu; widok przeterminowanych; wybór użytkownika z listy. Wszystko must-have.” → FR-001..FR-008
- **P:** „Przekształć główną ścieżkę MVP w US-01 Given/When/Then.”
  **O (PO):** US-01 (wypożyczenie, w tym [od, do), 409, współbieżność, 14 dni, od >= dziś), dodatkowo US-02 (przeterminowane) i US-03 (zwrot).

### /pmc-shape — Faza 4.5: Runda Sokratesa (dokładnie jedno wyzwanie na FR)
Pytanie dla każdego FR: „Co musiałoby być prawdą, aby ten FR był błędny? Jaki jest najmocniejszy kontrargument przeciw włączeniu go do MVP?” Ostatnia opcja zawsze: „No counter-argument; it stands as written”.

| FR | Opcje kontrargumentów pokazane PO | Wybrane | Rozstrzygnięcie PO |
|---|---|---|---|
| FR-001 lista z dostępnością | (a) najdroższy ekran, wystarczy odmowa przy konflikcie; (b) ~200 egzemplarzy to za długa lista bez filtrów; (c) no counter-argument | (a) | Zostaje: dostępność to sedno MVP, bez niej pracownik zgaduje jak w Excelu |
| FR-002 wypożyczenie od–do, dzień | (a) dokładność do dnia blokuje projektor na cały dzień dla 2-h spotkania; (b) brak limitu długości pozwoli „zachomikować” sprzęt; (c) no counter-argument | (a) | Zostaje: dzień wystarcza; [od, do) pozwala oddać i wydać tego samego dnia (limit 14 dni już jest w seedzie) |
| FR-003 odmowa przy konflikcie | (a) równoczesne kliknięcia są rzadkie, współbieżność to przerost; (b) zamiast odmowy kolejka oczekujących; (c) no counter-argument | (a) | Zostaje łącznie ze współbieżnością: to dokładnie ten błąd, który dziś robi Excel |
| FR-004 zwrot przez pracownika | (a) pracownik kliknie „oddane” bez oddania, tylko admin powinien potwierdzać; (b) no counter-argument | (a) | Zostaje: zwraca wypożyczający albo admin |
| FR-005 zwrot przez admina | (a) dwie ścieżki zwrotu to podwójny kod; (b) no counter-argument | (a) | Zostaje: admin domyka przeterminowane, gdy pracownik zapomni |
| FR-006 dodawanie sprzętu | (a) przy ~200 egzemplarzach wystarczy jednorazowy import z Excela; (b) brak edycji/usuwania sprzętu; (c) no counter-argument | (a) | Zostaje: dodawanie przez admina jest w MVP, import niewymagany |
| FR-007 widok przeterminowanych | (a) bez e‑maili lista jest pasywna; (b) no counter-argument | (a) | Zostaje; powiadomienia świadomie poza MVP |
| FR-008 wybór użytkownika z listy | (a) każdy może podszyć się pod admina; (b) no counter-argument | (a) | Zostaje: na pilota wystarcza, SSO później |

### /pmc-shape — Faza 5: Logika biznesowa i NFR
- **P:** „Opisz regułę działania w JEDNYM zdaniu — decyzję domenową, którą podejmuje twoja aplikacja i która odróżnia ją od ogólnej listy CRUD.”
  **O (PO):** „Ten sam egzemplarz sprzętu nie może mieć dwóch aktywnych wypożyczeń o nakładających się terminach; zakresy są półotwarte [od, do).” (forma: Validation; antywzorzec pustego CRUD nie wystąpił)
- **P:** „Jakie dane wejściowe, jaki wynik, jak użytkownik spotyka regułę?”
  **O (PO):** „Egzemplarz + zakres od–do. Konflikt → odmowa z czytelnym komunikatem (HTTP 409), także przy dwóch równoczesnych żądaniach. Od >= dziś, maks. 14 dni. Reguła #2: przeterminowane = data do minęła i brak zwrotu; status liczony, nie przechowywany ręcznie.”
- **P:** „Czy aplikacja musi zachowywać określone właściwości na zewnętrznej granicy (czas odpowiedzi, prywatność, dostępność, przeglądarki, retencja)?”
  **O (PO):** „Co najwyżej jedno z równoczesnych żądań wygrywa; admin w 10 s widzi przeterminowane; ~150 użytkowników, ~200 egzemplarzy, kilkadziesiąt wypożyczeń dziennie; brak wymagań HA.”

### /pmc-shape — Faza 6: Ramowanie produktu
- **P:** „Jaki rodzaj rzeczy budujesz?”
  **O (PO):** „Strona internetowa lub aplikacja webowa.” → `product_type: web-app`
- **P:** „Mniej więcej ile osób będzie z tego korzystać po uruchomieniu?”
  **O (PO):** „Do dziesięciu tysięcy” (realnie ~150; schemat: medium ≤ 100, więc 150 → `large`)
- **P (Sokrates):** „Jak zmieniłaby się twoja reguła domenowa przy 100x tej skali?”
  **O (PO):** „Reguła się nie zmienia; rośnie liczba równoczesnych prób, dlatego odporność na współbieżność jest wymagana już w MVP.”
- **P:** „Czy masz twardy termin?”
  **O (PO):** „No deadline.” (inferencja: seed milczy) → `hard_deadline: null`
- **P:** „Praca po godzinach czy część pracy etatowej?”
  **O (PO):** „Część pracy etatowej zespołu.” (inferencja: seed mówi o „twardym ograniczeniu zespołu”) → `after_hours_only: false`
- **P (Non-Goals, multiSelect):** „Czego to MVP wyraźnie NIE robi? [Avoid: powiadomienia e‑mail / Avoid: integracja AD/SSO / Avoid: zdjęcia, kary, rezerwacje cykliczne / Avoid: aplikacja mobilna / Avoid: HA / Other]”
  **O (PO):** „Wszystkie: e‑mail, AD/SSO, zdjęcia, kary, rezerwacje cykliczne, aplikacja mobilna, HA. Plus dokładność godzinowa.”
- Stack podany dobrowolnie przez PO (Java 21 + Spring Boot, PostgreSQL 16, Angular, Flyway, Testcontainers, Playwright, docker compose) → zapisany w `## Forward: tech-stack`, NIE w PRD. Wskazówka EXCLUDE/btree_gist → `## Forward: technical-roadmap`.

### /pmc-shape — Faza 7: Kontrola krzyżowa
- Wynik: Access Control present, Business Logic present, Project artifacts present, Timeline-cost ack present (3 ≤ 3), Non-Goals present, Preserved behavior n/a.
- **P:** „Jak chcesz kontynuować? [Uzupełnij braki teraz / Zaakceptuj i zakończ / Uruchom ponownie fazę N]”
  **O (PO):** „Zaakceptuj i zakończ.” → `quality_check_status: accepted`

### /pmc-prd
- Krok 1.5: `context_type: greenfield` z frontmatter, bez pytania.
- Krok 2 (heurystyka): checkpoint ✓, FR-NNN ✓ (8), Given/When/Then ✓, jednozdaniowa reguła ✓ → **4/4**, bez ostrzeżenia thin-input.
- Krok 3c: 10/10 sekcji w kolejności, 8/8 kluczy frontmatter, lint przecieku technicznego czysty.
- Krok 4: kolizja nie wystąpiła (`prd.md` nie istniał) → pytanie nie padło.

## Artefakty

- `context/changes/README.md`, `context/archive/README.md`, `context/foundation/README.md` (z `/pmc-init`)
- `context/foundation/shape-notes.md` (z `/pmc-shape`; 8 FR, 3 US, bloki Forward)
- `context/foundation/prd.md` (z `/pmc-prd`; greenfield, 10 sekcji)

Kluczowe fragmenty `prd.md`:

```markdown
## Business Logic

Ten sam egzemplarz sprzętu nie może mieć dwóch aktywnych wypożyczeń o nakładających
się terminach, gdzie terminy są zakresami półotwartymi [od, do).

... Konflikt kończy się odmową z czytelnym komunikatem (HTTP 409 Conflict); reguła musi
trzymać także wtedy, gdy dwa żądania przychodzą równocześnie. ...

Reguła #2: wypożyczenie jest „przeterminowane”, gdy data do minęła, a sprzętu nie
zwrócono. Status jest liczony z dat i faktu zwrotu, nie przechowywany ani ustawiany ręcznie.

- FR-003: Pracownik can otrzymać odmowę z czytelnym komunikatem, gdy wybrany termin
  nakłada się na aktywne wypożyczenie tego samego egzemplarza. Priority: must-have
  > Socrates: Kontrargument rozważony: „przy kilkudziesięciu wypożyczeniach dziennie
  > równoczesne kliknięcia są rzadkie, obsługa współbieżności to przerost”. ...
```

## Omówienie dla prezentera

1. **Skill zadaje pytania, nie pisze odpowiedzi.** `/pmc-shape` jest facylitatorem: każda treść w `shape-notes.md` pochodzi od product ownera. Pokaż tabelę rundy Sokratesa. Każdy FR musiał przetrwać jeden konkretny kontrargument, a „no counter-argument” jest zawsze ostatnią opcją.
2. **Najmocniejszy moment demo: FR-003.** Kontrargument „współbieżność to przerost” zostaje odrzucony, bo to dokładnie błąd Excela. Ta decyzja z rozmowy trafia jako twarde kryterium akceptacji do US-01 (409 przy dwóch równoczesnych żądaniach) i przejdzie potem do testów.
3. **Reguła biznesowa w jednym zdaniu.** Skill wykrywa antywzorzec „pusty CRUD”; tu go nie ma, bo półotwarte [od, do) to prawdziwa decyzja domenowa. Pokaż przykład 10.12/10.12.
4. **Stack poza PRD.** PO podał Javę, Postgresa i Angulara, a skill odłożył to do `## Forward: tech-stack`. Lint `/pmc-prd` pilnuje, żeby PRD opisywał produkt, a nie implementację (grep po nazwach technologii w PRD jest pusty).
5. **Kontrakt między skillami.** `shape-notes.md` ma frontmatter `checkpoint:` (sesję można wznowić), a `/pmc-prd` ocenia wejście heurystyką 4/4 i waliduje 10 sekcji schematu przed zapisem. To jest idea /PMC: artefakt na dysku jest interfejsem między krokami.

## Problemy i obejścia

- **Brak człowieka:** wszystkie pytania AskUserQuestion agent zadał sobie i odpowiedział z seeda. Na żywo prezenter klika odpowiedzi; treść odpowiedzi powinna być ta sama.
- **Luki w seedzie:** `mvp_weeks` (3), `hard_deadline` (null), `after_hours_only` (false), Secondary success i nazwa projektu nie występują w seedzie wprost. Przyjęto je jako inferencje (oznaczone wyżej). Warto dopisać je do seeda przed prezentacją.
- **Skala 150 osób:** schemat ma progi medium ≤ 100 / large ≤ 10k, więc 150 osób to `large`, co brzmi przesadnie. To mapowanie zgodne ze schematem, nie błąd.
- **Checkpointy:** skill zakłada zapis `shape-notes.md` po każdej fazie. W trybie autonomicznym plik zapisano jednym ruchem po przejściu wszystkich faz, z końcowym checkpointem (`current_phase: 8`, `phases_completed: [1..7]`). Na żywo skill zapisze go przyrostowo.
- **„HTTP 409” w PRD:** lint `/pmc-prd` zabrania transportu/protokołu (`REST endpoint`, `WebSocket`…). Kod 409 nie jest na liście i jest dosłownym wymaganiem PO, więc został w Business Logic i w kryteriach US-01. Purysta mógłby go przenieść do Forward.
- **Pozostałe pominięte kroki:** kopiowanie następnej komendy do schowka (`Set-Clipboard`) pominięte jako nieistotne w trybie autonomicznym. Oba skille mówią „ZATRZYMAJ SIĘ, nie łącz automatycznie”. Zadanie workflow wymagało przejścia od shape do prd w jednym przebiegu, więc na żywo `/pmc-prd` jest osobną komendą prezentera.
- **Ręczne czytanie SKILL.md:** nie było potrzebne. Treść `pmc-prd` była obcięta w podglądzie, więc doczytano ją z dysku tylko informacyjnie przed wywołaniem przez Skill.

### Niezależna weryfikacja (do wykonania przez Piotra)
Wynik sprawdził tylko agent, który go napisał. Sprawdź sam, w katalogu repo:
1. `grep '^## ' context/foundation/prd.md` → 10 nagłówków w kolejności: Vision & Problem Statement … Open Questions.
2. `grep -c '409' context/foundation/prd.md` ≥ 1 oraz `grep -n 'od, do)' context/foundation/prd.md` → reguła #1 z półotwartym zakresem.
3. `grep -n 'równoczesn' context/foundation/prd.md` → współbieżność w US-01/NFR; `grep -n 'liczony' context/foundation/prd.md` → reguła #2.
4. `grep -niE 'java|spring|postgres|angular' context/foundation/prd.md` → pusty wynik (stack nie wyciekł do PRD).

## Czas

- `/pmc-init`: ~1 min
- `/pmc-shape` z odpowiadaniem na pytania (7 faz + 8 wyzwań Sokratesa): ~15–20 min na żywo; skrócona wersja z gotowymi odpowiedziami ~10 min
- `/pmc-prd`: ~2–3 min
- **Razem: ~15–25 min**
