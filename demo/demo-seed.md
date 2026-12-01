# Seed demo: Wypożyczalnia sprzętu firmowego

Ten plik to "głos klienta" dla agentów budujących demo. Gdy skill zadaje pytanie (np. /pmc-shape, /pmc-prd, /pmc-plan-review), agent odpowiada na podstawie tego pliku, NIE pyta użytkownika, i zapisuje parę pytanie → odpowiedź w logu etapu.

## Pomysł (wklejany do /pmc-shape)

> Chcę prostą aplikację do wypożyczania sprzętu firmowego (laptopy, projektory, kamery). Pracownik widzi listę sprzętu, rezerwuje go na konkretny termin i oddaje. Administrator dodaje sprzęt i widzi, co jest przeterminowane. Dziś robimy to w Excelu i regularnie dwie osoby dostają ten sam projektor na to samo spotkanie.

## Odpowiedzi persony (product owner, biuro ~150 osób)

- **Problem:** podwójne wypożyczenia tego samego sprzętu i brak wiedzy, kto ma sprzęt po terminie. Excel nie blokuje konfliktów.
- **Persony:** Pracownik (rezerwuje, oddaje), Administrator IT (dodaje sprzęt, widzi przeterminowane, oznacza zwrot).
- **MVP:** lista sprzętu z dostępnością; wypożyczenie na zakres dat (od–do, z dokładnością do dnia); zwrot; widok przeterminowanych dla admina; dodawanie sprzętu przez admina.
- **Poza MVP (świadomie parkujemy):** powiadomienia e‑mail, integracja z AD/SSO, zdjęcia sprzętu, kary, rezerwacje cykliczne, aplikacja mobilna.
- **Logowanie w MVP:** brak prawdziwej autentykacji; wybór użytkownika z prostej listy (nagłówek/selector) wystarczy na demo. SSO później.
- **Reguła #1 (niezmiennik):** ten sam egzemplarz sprzętu NIE może mieć dwóch aktywnych wypożyczeń o nakładających się terminach. Zakresy są półotwarte [od, do) — wypożyczenie kończące się 10.12 i zaczynające się 10.12 NIE kolidują. Konflikt → odmowa z czytelnym komunikatem (HTTP 409). Reguła musi trzymać także przy dwóch równoczesnych żądaniach.
- **Reguła #2:** wypożyczenie jest "przeterminowane", gdy data `do` minęła, a sprzętu nie zwrócono. Status liczony, nie przechowywany ręcznie.
- **Kto może zwrócić:** pracownik, który wypożyczył, albo admin.
- **Maksymalna długość wypożyczenia:** 14 dni.
- **Wypożyczenie w przeszłości:** niedozwolone (data `od` >= dziś).
- **Skala:** ~150 użytkowników, ~200 egzemplarzy, kilkadziesiąt wypożyczeń dziennie. Brak wymagań HA.
- **Sukces MVP:** zero podwójnych wypożyczeń w miesiącu pilota; admin w 10 sekund widzi listę przeterminowanych.
- **Stack (twarde ograniczenie zespołu):** Java 21 + Spring Boot (Maven, mvnw), PostgreSQL 16, frontend Angular. Migracje Flyway. Testy integracyjne na Testcontainers. E2E Playwright.
- **Wdrożenie:** lokalnie / docker compose na potrzeby demo; infrastruktura produkcyjna poza zakresem tego demo.
- **Uzupełnienia (luki wykryte w przebiegu 1):** nazwa projektu `wypozyczalnia`; MVP w 3 tygodnie; brak twardego deadline'u; zespół mały (2–3 dev); CI: GitHub Actions; scalanie: ręczne; brak listy technologii do unikania; sukces drugorzędny: admin nie prowadzi już Excela.
- **Pierwszy slice (North Star):** pracownik widzi listę sprzętu i wypożycza egzemplarz na termin; konflikt terminów kończy się odmową 409 widoczną w UI. Zwrot, widok przeterminowanych i dodawanie sprzętu przez admina to kolejne slice'y.
- **Soft-gate / potwierdzenia:** jeśli skill pyta "czy kontynuować / zatwierdzasz?" → TAK. Kolizja pliku → nadpisz (repo demo jest świeże).

## Wskazówki techniczne (do etapu architektury i planu)

- Niezmiennik egzekwowany w bazie: `CREATE EXTENSION btree_gist;` + `EXCLUDE USING gist (equipment_id WITH =, daterange(start_date, end_date, '[)') WITH &&) WHERE (returned_at IS NULL)` — ostatnia linia obrony przy współbieżności. Serwis tłumaczy naruszenie na 409 z komunikatem.
- Status przeterminowania liczony w zapytaniu (`end_date < current_date AND returned_at IS NULL`).
- Frontend minimalny: lista sprzętu, formularz wypożyczenia (`<input type="date">`), komunikat konfliktu, widok admina "Przeterminowane".
