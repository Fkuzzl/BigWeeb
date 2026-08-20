[CmdletBinding()]
param(
    [string]$TaskName = 'BigWeeb Stress Index Sync',
    [switch]$SkipInitialSync
)

$ErrorActionPreference = 'Stop'
$sourceRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$sourceScripts = Join-Path $sourceRoot 'scripts'
$sourceNodeModules = Join-Path $sourceRoot 'node_modules'
$sourceConfig = Join-Path $sourceRoot 'wrangler.jsonc'
$localDataRoot = [System.IO.Path]::GetFullPath($env:LOCALAPPDATA)
$updaterRoot = [System.IO.Path]::GetFullPath((Join-Path $localDataRoot 'BigWeeb\updater'))
$expectedUpdaterRoot = Join-Path $localDataRoot 'BigWeeb\updater'
if ($updaterRoot -ne $expectedUpdaterRoot) {
    throw "Unsafe updater directory: $updaterRoot"
}

$nodePath = (Get-Command node -ErrorAction Stop).Source
$wscriptPath = (Get-Command wscript.exe -ErrorAction Stop).Source
$powerShellPath = (Get-Command powershell.exe -ErrorAction Stop).Source

function Protect-TaskDirectory {
    param([Parameter(Mandatory)][string]$Path)

    $acl = [System.Security.AccessControl.DirectorySecurity]::new()
    $acl.SetAccessRuleProtection($true, $false)
    $inheritance = [System.Security.AccessControl.InheritanceFlags]'ContainerInherit, ObjectInherit'
    $propagation = [System.Security.AccessControl.PropagationFlags]::None
    $allow = [System.Security.AccessControl.AccessControlType]::Allow
    $trustedSids = @(
        [System.Security.Principal.WindowsIdentity]::GetCurrent().User,
        [System.Security.Principal.SecurityIdentifier]'S-1-5-18',
        [System.Security.Principal.SecurityIdentifier]'S-1-5-32-544'
    )
    foreach ($trustedSid in $trustedSids) {
        $accessRule = [System.Security.AccessControl.FileSystemAccessRule]::new(
            $trustedSid,
            [System.Security.AccessControl.FileSystemRights]::FullControl,
            $inheritance,
            $propagation,
            $allow
        )
        $acl.AddAccessRule($accessRule)
    }
    [System.IO.Directory]::SetAccessControl($Path, $acl)
}

foreach ($sourceFile in @('sync-codex-stress.mjs', 'stress-sync-lib.mjs', 'run-stress-sync.ps1', 'run-stress-sync-hidden.vbs')) {
    $sourcePath = Join-Path $sourceScripts $sourceFile
    if (-not (Test-Path -LiteralPath $sourcePath -PathType Leaf)) {
        throw "Stress Index runtime file not found: $sourcePath"
    }
}
if (-not (Test-Path -LiteralPath (Join-Path $sourceNodeModules 'wrangler\bin\wrangler.js') -PathType Leaf)) {
    throw "Installed Wrangler runtime not found under: $sourceNodeModules"
}
if (-not (Test-Path -LiteralPath $sourceConfig -PathType Leaf)) {
    throw "Wrangler configuration not found: $sourceConfig"
}

if (Test-Path -LiteralPath $updaterRoot) {
    $existingUpdater = Get-Item -LiteralPath $updaterRoot -Force
    if ($existingUpdater.Attributes -band [System.IO.FileAttributes]::ReparsePoint) {
        throw "Refusing to replace a reparse-point updater directory: $updaterRoot"
    }
    Remove-Item -LiteralPath $updaterRoot -Recurse -Force
}
New-Item -ItemType Directory -Path $updaterRoot -Force | Out-Null
Protect-TaskDirectory -Path $updaterRoot

$deployedScripts = Join-Path $updaterRoot 'scripts'
$deployedNodeModules = Join-Path $updaterRoot 'node_modules'
New-Item -ItemType Directory -Path $deployedScripts -Force | Out-Null
New-Item -ItemType Directory -Path $deployedNodeModules -Force | Out-Null
foreach ($sourceFile in @('sync-codex-stress.mjs', 'stress-sync-lib.mjs', 'run-stress-sync.ps1', 'run-stress-sync-hidden.vbs')) {
    Copy-Item -LiteralPath (Join-Path $sourceScripts $sourceFile) -Destination (Join-Path $deployedScripts $sourceFile) -Force
}
foreach ($dependency in Get-ChildItem -LiteralPath $sourceNodeModules -Force) {
    Copy-Item -LiteralPath $dependency.FullName -Destination $deployedNodeModules -Recurse -Force
}
Copy-Item -LiteralPath $sourceConfig -Destination (Join-Path $updaterRoot 'wrangler.jsonc') -Force

$runnerScript = Join-Path $deployedScripts 'run-stress-sync.ps1'
$hiddenLauncher = Join-Path $deployedScripts 'run-stress-sync-hidden.vbs'

if (-not $SkipInitialSync) {
    & $powerShellPath -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $runnerScript -NodePath $nodePath
    if ($LASTEXITCODE -ne 0) {
        throw 'Initial Stress Index sync failed; the scheduled task was not installed.'
    }
}

$launcherArguments = '//B //NoLogo "{0}" "{1}" "{2}" "{3}"' -f $hiddenLauncher, $runnerScript, $powerShellPath, $nodePath
$action = New-ScheduledTaskAction -Execute $wscriptPath -Argument $launcherArguments -WorkingDirectory $updaterRoot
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
    UpdaterPath = $updaterRoot
    UpdaterAclHardened = $true
}
