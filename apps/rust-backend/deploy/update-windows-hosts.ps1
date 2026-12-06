<#
.SYNOPSIS
    Generates or safely updates the Nexify Adblock section inside Windows hosts.
.DESCRIPTION
    Fetches verified ad domains from the Rust backend (/api/playback/adblock-rules),
    normalizes hostnames, and generates a bounded `# BEGIN NEXIFY ADBLOCK` block.
    By default runs in dry-run/preview mode. Pass -Apply in an elevated Administrator
    PowerShell session to create a backup and update only the Nexify block.
#>
param(
    [string]$ApiUrl = "http://127.0.0.1:3000/api/playback/adblock-rules",
    [string]$HostsPath = "$env:SystemRoot\System32\drivers\etc\hosts",
    [switch]$Apply
)

$ErrorActionPreference = "Stop"

function Normalize-Hostname([string]$raw) {
    $s = $raw.Trim().ToLowerInvariant()
    $s = $s -replace '^https?://', ''
    $s = $s -replace '^//', ''
    $s = ($s -split '[/?#]')[0]
    $s = ($s -split ':')[0]
    while ($s.StartsWith('*.')) { $s = $s.Substring(2) }
    $s = $s.Trim('.')
    if ($s -match '^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$') {
        return $s
    }
    return $null
}

$resp = Invoke-RestMethod -Uri $ApiUrl -Method Get
if (-not $resp.success -or -not $resp.data.verifiedDomains) {
    throw "Failed to fetch valid adblock rules from $ApiUrl"
}

$domains = $resp.data.verifiedDomains | ForEach-Object { Normalize-Hostname $_ } | Where-Object { $_ } | Select-Object -Unique | Sort-Object

$beginMarker = "# BEGIN NEXIFY ADBLOCK"
$endMarker   = "# END NEXIFY ADBLOCK"

$blockLines = @(
    $beginMarker,
    "# Version: $($resp.data.version) | Updated: $($resp.data.updatedAt)"
)
foreach ($d in $domains) {
    $blockLines += "0.0.0.0 $d"
}
$blockLines += $endMarker
$newBlock = $blockLines -join "`r`n"

if (-not $Apply) {
    Write-Host "=== PREVIEW MODE (pass -Apply as Administrator to write to $HostsPath) ===" -ForegroundColor Cyan
    Write-Output $newBlock
    exit 0
}

$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    throw "Administrator privileges are required to modify $HostsPath. Re-run PowerShell as Administrator."
}

$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupPath = "$HostsPath.nexify-bak-$timestamp"
Copy-Item -Path $HostsPath -Destination $backupPath -Force
Write-Host "Backup created at: $backupPath" -ForegroundColor Green

$existing = Get-Content -Path $HostsPath -Raw -ErrorAction SilentlyContinue
if ($null -eq $existing) { $existing = "" }

$pattern = "(?s)# BEGIN NEXIFY ADBLOCK.*?# END NEXIFY ADBLOCK"
if ($existing -match $pattern) {
    $updated = [regex]::Replace($existing, $pattern, $newBlock)
} else {
    $sep = if ($existing.Length -gt 0 -and -not $existing.EndsWith("`n")) { "`r`n`r`n" } else { "`r`n" }
    $updated = $existing + $sep + $newBlock + "`r`n"
}

Set-Content -Path $HostsPath -Value $updated -Encoding ASCII -NoNewline
ipconfig /flushdns | Out-Null
Write-Host "Updated Nexify block ($($domains.Count) domains) and flushed DNS cache." -ForegroundColor Green
