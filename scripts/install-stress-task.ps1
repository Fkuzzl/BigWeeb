[CmdletBinding()]
param(
    [string]$TaskName = 'BigWeeb Stress Index Sync',
    [switch]$SkipInitialSync
)

$ErrorActionPreference = 'Stop'
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$syncScript = Join-Path $projectRoot 'scripts\sync-codex-stress.mjs'
$runnerScript = Join-Path $projectRoot 'scripts\run-stress-sync.ps1'
$hiddenLauncher = Join-Path $projectRoot 'scripts\run-stress-sync-hidden.vbs'
$nodePath = (Get-Command node -ErrorAction Stop).Source
$codexPath = (Get-Command codex -ErrorAction Stop).Source
$wscriptPath = (Get-Command wscript.exe -ErrorAction Stop).Source

if (-not (Test-Path -LiteralPath $syncScript -PathType Leaf)) {
    throw "Stress Index synchronizer not found: $syncScript"
}
if (-not (Test-Path -LiteralPath $runnerScript -PathType Leaf)) {
    throw "Stress Index task runner not found: $runnerScript"
}
if (-not (Test-Path -LiteralPath $hiddenLauncher -PathType Leaf)) {
    throw "Hidden Stress Index launcher not found: $hiddenLauncher"
}

if (-not $SkipInitialSync) {
    & $nodePath $syncScript --codex-path $codexPath
    if ($LASTEXITCODE -ne 0) {
        throw 'Initial Stress Index sync failed; the scheduled task was not installed.'
    }
}

$launcherArguments = '//B //NoLogo "{0}" "{1}"' -f $hiddenLauncher, $runnerScript
$action = New-ScheduledTaskAction -Execute $wscriptPath -Argument $launcherArguments -WorkingDirectory $projectRoot
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddHours(1) -RepetitionInterval (New-TimeSpan -Hours 1) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 5) -MultipleInstances IgnoreNew
$userId = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$principal = New-ScheduledTaskPrincipal -UserId $userId -LogonType Interactive -RunLevel Limited
$task = New-ScheduledTask -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Publishes the weekly Codex usage percentage to BigWeeb KV and records a local status log.'

Register-ScheduledTask -TaskName $TaskName -InputObject $task -Force | Out-Null
$installed = Get-ScheduledTask -TaskName $TaskName
$info = Get-ScheduledTaskInfo -TaskName $TaskName

[pscustomobject]@{
    TaskName = $installed.TaskName
    State = $installed.State
    NextRunTime = $info.NextRunTime
    LogPath = Join-Path $env:LOCALAPPDATA 'BigWeeb\stress-sync.log'
}
