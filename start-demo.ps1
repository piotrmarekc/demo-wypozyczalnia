<#
.SYNOPSIS
  Uruchamia demo wypożyczalni na żywo: Postgres (docker compose) + backend Spring Boot,
  który serwuje też zbudowany frontend Angular. Wszystko pod http://localhost:8080.

.PARAMETER Rebuild
  Wymusza ponowne zbudowanie frontendu i backendu.

.PARAMETER NoBrowser
  Nie otwiera przeglądarki po starcie.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\start-demo.ps1
#>
param(
    [switch]$Rebuild,
    [switch]$NoBrowser
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

$root        = $PSScriptRoot
$demoDir     = Join-Path $root '.demo'
$pidFile     = Join-Path $demoDir 'backend.pid'
$logFile     = Join-Path $demoDir 'backend.log'
$composeFile = Join-Path $root 'docker-compose.yml'
$frontendDir = Join-Path $root 'frontend'
$backendDir  = Join-Path $root 'backend'
$distDir     = Join-Path $frontendDir 'dist\frontend\browser'
$jarFile     = Join-Path $backendDir 'target\wypozyczalnia-0.0.1-SNAPSHOT.jar'
$appUrl      = 'http://localhost:8080'
$healthUrl   = "$appUrl/actuator/health"

function Write-Step([string]$text) { Write-Host "==> $text" -ForegroundColor Cyan }
function Write-Ok([string]$text)   { Write-Host "    OK: $text" -ForegroundColor Green }
function Stop-WithError([string]$text) {
    Write-Host ""
    Write-Host "BŁĄD: $text" -ForegroundColor Red
    exit 1
}

# Uruchamia program zewnętrzny i zwraca jego kod wyjścia. Stderr nie jest przekierowywany,
# bo Windows PowerShell 5.1 zamienia go na błędy przy ErrorActionPreference=Stop.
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

function Test-PortListening([int]$port) {
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $async = $client.BeginConnect('127.0.0.1', $port, $null, $null)
        if ($async.AsyncWaitHandle.WaitOne(500)) {
            $client.EndConnect($async)
            return $true
        }
        return $false
    } catch {
        return $false
    } finally {
        $client.Close()
    }
}

function Get-NewestWriteTime([string[]]$paths) {
    $newest = [datetime]::MinValue
    foreach ($p in $paths) {
        if (-not (Test-Path $p)) { continue }
        $item = Get-Item $p
        if ($item.PSIsContainer) {
            $files = Get-ChildItem $p -Recurse -File -ErrorAction SilentlyContinue
        } else {
            $files = @($item)
        }
        foreach ($f in $files) {
            if ($f.LastWriteTime -gt $newest) { $newest = $f.LastWriteTime }
        }
    }
    return $newest
}

function Get-RunningBackend {
    if (-not (Test-Path $pidFile)) { return $null }
    $raw = (Get-Content $pidFile -Raw).Trim()
    $id = 0
    if (-not [int]::TryParse($raw, [ref]$id)) { return $null }
    $proc = Get-Process -Id $id -ErrorAction SilentlyContinue
    if ($proc -and $proc.ProcessName -eq 'java') { return $proc }
    return $null
}

Write-Host ""
Write-Host "Wypożyczalnia sprzętu — start demo" -ForegroundColor White
Write-Host ""

# --- 0. Czy demo już działa? ---------------------------------------------------------------
$running = Get-RunningBackend
if ($running) {
    Write-Host "Demo już działa (backend PID $($running.Id)): $appUrl" -ForegroundColor Yellow
    Write-Host "Aby zrestartować: .\stop-demo.ps1, potem .\start-demo.ps1"
    if (-not $NoBrowser) { Start-Process $appUrl }
    exit 0
}

# --- 1. Wymagania ---------------------------------------------------------------------------
Write-Step "Sprawdzam Dockera"
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Stop-WithError "Nie znaleziono polecenia 'docker'. Zainstaluj Docker Desktop."
}
$previous = $ErrorActionPreference
$ErrorActionPreference = 'Continue'
$null = & docker info --format '{{.ServerVersion}}' 2>$null
$dockerExit = $LASTEXITCODE
$ErrorActionPreference = $previous
if ($dockerExit -ne 0) {
    Stop-WithError "Docker nie działa. Uruchom Docker Desktop, poczekaj aż wystartuje i spróbuj ponownie."
}
Write-Ok "Docker działa"

Write-Step "Szukam Javy 21"
# Wersję czytamy z pliku 'release' JDK (java -version pisze na stderr, co w 5.1 bywa kłopotliwe).
function Test-Jdk21([string]$dir) {
    if (-not $dir) { return $false }
    if (-not (Test-Path (Join-Path $dir 'bin\java.exe'))) { return $false }
    $release = Join-Path $dir 'release'
    if (-not (Test-Path $release)) { return $false }
    return [bool](Select-String -Path $release -Pattern '^JAVA_VERSION="21' -Quiet)
}
$javaHome = $null
if (Test-Jdk21 $env:JAVA_HOME) {
    $javaHome = $env:JAVA_HOME
} else {
    if ($env:JAVA_HOME) { Write-Host "    JAVA_HOME ($env:JAVA_HOME) nie wskazuje JDK 21; szukam Temurin 21." -ForegroundColor Yellow }
    $candidates = Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending
    foreach ($c in @($candidates)) {
        if ($c -and (Test-Jdk21 $c.FullName)) { $javaHome = $c.FullName; break }
    }
}
if (-not $javaHome) {
    Stop-WithError "Nie znaleziono JDK 21. Ustaw JAVA_HOME na JDK 21 albo zainstaluj Temurin 21 (C:\Program Files\Eclipse Adoptium\jdk-21...)."
}
$javaExe = Join-Path $javaHome 'bin\java.exe'
$env:JAVA_HOME = $javaHome
Write-Ok "Java: $javaHome"

Write-Step "Sprawdzam Node.js"
if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    Stop-WithError "Nie znaleziono Node.js/npm. Zainstaluj Node.js 24 LTS."
}
Write-Ok "Node: $(& node --version)"

Write-Step "Sprawdzam port 8080"
if (Test-PortListening 8080) {
    Stop-WithError "Port 8080 jest zajęty przez inny proces. Sprawdź: netstat -ano | findstr :8080, zamknij ten proces i spróbuj ponownie."
}
Write-Ok "Port 8080 wolny"

# --- 2. Baza --------------------------------------------------------------------------------
Write-Step "Uruchamiam Postgresa (docker compose) i czekam na status healthy"
$code = Invoke-Native 'docker' @('compose', '-f', $composeFile, 'up', '-d', '--wait')
if ($code -ne 0) {
    Stop-WithError "docker compose up nie powiódł się (kod $code). Czy port 5432 nie jest zajęty przez inny Postgres?"
}
Write-Ok "Postgres gotowy na localhost:5432"

# --- 3. Build -------------------------------------------------------------------------------
$indexHtml = Join-Path $distDir 'index.html'
$frontendSources = @(
    (Join-Path $frontendDir 'src'), (Join-Path $frontendDir 'public'),
    (Join-Path $frontendDir 'angular.json'), (Join-Path $frontendDir 'package.json')
)
$needFrontend = $Rebuild -or -not (Test-Path $indexHtml) -or
    ((Get-NewestWriteTime $frontendSources) -gt (Get-Item $indexHtml).LastWriteTime)
if ($needFrontend) {
    Write-Step "Buduję frontend (npm run build)"
    Push-Location $frontendDir
    try {
        if (-not (Test-Path (Join-Path $frontendDir 'node_modules'))) {
            $code = Invoke-Native 'npm.cmd' @('ci')
            if ($code -ne 0) { Stop-WithError "npm ci nie powiódł się (kod $code)." }
        }
        $code = Invoke-Native 'npm.cmd' @('run', 'build')
        if ($code -ne 0) { Stop-WithError "Build frontendu nie powiódł się (kod $code)." }
    } finally {
        Pop-Location
    }
    if (-not (Test-Path $indexHtml)) { Stop-WithError "Brak $indexHtml po buildzie frontendu." }
    Write-Ok "Frontend zbudowany"
} else {
    Write-Ok "Frontend aktualny (pomijam build)"
}

# Jar ma stałą datę 1980 (reproducible build), więc świeżość mierzymy znacznikiem w .demo\.
if (-not (Test-Path $demoDir)) { New-Item -ItemType Directory -Path $demoDir | Out-Null }
$backendStamp = Join-Path $demoDir 'backend-build.stamp'
$backendSources = @((Join-Path $backendDir 'src\main'), (Join-Path $backendDir 'pom.xml'))
$needBackend = $Rebuild -or -not (Test-Path $jarFile) -or -not (Test-Path $backendStamp) -or
    ((Get-NewestWriteTime $backendSources) -gt (Get-Item $backendStamp).LastWriteTime)
if ($needBackend) {
    Write-Step "Buduję backend (mvnw package, bez testów)"
    Push-Location $backendDir
    try {
        $code = Invoke-Native (Join-Path $backendDir 'mvnw.cmd') @('-q', '-DskipTests', 'package')
        if ($code -ne 0) { Stop-WithError "Build backendu nie powiódł się (kod $code)." }
    } finally {
        Pop-Location
    }
    if (-not (Test-Path $jarFile)) { Stop-WithError "Brak $jarFile po buildzie backendu." }
    Set-Content -Path $backendStamp -Value (Get-Date -Format o) -Encoding ASCII
    Write-Ok "Backend zbudowany"
} else {
    Write-Ok "Backend aktualny (pomijam build)"
}

# --- 4. Start backendu ----------------------------------------------------------------------
Write-Step "Uruchamiam backend w tle"
if (-not (Test-Path $demoDir)) { New-Item -ItemType Directory -Path $demoDir | Out-Null }
# Frontend serwuje Spring Boot prosto z katalogu dist (bez kopiowania do jara).
$staticLocation = 'file:' + ($distDir -replace '\\', '/') + '/'
# Logi zapisuje sam Spring Boot (logging.file.name). Bez -Redirect* Start-Process nie dziedziczy
# uchwytów wywołującego, więc skrypt wraca także wtedy, gdy jego wyjście jest przechwytywane (potok, CI).
if (Test-Path $logFile) { Remove-Item $logFile -Force }
$logPath = $logFile -replace '\\', '/'
$javaArgs = @('-jar', "`"$jarFile`"", "--spring.web.resources.static-locations=$staticLocation",
    "--logging.file.name=$logPath")
$proc = Start-Process -FilePath $javaExe -ArgumentList $javaArgs -WorkingDirectory $root -WindowStyle Hidden -PassThru
Set-Content -Path $pidFile -Value $proc.Id -Encoding ASCII
Write-Ok "Backend PID $($proc.Id), logi: .demo\backend.log"

Write-Step "Czekam, aż $healthUrl zwróci UP (do 120 s)"
$deadline = (Get-Date).AddSeconds(120)
$healthy = $false
while ((Get-Date) -lt $deadline) {
    if ($proc.HasExited) { break }
    try {
        $resp = Invoke-RestMethod -Uri $healthUrl -UseBasicParsing -TimeoutSec 3
        if ($resp.status -eq 'UP') { $healthy = $true; break }
    } catch {
        # backend jeszcze nie słucha
    }
    Start-Sleep -Seconds 2
}
if (-not $healthy) {
    Write-Host ""
    Write-Host "Ostatnie linie .demo\backend.log:" -ForegroundColor Yellow
    if (Test-Path $logFile) { Get-Content $logFile -Tail 30 | Out-Host }
    if (-not $proc.HasExited) { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue }
    Remove-Item $pidFile -ErrorAction SilentlyContinue
    Stop-WithError "Backend nie wystartował. Szczegóły powyżej i w .demo\backend.log."
}
Write-Ok "Backend działa"

Write-Host ""
Write-Host "Demo gotowe: $appUrl" -ForegroundColor Green
Write-Host "Reset danych: .\reset-demo.ps1   Zatrzymanie: .\stop-demo.ps1"
if (-not $NoBrowser) { Start-Process $appUrl }
exit 0
