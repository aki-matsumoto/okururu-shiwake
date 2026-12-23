<#
.SYNOPSIS
    Register the Task Scheduler task that runs auto-deploy-field.ps1 every 30 minutes.

.DESCRIPTION
    - Runs as the logged-on user (Interactive logon, normal privileges), so git
      uses this user's stored GitHub credentials. FIELD_ONEDRIVE_SHIWAKE (User env var)
      is optional; FIELD_ONEDRIVE (appraisal extension) is never used.
    - Every 30 minutes, plus once at logon. No window: launched through a tiny
      wscript (.vbs) launcher with window style 0.
    - Run once from a normal (non-admin) PowerShell:
          cd C:\dev\okururu-shiwake
          powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\register-auto-deploy-task.ps1
    - Log: %LOCALAPPDATA%\okururu-shiwake-auto-deploy\log.txt

    To remove (one line):
        Unregister-ScheduledTask -TaskName 'okururu-shiwake-auto-deploy-field' -Confirm:$false

    This file is kept ASCII-only so Windows PowerShell 5.1 reads it correctly.
#>
param(
    [string]$RepoDir  = 'C:\dev\okururu-shiwake',
    [string]$TaskName = 'okururu-shiwake-auto-deploy-field'
)

$ErrorActionPreference = 'Stop'

$script = Join-Path $RepoDir 'scripts\auto-deploy-field.ps1'
if (-not (Test-Path $script)) { throw "Not found: $script  (git pull origin main first)" }

$stateDir = Join-Path $env:LOCALAPPDATA 'okururu-shiwake-auto-deploy'
if (-not (Test-Path $stateDir)) { New-Item -ItemType Directory -Path $stateDir -Force | Out-Null }

# Hidden launcher: wscript runs powershell with window style 0 (no flash).
$vbs = Join-Path $stateDir 'run-hidden.vbs'
$cmd = 'powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "' + $script + '"'
$vbsBody = 'CreateObject("WScript.Shell").Run "' + $cmd.Replace('"', '""') + '", 0, True'
Set-Content -Path $vbs -Value $vbsBody -Encoding ASCII

$action = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument ('//B //Nologo "' + $vbs + '"') -WorkingDirectory $RepoDir

$every30 = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(2) -RepetitionInterval (New-TimeSpan -Minutes 30)
$atLogon = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"

$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited

$settings = New-ScheduledTaskSettingsSet `
    -StartWhenAvailable `
    -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
    -MultipleInstances IgnoreNew `
    -ExecutionTimeLimit (New-TimeSpan -Minutes 15)

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger @($every30, $atLogon) `
    -Principal $principal -Settings $settings -Force `
    -Description 'Every 30 min: git pull --ff-only main and run deploy-field.ps1 if the version changed. Log: %LOCALAPPDATA%\okururu-shiwake-auto-deploy\log.txt' | Out-Null

Write-Host "Registered task '$TaskName' (every 30 min + at logon, hidden)." -ForegroundColor Green
Write-Host "Log: $(Join-Path $stateDir 'log.txt')"
Write-Host "Running it once now..."
Start-ScheduledTask -TaskName $TaskName
