#Requires -Version 5.1
[CmdletBinding()]
param([string]$Assets)

$ErrorActionPreference = 'Stop'
if (-not $Assets) { $Assets = Join-Path (Split-Path (Split-Path $PSScriptRoot)) 'release-assets' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$powershell = Join-Path $PSHOME 'powershell.exe'
if (-not [IO.File]::Exists($powershell)) { $powershell = Join-Path $PSHOME 'pwsh.exe' }
$prefix = [IO.Path]::GetFullPath([IO.Path]::GetTempPath()).TrimEnd('\') + '\'
$root = Join-Path $prefix ('artistic-theme-install-' + [guid]::NewGuid().ToString('N'))
$output = [IO.Path]::GetFullPath($Assets)
$text = [Text.UTF8Encoding]::new($false)
$ids = @('sakura-night-studio','obsidian-court-studio')
$zips = @('Sakura-Night-1.1.0-Windows.zip','Obsidian-Court-1.0.0-Windows.zip')
$config = Join-Path $root 'profile & sample (test)\opencode'
$plugins = Join-Path $config 'plugins'
$count = 0
$success = $false

function Check([bool]$Condition,[string]$Name) {
    if (-not $Condition) { throw "FAILED: $Name" }
    $script:count++
    Write-Output "PASS $Name"
}

function Run-Action([int]$Index,[string]$Action,[bool]$ExpectSuccess) {
    $scriptPath = Join-Path (Join-Path $root $ids[$Index]) 'Manage-Theme.ps1'
    $begin = [Diagnostics.ProcessStartInfo]::new()
    $begin.FileName = $powershell
    $begin.Arguments = "-NoProfile -NonInteractive -ExecutionPolicy Bypass -File `"$scriptPath`" -Action $Action -ConfigDirectory `"$config`""
    $begin.UseShellExecute = $false
    $begin.CreateNoWindow = $true
    $begin.RedirectStandardOutput = $true
    $begin.RedirectStandardError = $true
    $proc = [Diagnostics.Process]::Start($begin)
    if ($ExpectSuccess) { return $proc }
    try {
        $proc.WaitForExit()
        Check ($proc.ExitCode -ne 0) "$Action rejects unsafe package state"
    } finally { $proc.Dispose() }
}

function Finish-Action($Process,[string]$Label) {
    try {
        if (-not $Process.WaitForExit(45000)) { throw "Timed out: $Label" }
        if ($Process.ExitCode -ne 0) { throw "$Label failed: $($Process.StandardError.ReadToEnd())" }
        Check ($Process.ExitCode -eq 0) $Label
    } finally { $Process.Dispose() }
}

try {
    [void][IO.Directory]::CreateDirectory($root)
    for ($i=0; $i -lt $ids.Count; $i++) {
        $source = Join-Path $root $ids[$i]
        [IO.Compression.ZipFile]::ExtractToDirectory((Join-Path $output $zips[$i]), $source)
        foreach ($file in 'Install.cmd','Uninstall.cmd','Manage-Theme.ps1','START-HERE.txt','docs/install.md','LICENSE','ARTWORK-LICENSE.md','THIRD-PARTY-NOTICES.md','licenses/OpenCode-MIT.txt','licenses/CC-BY-4.0.txt') {
            Check ([IO.File]::Exists((Join-Path $source $file))) "ZIP $i contains $file"
        }
    }
    Finish-Action (Run-Action 0 Install $true) 'fresh install with no config file'
    Check (-not [IO.File]::Exists((Join-Path $config 'opencode.jsonc'))) 'no config file created'
    $other = Join-Path $plugins 'other-package'
    [void][IO.Directory]::CreateDirectory($other)
    $otherFile = Join-Path $other 'keep.txt'
    [IO.File]::WriteAllText($otherFile,'unrelated plugin sentinel',$text)
    $settings = Join-Path $config 'opencode.jsonc'
    [IO.File]::WriteAllText($settings,"{ // retain formatting and unrelated preferences`r`n  `"plugins`": [`"./plugins/other-package`",],`r`n  `"model`": `"example/fake`",`r`n}",$text)
    $oldSettings = (Get-FileHash -LiteralPath $settings).Hash
    $oldOther = (Get-FileHash -LiteralPath $otherFile).Hash
    Finish-Action (Run-Action 1 Install $true) 'second independent package installed'
    [string[]]$entries = @($ids | ForEach-Object {Join-Path (Join-Path $plugins $_) 'gui-experimental.cjs'})
    Check ([IO.File]::Exists($entries[0]) -and [IO.File]::Exists($entries[1])) 'both GUI entries exist'
    $oldSecond = (Get-FileHash -LiteralPath $entries[1]).Hash
    # Synthetic newer release fixture; real signed-in profiles are never used.
    $payload = Join-Path (Join-Path $root $ids[0]) 'payload'
    $manifestFile = Join-Path $payload 'package.json'
    $manifest = [IO.File]::ReadAllText($manifestFile,$text) | ConvertFrom-Json
    $manifest.version = '1.1.1'
    [IO.File]::WriteAllText($manifestFile,($manifest | ConvertTo-Json -Depth 5),$text)
    $code = Join-Path $payload 'gui-experimental.cjs'
    [IO.File]::AppendAllText($code,"`n// update fixture",$text)
    $receiptFile = Join-Path $payload '.opencode-artistic-theme.json'
    $receipt = [IO.File]::ReadAllText($receiptFile,$text) | ConvertFrom-Json
    $receipt.version = '1.1.1'
    foreach ($name in 'package.json','gui-experimental.cjs') {
        $receipt.sha256.$name = (Get-FileHash -LiteralPath (Join-Path $payload $name)).Hash
    }
    [IO.File]::WriteAllText($receiptFile,($receipt | ConvertTo-Json -Depth 4),$text)
    $left = Run-Action 0 Install $true
    $right = Run-Action 0 Install $true
    Finish-Action $left 'concurrent update (first process)'
    Finish-Action $right 'concurrent update (second process)'
    Check ((Get-FileHash -LiteralPath $entries[0]).Hash -eq $receipt.sha256.'gui-experimental.cjs') 'updated payload hash matches source'
    Check ((Get-FileHash -LiteralPath $entries[1]).Hash -eq $oldSecond) 'sibling theme untouched'
    [IO.File]::AppendAllText($entries[0],"`n// local edit",$text)
    $edit = (Get-FileHash -LiteralPath $entries[0]).Hash
    Run-Action 0 Install $false
    Run-Action 0 Uninstall $false
    Check ((Get-FileHash -LiteralPath $entries[0]).Hash -eq $edit) 'modified files survive install and uninstall'
    [IO.File]::Copy($code,$entries[0],$true)
    $extra = Join-Path (Split-Path $entries[0]) 'local-note.txt'
    [IO.File]::WriteAllText($extra,'preserve',$text)
    Run-Action 0 Uninstall $false
    Check ([IO.File]::Exists($extra)) 'extra file preserved'
    [IO.File]::Delete($extra)
    Finish-Action (Run-Action 0 Uninstall $true) 'uninstall only Sakura Night'
    Check (-not [IO.File]::Exists($entries[0]) -and (Get-FileHash -LiteralPath $entries[1]).Hash -eq $oldSecond) 'second theme survives independent uninstall'
    Finish-Action (Run-Action 0 Uninstall $true) 'idempotent uninstall'
    $collision = Split-Path $entries[0]
    [void][IO.Directory]::CreateDirectory($collision)
    [IO.File]::WriteAllText((Join-Path $collision 'existing.txt'),'preserve',$text)
    Run-Action 0 Install $false
    Check ([IO.File]::Exists((Join-Path $collision 'existing.txt'))) 'unmanaged folder preserved'
    Finish-Action (Run-Action 1 Uninstall $true) 'uninstall Obsidian Court'
    Check (-not [IO.Directory]::Exists((Split-Path $entries[1]))) 'second package removed'
    Check ((Get-FileHash -LiteralPath $otherFile).Hash -eq $oldOther) 'unrelated plugin identical'
    Check ((Get-FileHash -LiteralPath $settings).Hash -eq $oldSettings) 'model and plugin JSONC byte-identical'
    $success = $true
    Write-Output "$count installation checks passed."
} finally {
    if ($success) {
        $actual = [IO.Path]::GetFullPath($root)
        if ($actual.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase) -and [IO.Path]::GetFileName($actual) -match '^artistic-theme-install-[a-f0-9]{32}$') {
            Remove-Item -LiteralPath $actual -Recurse -Force
        }
    }
}
