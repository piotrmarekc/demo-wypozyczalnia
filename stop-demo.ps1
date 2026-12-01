<#
.SYNOPSIS
  Zatrzymuje demo: backend (po PID z .demo\backend.pid) i Postgresa (docker compose down).
  Dane w wolumenie bazy zostają, chyba że podasz -RemoveVolume.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\stop-demo.ps1
#>
param(
    [switch]$RemoveVolume
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

$root        = $PSScriptRoot
$pidFile     = Join-Path $root '.demo\backend.pid'
$composeFile = Join-Path $root 'docker-compose.yml'

function Write-Step([string]$text) { Write-Host "==> $text" -ForegroundColor Cyan }
function Write-Ok([string]$text)   { Write-Host "    OK: $text" -ForegroundColor Green }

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

$failed = $false

Write-Step "Zatrzymuję backend"
if (Test-Path $pidFile) {
    $raw = (Get-Content $pidFile -Raw).Trim()
    $backendPid = 0
    if ([int]::TryParse($raw, [ref]$backendPid)) {
        $proc = Get-Process -Id $backendPid -ErrorAction SilentlyContinue
        if ($proc -and $proc.ProcessName -eq 'java') {
            Stop-Process -Id $backendPid -Force
            $proc.WaitForExit(15000) | Out-Null
            Write-Ok "Zatrzymano backend (PID $backendPid)"
        } elseif ($proc) {
            Write-Host "    PID $backendPid należy do procesu '$($proc.ProcessName)', nie do backendu; nie zatrzymuję go." -ForegroundColor Yellow
        } else {
            Write-Ok "Backend (PID $backendPid) już nie działał"
        }
    } else {
        Write-Host "    Plik .demo\backend.pid ma nieprawidłową treść; pomijam." -ForegroundColor Yellow
    }
    Remove-Item $pidFile -ErrorAction SilentlyContinue
} else {
    Write-Ok "Brak .demo\backend.pid, backend nie był uruchomiony skryptem"
}

Write-Step "Zatrzymuję Postgresa (docker compose down)"
$composeArgs = @('compose', '-f', $composeFile, 'down')
if ($RemoveVolume) { $composeArgs += '-v' }
$code = Invoke-Native 'docker' $composeArgs
if ($code -ne 0) {
    Write-Host "    docker compose down zakończył się kodem $code. Czy Docker działa?" -ForegroundColor Red
    $failed = $true
} else {
    if ($RemoveVolume) { Write-Ok "Baza zatrzymana, wolumen usunięty" } else { Write-Ok "Baza zatrzymana (dane zostają w wolumenie)" }
}

if ($failed) { exit 1 }
Write-Host ""
Write-Host "Demo zatrzymane." -ForegroundColor Green
exit 0
