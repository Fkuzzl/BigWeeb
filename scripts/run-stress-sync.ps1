[CmdletBinding()]
param(
    [Parameter(Mandatory)]
    [string]$NodePath
)

$ErrorActionPreference = 'Stop'
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$syncScript = Join-Path $projectRoot 'scripts\sync-codex-stress.mjs'
$logDirectory = Join-Path $env:LOCALAPPDATA 'BigWeeb'
$logPath = Join-Path $logDirectory 'stress-sync.log'
$previousLogPath = Join-Path $logDirectory 'stress-sync.previous.log'
$timestamp = [DateTimeOffset]::UtcNow.ToString('o')
$exitCode = 1
$messages = @()
$maxAttempts = 3
$retryDelaySeconds = 10

function Resolve-CodexExecutable {
    $package = Get-AppxPackage -Name 'OpenAI.Codex' -ErrorAction Stop |
        Sort-Object Version -Descending |
        Select-Object -First 1
    if (-not $package) {
        throw 'The OpenAI Codex Windows app is not installed for this user.'
    }

    $candidate = Join-Path $package.InstallLocation 'app\resources\codex.exe'
    if (-not (Test-Path -LiteralPath $candidate -PathType Leaf)) {
        throw "Codex executable not found in the installed app package: $candidate"
    }
    return $candidate
}

try {
    New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
    if ((Test-Path -LiteralPath $logPath -PathType Leaf) -and (Get-Item -LiteralPath $logPath).Length -gt 1MB) {
        Move-Item -LiteralPath $logPath -Destination $previousLogPath -Force
    }

    $nodePath = [System.IO.Path]::GetFullPath($NodePath)
    if (-not (Test-Path -LiteralPath $nodePath -PathType Leaf)) {
        throw "Pinned Node.js executable not found: $nodePath"
    }
    $codexPath = Resolve-CodexExecutable
    $failedAttempts = @()
    for ($attempt = 1; $attempt -le $maxAttempts; $attempt++) {
        $previousErrorActionPreference = $ErrorActionPreference
        try {
            $ErrorActionPreference = 'Continue'
            $attemptMessages = @(& $nodePath $syncScript --codex-path $codexPath 2>&1 | ForEach-Object { $_.ToString() })
            $attemptExitCode = $LASTEXITCODE
        } finally {
            $ErrorActionPreference = $previousErrorActionPreference
        }
        if ($attemptExitCode -eq 0) {
            $messages = $attemptMessages
            $exitCode = 0
            break
        }

        $attemptSummary = if ($attemptMessages.Count) { $attemptMessages -join ' | ' } else { 'Updater returned no output.' }
        $failedAttempts += "Attempt $attempt/$maxAttempts failed: $attemptSummary"
        if ($attempt -lt $maxAttempts) {
            Start-Sleep -Seconds $retryDelaySeconds
        }
    }

    if ($exitCode -ne 0) {
        $messages = $failedAttempts
    }
} catch {
    $messages = @($_.Exception.Message)
    $exitCode = 1
}

$summary = if ($messages.Count) { $messages -join ' | ' } else { 'Updater returned no output.' }
Add-Content -LiteralPath $logPath -Encoding utf8 -Value "[$timestamp] exit=$exitCode $summary"
Write-Output $summary
exit $exitCode
