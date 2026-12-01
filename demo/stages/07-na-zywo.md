# Etap 07: Skrypty pokazu na żywo (jedna komenda, jeden port)

Repo: `C:\Claude\demo-wypozyczalnia` · baza: tag `06-tests` · data: 2026-12-01 · change_id: `wypozyczenie-z-odmowa-konfliktu` (S-01)

Cel: prezenter uruchamia działającą aplikację jedną komendą na Windows i pokazuje konflikt terminów od zera.
Etap nie uruchamia skilla PMC: to praca narzędziowa (skrypty PowerShell, README), bez zmian w kodzie aplikacji.

Commit etapu: `07: skrypty pokazu na żywo`.

## Komendy

Co prezenter wpisuje w terminalu (w `C:\Claude\demo-wypozyczalnia`, Docker Desktop włączony):

```powershell
powershell -ExecutionPolicy Bypass -File .\start-demo.ps1   # Docker, Java 21, Node, port 8080 → compose up --wait → build jeśli trzeba → backend w tle → /actuator/health = UP → przeglądarka
powershell -ExecutionPolicy Bypass -File .\reset-demo.ps1   # TRUNCATE loan RESTART IDENTITY, bez restartu backendu (-Full: down -v i start od nowa)
powershell -ExecutionPolicy Bypass -File .\stop-demo.ps1    # backend po PID z .demo\backend.pid (tylko proces java) + docker compose down
```

Jak działa jeden port: `start-demo.ps1` uruchamia istniejący jar z argumentem
`--spring.web.resources.static-locations=file:<repo>/frontend/dist/frontend/browser/`. Spring Boot serwuje
`index.html` pod `/` (welcome page), zasoby Angulara obok, API pod `/api`. Nic nie jest kopiowane do
`target/classes/static`, nie zmieniono `pom.xml`, `angular.json` ani konfiguracji e2e, więc `./mvnw verify`
i Playwright działają jak w etapie 06.

Pytania, które agent sobie zadał, i odpowiedzi (z polecenia etapu i `demo/demo-seed.md`, zatwierdzenia = TAK):

- **P:** Kopiować build Angulara do `backend/target/classes/static` czy zmienić `outputPath`/Maven?
  **O:** Żadne z nich. Zewnętrzna lokalizacja zasobów w argumencie startowym jest najprostsza i nie dotyka buildu; `clean` nie skasuje frontendu, a jar dla e2e zostaje ten sam.
- **P:** Czy potrzebny jest kontroler przekierowujący głębokie linki SPA na `index.html`?
  **O:** Nie w S-01: `app.routes.ts` jest pusty, cała aplikacja to `/`. Dodamy fallback, gdy pojawią się trasy.
- **P:** Reset przez `down -v` czy przez usunięcie wypożyczeń?
  **O:** Domyślnie `TRUNCATE loan RESTART IDENTITY` (ok. 1 s, bez restartu backendu; użytkownicy i sprzęt pochodzą z migracji V2). Pełny reset jako `-Full`.
- **P:** Kiedy budować?
  **O:** Frontend, gdy brak `index.html` albo źródła są nowsze. Backend, gdy brak jara albo `src/main`/`pom.xml` są nowsze od znacznika `.demo\backend-build.stamp`. `-Rebuild` wymusza oba.
- **P:** Zatwierdzić commit etapu? **O:** TAK, `07: skrypty pokazu na żywo`.

Pliki: `start-demo.ps1`, `reset-demo.ps1`, `stop-demo.ps1` (UTF-8 z BOM, CRLF), `README.md` (sekcja „Jak pokazać na żywo”), `.gitignore` (`.demo/`).

## Scenariusz klikania

Ok. 2 minut, J = jutro (pełna wersja w `README.md`):

1. `.\reset-demo.ps1`, odśwież http://localhost:8080.
2. **Anna Kowalska**, Od J, Do J+3, **Laptop Dell #1** „Dostępny” → **Wypożycz** → zielone „Wypożyczono: Laptop Dell #1”.
3. F5 (lub drugie okno), **Jan Nowak**, Od J+1, Do J+4 → laptop „Zajęty w tym terminie” → **Wypożycz** mimo to → **409**, czerwony komunikat „Ten sprzęt jest już wypożyczony w wybranym terminie. Wybierz inny termin lub inny egzemplarz.”
4. Jan, Od J+3 (dzień zwrotu Anny), Do J+5 → „Dostępny” → **Wypożycz** → zielony komunikat. Granica `[od, do)`.
5. `.\reset-demo.ps1` po pokazie.

Weryfikacja scenariusza (kanał niezależny od skryptów: przeglądarka sterowana przez Playwright MCP na http://localhost:8080, uruchomionym przez `start-demo.ps1`):

| Krok | Wynik |
|---|---|
| Anna, J..J+3, Laptop Dell #1 | „Dostępny” → „Wypożyczono: Laptop Dell #1” |
| Jan, J+1..J+4 | „Zajęty w tym terminie” → alert z tekstem konfliktu, kolor `rgb(161, 42, 31)` (czerwony) |
| Jan, J+3..J+5 | „Dostępny” → „Wypożyczono: Laptop Dell #1” |

Pełny cykl skryptów (wykonany przez agenta):

| Krok | Powłoka | Wynik |
|---|---|---|
| stop (stan czysty) | `powershell -File` (5.1) | kod 0 |
| start `-NoBrowser` | 5.1 | kod 0; compose healthy, build backendu, PID w `.demo\backend.pid`, health UP |
| `GET /` | curl | 200 `text/html`, `<app-root>`; `main-*.js` 200; `GET /api/users` 200 |
| POST Anna (laptop, +7..+10) | curl | **201** |
| POST Jan (+8..+12, nakłada się) | curl | **409** z polskim `detail` |
| POST Jan (+10..+12, styka się) | curl | **201** |
| reset | 5.1 | kod 0, `TRUNCATE TABLE`; ponowny POST Anny → 201 z `id: 1` |
| start przy działającym demo | `pwsh -File` (7) | kod 0, „Demo już działa (backend PID …)” |
| stop → start → reset `-Full` | pwsh | kod 0; wolumen usunięty i odtworzony, POST → 201 `id: 1` |
| start przy zajętym 8080 (PID-plik odsunięty) | 5.1 | kod **1**, „BŁĄD: Port 8080 jest zajęty…” |
| stop → start (bez zmian w kodzie) | 5.1 | „Frontend aktualny”, „Backend aktualny (pomijam build)” |
| reset → stop | 5.1 | kod 0 |
| start z wyjściem w potoku (`… \| Select-String`) i `JAVA_HOME=C:\Windows` (po poprawce) | 5.1 | wraca, kod 0; ostrzeżenie „JAVA_HOME … nie wskazuje JDK 21”, wybrany Temurin 21 |
| przykład CLI z README (`Wypozycz 1 1 4`, `2 2 5`, `2 4 6`) | 5.1 i pwsh | 201, 409, 201 |
| start z narzędzia Bash (wyjście przechwytywane) → health → reset → stop | pwsh | wraca, `{"status":"UP"}`, kod 0 |

Bramki po etapie:

- `cd backend && ./mvnw verify` → **23 testy, 0 błędów, BUILD SUCCESS**.
- `docker compose up -d --wait` + `cd e2e && npx playwright test` → **3 passed**; potem `TRUNCATE loan` i `docker compose down`.
- Stan końcowy: żaden proces uruchomiony przez agenta nie działa, kontener `wypozyczalnia-db` zatrzymany, porty 8080 i 4200 wolne. Port 5432 pokazuje `wslrelay` (PID uruchomiony o 10:26, przed etapem; to przekaźnik Docker/WSL, nie proces agenta, nie ruszany).

## Problemy i obejścia

- **Polskie znaki w Windows PowerShell 5.1.** Plik `.ps1` bez BOM 5.1 czyta jako ANSI i komunikaty wychodzą zniekształcone. Obejście: skrypty zapisane jako UTF-8 z BOM (pierwsze bajty `EF BB BF`), końce linii CRLF.
- **Stderr programów natywnych w 5.1.** `docker compose` pisze postęp na stderr; przy `ErrorActionPreference = 'Stop'` i przekierowaniu 5.1 zamienia to w wyjątek. Obejście: funkcja `Invoke-Native` lokalnie przełącza na `Continue`, nie przekierowuje stderr i sprawdza `$LASTEXITCODE`.
- **`npm` i `mvnw` z PowerShella.** `npm.ps1` może blokować polityka wykonywania, a `mvnw` to skrypt bash z LF. Skrypty wołają jawnie `npm.cmd` i `backend\mvnw.cmd`, z ustawionym `JAVA_HOME`.
- **Backend budował się przy każdym starcie.** Plik jara ma datę modyfikacji 1.02.1980 (stały znacznik czasu buildu odtwarzalnego), więc porównanie dat ze źródłami zawsze wypadało „nieaktualny”. Obejście: znacznik `.demo\backend-build.stamp` zapisywany po udanym buildzie i porównywany ze źródłami.
- **PID Javy.** `Start-Process` z pełną ścieżką `%JAVA_HOME%\bin\java.exe` (shim `javapath` dałby PID pośrednika). Logi zapisuje sam Spring Boot (`--logging.file.name=.demo/backend.log`), bez przekierowań `Start-Process` (zob. niżej). `stop-demo.ps1` zatrzymuje PID tylko wtedy, gdy to proces `java` (ochrona przed ponownie użytym PID).
- **Zawieszenie przy potokowaniu wyjścia skryptu.** `powershell -File .\start-demo.ps1 | Select-String …` nie wracał. Przyczyna: `Start-Process` z `-RedirectStandardOutput/-Error` tworzy proces z dziedziczeniem uchwytów, więc Java trzymała otwarty potok wywołującego (to samo spotkałoby CI albo agenta uruchamiającego skrypt). Poprawka: bez `-Redirect*`, logi przez `--logging.file.name`; ponowny test z potokiem i z narzędzia Bash wraca. Zawieszone polecenie testowe agent zatrzymał, a backend z tego przebiegu (własny PID 79484) zatrzymał `stop-demo.ps1`.
- **Wersja Javy.** `JAVA_HOME` wskazujący np. JDK 17 przeszedłby samo sprawdzenie `java.exe`, a build wywróciłby się niejasnym błędem. Skrypt czyta `JAVA_VERSION="21` z pliku `release` JDK (bez `java -version`, które pisze na stderr), a gdy `JAVA_HOME` nie jest 21, szuka Temurin 21 i kończy się kodem 1, jeśli go nie ma.
- **Przykład CLI w README** używa dat względnych (`Get-Date`), żeby nie zestarzał się przed prezentacją.
- **Polityka wykonywania na komputerze firmowym.** README podaje `powershell -ExecutionPolicy Bypass -File …`.
- **Dane po e2e.** Testy e2e sprzątają tylko swoje egzemplarze, a ręczne próby zostawiały wypożyczenia (pierwszy POST dostał `id: 21`). Przed pokazem zawsze `.\reset-demo.ps1`; agent zakończył etap pustą tabelą `loan`.
