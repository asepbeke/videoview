# Jalankan Rust Backend (port 3000) dan SvelteKit Frontend (port 3001) sekaligus
param(
    [int]$BackendPort = 3000,
    [int]$FrontendPort = 3001
)

$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot

$env:HOST = "127.0.0.1"
$env:PORT = "$BackendPort"
$env:VITE_API_TARGET = "http://127.0.0.1:$BackendPort"

$rootEnv = Join-Path $Root ".env"
if (Test-Path $rootEnv) {
    $dbMatch = Select-String -Path $rootEnv -Pattern '^DATABASE_PATH=(.+)$' | Select-Object -First 1
    if ($dbMatch) {
        $env:DATABASE_PATH = $dbMatch.Matches[0].Groups[1].Value.Trim().Trim('"').Trim("'")
    }
}

Write-Host "[Nexify] Starting Rust Backend on http://127.0.0.1:$BackendPort ..." -ForegroundColor Cyan
$backendExe = Join-Path $Root "apps\rust-backend\target\release\cinelib-rust-backend.exe"
if (Test-Path $backendExe) {
    $backendProc = Start-Process -FilePath $backendExe -WorkingDirectory (Join-Path $Root "apps\rust-backend") -NoNewWindow -PassThru
} else {
    $backendProc = Start-Process -FilePath "cargo" -ArgumentList "run", "--manifest-path", (Join-Path $Root "apps\rust-backend\Cargo.toml") -WorkingDirectory $Root -NoNewWindow -PassThru
}

Write-Host "[Nexify] Starting SvelteKit Frontend on http://localhost:$FrontendPort ..." -ForegroundColor Green
$frontendProc = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "npm --workspace=@cinelib/frontend run dev -- --port $FrontendPort" -WorkingDirectory $Root -NoNewWindow -PassThru

Write-Host "[Nexify] Backend & Frontend berjalan. Tekan Ctrl+C untuk menghentikan keduanya." -ForegroundColor Yellow

try {
    Wait-Process -Id $backendProc.Id, $frontendProc.Id
} finally {
    if ($backendProc -and -not $backendProc.HasExited) {
        Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue
    }
    if ($frontendProc -and -not $frontendProc.HasExited) {
        Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue
    }
}
