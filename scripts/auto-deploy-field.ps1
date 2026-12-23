<#
.SYNOPSIS
    Auto-deploy: pull merged main and copy the extension to the FIELD OneDrive folder.

.DESCRIPTION
    Run by Windows Task Scheduler every 30 minutes (see register-auto-deploy-task.ps1).
    Non-interactive. Handles no keys / tokens (git uses the credentials already
    stored on this PC).

    Flow:
      1. Lock (only one run at a time).
      2. Stop without touching anything if the repo is not on main, or the
         working tree has changes.
      3. git fetch. If origin/main is ahead of main: git pull --ff-only.
         If it cannot fast-forward: stop.
      4. Compare manifest.json version (repo) with the field folder's manifest.json.
         Only if they differ:
           a. deploy-field.ps1 -DryRun, and check that dest is the expected field folder.
           b. deploy-field.ps1 (real run), then re-read the field version.
      5. Append one line to %LOCALAPPDATA%\okururu-shiwake-auto-deploy\log.txt
         (time | prev | new | result). Keep the last 1000 lines.

    This file is kept ASCII-only so Windows PowerShell 5.1 reads it correctly.
#>
param(
    [string]$RepoDir = 'C:\dev\okururu-shiwake'
)

$ErrorActionPreference = 'Continue'
$env:GIT_TERMINAL_PROMPT = '0'   # never wait for a password prompt
$env:GCM_INTERACTIVE     = 'never'

$StateDir = Join-Path $env:LOCALAPPDATA 'okururu-shiwake-auto-deploy'
$LogFile  = Join-Path $StateDir 'log.txt'
$LockFile = Join-Path $StateDir 'lock'
$MaxLines = 1000
# Expected tail of the field folder path:
#   OneDrive - <kabushikigaisha Matchbank>\<Okururu>\okururu-shiwake
$ExpectedDestTail = [regex]::Unescape('OneDrive - \u682A\u5F0F\u4F1A\u793E\u30DE\u30C3\u30C1\u30D0\u30F3\u30AF\\\u30AA\u30AF\u30EB\u30A6\u30EB\\okururu-shiwake')
# Same default path as deploy-field.ps1.
$DefaultFieldDir = 'C:\Users\matsu\' + $ExpectedDestTail

if (-not (Test-Path $StateDir)) { New-Item -ItemType Directory -Path $StateDir -Force | Out-Null }

$script:PrevVer = '-'
$script:NewVer  = '-'

function Write-Log([string]$result) {
    $line = '{0} | prev=v{1} | new=v{2} | {3}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $script:PrevVer, $script:NewVer, $result
    Add-Content -Path $LogFile -Value $line -Encoding UTF8
    $all = @(Get-Content -Path $LogFile -Encoding UTF8)
    if ($all.Count -gt $MaxLines) {
        $all[($all.Count - $MaxLines)..($all.Count - 1)] | Set-Content -Path $LogFile -Encoding UTF8
    }
}

function Get-ManifestVersion([string]$path) {
    if (-not (Test-Path $path)) { return '(none)' }
    $hit = Select-String -Path $path -Pattern '"version"\s*:\s*"([^"]+)"' -Encoding UTF8 | Select-Object -First 1
    if ($hit) { return $hit.Matches[0].Groups[1].Value }
    return '?'
}

function Invoke-Git([string[]]$GitArgs) {
    $out = & git -C $RepoDir @GitArgs 2>&1
    return @{ Code = $LASTEXITCODE; Out = (($out | ForEach-Object { "$_" }) -join ' ').Trim() }
}

# ---- 1. lock (exclusive file handle; released automatically if the process dies) ----
$lock = $null
try {
    $lock = [System.IO.File]::Open($LockFile, 'OpenOrCreate', 'ReadWrite', 'None')
} catch {
    Write-Log 'SKIP: another auto-deploy is running (lock busy)'
    exit 0
}

$script:ExitCode = 0
function Invoke-AutoDeploy {
try {
    if (-not (Test-Path (Join-Path $RepoDir '.git'))) { Write-Log "STOP: not a git repo: $RepoDir"; $script:ExitCode = 1; return }

    # FIELD_ONEDRIVE_SHIWAKE (sorting extension only): fall back to the User-level value if the
    # task did not inherit it. If still unset, use the same default as deploy-field.ps1.
    # Never use FIELD_ONEDRIVE here: it belongs to the appraisal extension.
    if (-not $env:FIELD_ONEDRIVE_SHIWAKE) {
        $env:FIELD_ONEDRIVE_SHIWAKE = [Environment]::GetEnvironmentVariable('FIELD_ONEDRIVE_SHIWAKE', 'User')
    }
    $fieldDir = $env:FIELD_ONEDRIVE_SHIWAKE
    if (-not $fieldDir) { $fieldDir = $DefaultFieldDir }
    $destManifest = Join-Path $fieldDir 'manifest.json'

    # ---- 2. branch / working tree ----
    $br = Invoke-Git @('rev-parse', '--abbrev-ref', 'HEAD')
    if ($br.Code -ne 0) { Write-Log "STOP: git rev-parse failed: $($br.Out)"; $script:ExitCode = 1; return }
    if ($br.Out -ne 'main') { Write-Log "STOP: current branch is '$($br.Out)', not main (nothing touched)"; return }

    $st = Invoke-Git @('status', '--porcelain')
    if ($st.Code -ne 0) { Write-Log "STOP: git status failed: $($st.Out)"; $script:ExitCode = 1; return }
    if ($st.Out) { Write-Log "STOP: working tree has changes (nothing touched): $($st.Out)"; return }

    $script:PrevVer = Get-ManifestVersion $destManifest

    # ---- 3. fetch / fast-forward ----
    $fe = Invoke-Git @('fetch', '--quiet', 'origin', 'main')
    if ($fe.Code -ne 0) { Write-Log "STOP: git fetch failed: $($fe.Out)"; $script:ExitCode = 1; return }

    $local  = (Invoke-Git @('rev-parse', 'main')).Out
    $remote = (Invoke-Git @('rev-parse', 'origin/main')).Out
    $pulled = $false
    if ($local -ne $remote) {
        $anc = Invoke-Git @('merge-base', '--is-ancestor', 'main', 'origin/main')
        if ($anc.Code -eq 0) {
            $pl = Invoke-Git @('pull', '--ff-only', '--quiet', 'origin', 'main')
            if ($pl.Code -ne 0) { Write-Log "STOP: git pull --ff-only failed: $($pl.Out)"; $script:ExitCode = 1; return }
            $pulled = $true
        } else {
            $rev = Invoke-Git @('merge-base', '--is-ancestor', 'origin/main', 'main')
            if ($rev.Code -ne 0) { Write-Log "STOP: main and origin/main have diverged; fast-forward not possible (nothing touched)"; $script:ExitCode = 1; return }
            # local main is ahead of origin/main: nothing new to pull
        }
    }

    # ---- 4. compare versions ----
    $srcVer = Get-ManifestVersion (Join-Path $RepoDir 'manifest.json')
    $script:NewVer = $srcVer
    if ($srcVer -eq $script:PrevVer) {
        if ($pulled) { Write-Log 'OK: pulled, version unchanged, no deploy needed' }
        else         { Write-Log 'OK: up to date, nothing to do' }
        return
    }

    $deploy = Join-Path $RepoDir 'scripts\deploy-field.ps1'
    $ps = Join-Path $PSHOME 'powershell.exe'
    if (-not (Test-Path $ps)) { $ps = 'powershell.exe' }

    # 4a. dry run + dest check
    $dry = & $ps -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $deploy -DryRun 2>&1 | ForEach-Object { "$_" }
    $dryCode = $LASTEXITCODE
    if ($dryCode -ne 0) { Write-Log "STOP: deploy-field.ps1 -DryRun failed (exit $dryCode): $(($dry | Select-Object -Last 3) -join ' ')"; $script:ExitCode = 1; return }
    $destRe = '^\s*dest\s*:\s*(.+?)\s+\(v.*\)\s+<- BEFORE\s*$'   # deploy-field.ps1 dest line
    $destLine = $dry | Where-Object { $_ -match $destRe } | Select-Object -First 1
    if (-not $destLine) { Write-Log 'STOP: could not read dest from -DryRun output'; $script:ExitCode = 1; return }
    $null = $destLine -match $destRe
    $dest = $Matches[1].Replace('/', '\').TrimEnd('\')
    if (-not $dest.EndsWith($ExpectedDestTail, [StringComparison]::OrdinalIgnoreCase)) {
        Write-Log "STOP: dest is not the field folder (nothing copied): $dest"
        $script:ExitCode = 1; return
    }

    # 4b. real run
    $run = & $ps -NoProfile -NonInteractive -ExecutionPolicy Bypass -File $deploy 2>&1 | ForEach-Object { "$_" }
    $runCode = $LASTEXITCODE
    $after = Get-ManifestVersion $destManifest
    if ($runCode -ne 0) { Write-Log "FAIL: deploy-field.ps1 exit $runCode (field now v$after): $(($run | Select-Object -Last 3) -join ' ')"; $script:ExitCode = 1; return }
    if ($after -ne $srcVer) { Write-Log "FAIL: deploy ran but field manifest is v$after (expected v$srcVer)"; $script:ExitCode = 1; return }
    Write-Log "DEPLOYED: Field folder is now v$srcVer"
}
catch {
    Write-Log "FAIL: $($_.Exception.Message)"
    $script:ExitCode = 1
}
finally {
    if ($lock) { $lock.Close() }
}
}

Invoke-AutoDeploy
exit $script:ExitCode
