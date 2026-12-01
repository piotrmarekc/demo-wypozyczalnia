<#
.SYNOPSIS
  Przywraca dane demo do stanu startowego: usuwa wszystkie wypożyczenia.
  Użytkownicy i sprzęt pochodzą z migracji V2 i zostają bez zmian. Backend nie wymaga restartu.

.PARAMETER Full
  Pełny reset: zatrzymuje demo, usuwa wolumen bazy (docker compose down -v) i uruchamia demo
  od nowa (migracje Flyway odtworzą schemat i dane startowe).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\reset-demo.ps1
#>
param(
    [switch]$Full,
    [switch]$NoBrowser
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

$root        = $PSScriptRoot
$composeFile = Join-Path $root 'docker-compose.yml'

function Write-Step([string]$text) { Write-Host "==> $text" -ForegroundColor Cyan }
function Stop-WithError([string]$text) {
    Write-Host ""
    Write-Host "BŁĄD: $text" -ForegroundColor Red
    exit 1
}

function Invoke-Native([string]$exe, [string[]]$arguments) {
    $previous = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        & $exe @arguments | Out-Host
        return $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $previous
    }
}

if ($Full) {
    Write-Step "Pełny reset: zatrzymuję demo i usuwam wolumen bazy"
    & (Join-Path $root 'stop-demo.ps1') -RemoveVolume
    if ($LASTEXITCODE -ne 0) { Stop-WithError "Nie udało się zatrzymać demo." }
    $startArgs = @{}
    if ($NoBrowser) { $startArgs['NoBrowser'] = $true }
    & (Join-Path $root 'start-demo.ps1') @startArgs
    exit $LASTEXITCODE
}

Write-Step "Usuwam wszystkie wypożyczenia (TRUNCATE loan)"
$code = Invoke-Native 'docker' @('compose', '-f', $composeFile, 'exec', '-T', 'postgres',
    'psql', '-U', 'wypozyczalnia', '-d', 'wypozyczalnia', '-v', 'ON_ERROR_STOP=1',
    '-c', 'TRUNCATE loan RESTART IDENTITY')
if ($code -ne 0) {
    Stop-WithError "Reset nie powiódł się (kod $code). Czy demo działa? Uruchom .\start-demo.ps1 albo użyj .\reset-demo.ps1 -Full."
}

Write-Host ""
Write-Host "Dane wyzerowane: brak wypożyczeń, cały sprzęt dostępny. Odśwież stronę http://localhost:8080 (F5)." -ForegroundColor Green
exit 0
