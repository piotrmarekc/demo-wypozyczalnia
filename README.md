# Wypożyczalnia sprzętu firmowego

Aplikacja do wypożyczania sprzętu (projektory, laptopy, kamery) z odmową konfliktu terminów.
Spring Boot 4.2 + Java 21 w `backend/`, Angular 21 w `frontend/`, PostgreSQL 16 z `docker-compose.yml`.
Reguły dla agentów i polecenia deweloperskie: [AGENTS.md](AGENTS.md).

## Jak pokazać na żywo

Wszystko działa pod jednym adresem **http://localhost:8080**: Spring Boot serwuje zbudowany frontend
(`frontend/dist/frontend/browser`) i API pod `/api`.

### Wymagania

- Windows z PowerShell 7 (`pwsh`) albo Windows PowerShell 5.1 (`powershell`).
- Docker Desktop, uruchomiony.
- JDK 21: `JAVA_HOME` albo Temurin 21 w `C:\Program Files\Eclipse Adoptium\jdk-21*` (skrypt znajdzie go sam).
- Node.js 24 z npm (potrzebny tylko do buildu frontendu).
- Wolne porty 8080 i 5432.

### Trzy komendy

W katalogu repozytorium:

```powershell
powershell -ExecutionPolicy Bypass -File .\start-demo.ps1   # baza, build (jeśli trzeba), backend, przeglądarka
powershell -ExecutionPolicy Bypass -File .\reset-demo.ps1   # usuwa wszystkie wypożyczenia, demo od zera (bez restartu)
powershell -ExecutionPolicy Bypass -File .\stop-demo.ps1    # zatrzymuje backend i bazę
```

Zamiast `powershell` możesz użyć `pwsh -File`. `-ExecutionPolicy Bypass` omija politykę wykonywania
skryptów na firmowych komputerach.

Przydatne przełączniki:

- `start-demo.ps1 -Rebuild` wymusza ponowny build frontendu i backendu; `-NoBrowser` nie otwiera przeglądarki.
- `reset-demo.ps1 -Full` usuwa wolumen bazy i uruchamia demo od nowa (migracje odtworzą dane startowe).
- `stop-demo.ps1 -RemoveVolume` zatrzymuje demo i usuwa dane bazy.

Pierwszy start trwa ok. 1–2 minut (build), kolejne ok. 20 sekund. Logi backendu: `.demo\backend.log`.

### Scenariusz klikania (ok. 2 minut)

Przed pokazem: `.\reset-demo.ps1`. Daty wybieraj w przyszłości (dzisiejsza data jest dozwolona).
Przykład: J = jutro.

1. **Wypożyczenie.** Na http://localhost:8080 wybierz „Kim jesteś?” → **Anna Kowalska**.
   Ustaw „Od” = J, „Do” = J+3. Przy **Laptop Dell #1** jest „Dostępny”. Kliknij **Wypożycz**:
   pojawia się zielony komunikat „Wypożyczono: Laptop Dell #1”.
2. **Drugi użytkownik, nakładający się termin.** Odśwież stronę (F5) albo otwórz drugie okno
   (to „inny pracownik”). Wybierz **Jan Nowak**, „Od” = J+1, „Do” = J+4. Laptop Dell #1 ma teraz
   „Zajęty w tym terminie”. Kliknij mimo to **Wypożycz**: serwer odpowiada **409**, a na ekranie pojawia się
   czerwony komunikat „Ten sprzęt jest już wypożyczony w wybranym terminie. Wybierz inny termin lub inny
   egzemplarz.” Odmowę wymusza ograniczenie w bazie (`EXCLUDE USING gist`), nie tylko przycisk.
   Mocniejsza wersja: otwórz okno Jana z terminem J+1..J+4 **zanim** Anna kliknie Wypożycz; Jan widzi
   „Dostępny”, klika po Annie i i tak dostaje czerwoną odmowę.
3. **Termin stykający się przechodzi.** Jako Jan ustaw „Od” = J+3 (dzień zwrotu Anny), „Do” = J+5.
   Laptop jest „Dostępny”, **Wypożycz** daje zielony komunikat. Zakresy są półotwarte `[od, do)`:
   w dniu zwrotu sprzęt jest już wolny.
4. Po pokazie: `.\reset-demo.ps1`, żeby następne demo zaczęło się od zera.

To samo z linii poleceń (np. jako zapas, gdy przeglądarka zawiedzie):

```powershell
function Wypozycz($user, $od, $do) {
  $d = { param($n) (Get-Date).AddDays($n).ToString('yyyy-MM-dd') }
  $body = '{"equipmentId":3,"startDate":"' + (& $d $od) + '","endDate":"' + (& $d $do) + '"}'
  try {
    (Invoke-WebRequest http://localhost:8080/api/loans -Method Post -ContentType 'application/json' `
      -Headers @{ 'X-User-Id' = "$user" } -Body $body -UseBasicParsing).StatusCode
  } catch { [int]$_.Exception.Response.StatusCode }
}
Wypozycz 1 1 4   # Anna, laptop J..J+3        → 201
Wypozycz 2 2 5   # Jan, nakładający się termin → 409
Wypozycz 2 4 6   # Jan, od dnia zwrotu Anny   → 201
```

### Troubleshooting

- **„Port 8080 jest zajęty”.** Coś innego słucha na 8080 (np. backend uruchomiony z IDE albo e2e).
  Sprawdź `netstat -ano | findstr :8080`, a potem `tasklist /FI "PID eq <pid>"`. Zamknij ten proces
  albo zatrzymaj go w IDE i uruchom `start-demo.ps1` ponownie. Jeśli to backend demo, użyj `.\stop-demo.ps1`.
- **„Docker nie działa”.** Uruchom Docker Desktop i poczekaj, aż ikona pokaże „Engine running”.
  Sprawdzenie: `docker info`. Gdy `docker compose up` zawodzi, sprawdź, czy port 5432 nie jest zajęty
  przez lokalnego Postgresa.
- **Backend nie wstaje.** Skrypt pokazuje końcówkę `.demo\backend.log`. Najczęściej to brak bazy albo
  zajęty port. Po poprawce: `.\stop-demo.ps1`, potem `.\start-demo.ps1`.
- **Skrypt nie uruchamia się (polityka wykonywania).** Używaj `powershell -ExecutionPolicy Bypass -File ...`.
- **Strona pokazuje stary frontend.** `.\start-demo.ps1 -Rebuild` po `.\stop-demo.ps1`.
- **Reset nie działa.** Gdy baza nie działa, `reset-demo.ps1` kończy się błędem; użyj `.\reset-demo.ps1 -Full`.
