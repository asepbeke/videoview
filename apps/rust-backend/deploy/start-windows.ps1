# Windows Server production runner with automatic restart & logging
param(
    [int]$Port = 3000,
    [string]$DatabasePath = "",
    [string]$LogDir = "$PSScriptRoot\logs"
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Path $LogDir -Force | Out-Null

$ExePath = "$PSScriptRoot\..\target\release\cinelib-rust-backend.exe"
if (-not (Test-Path $ExePath)) {
    throw "Release binary not found at $ExePath. Run 'cargo build --release' first."
}

$env:HOST = "127.0.0.1"
$env:PORT = "$Port"
if ($DatabasePath -ne "") {
    $env:DATABASE_PATH = $DatabasePath
}
else {
    $rootEnv = Resolve-Path "$PSScriptRoot\..\..\..\.env" -ErrorAction SilentlyContinue
    if ($rootEnv) {
        $match = Select-String -Path $rootEnv -Pattern '^DATABASE_PATH=(.+)$' | Select-Object -First 1
        if ($match) {
            $env:DATABASE_PATH = $match.Matches[0].Groups[1].Value.Trim().Trim('"').Trim("'")
        }
    }
}
$env:SQLITE_READ_ONLY = "false"
$env:LOG_FORMAT = "json"
$env:RUST_LOG = "cinelib_rust_backend=info,tower_http=info"

while ($true) {
    $ts = Get-Date -Format "yyyyMMdd-HHmmss"
    $logFile = Join-Path $LogDir "rust-backend-$ts.log"
    Write-Host "[$(Get-Date -Format o)] Starting cinelib-rust-backend on port $Port..."
    & $ExePath *>> $logFile
    $code = $LASTEXITCODE
    Write-Warning "[$(Get-Date -Format o)] Process exited with code $code. Restarting in 3 seconds..."
    Start-Sleep -Seconds 3
}
