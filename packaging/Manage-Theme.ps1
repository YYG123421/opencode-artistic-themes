#Requires -Version 5.1
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateSet('Install','Uninstall')][string]$Action,
    [string]$ConfigDirectory
)

$ErrorActionPreference = 'Stop'
$utf8 = [Text.UTF8Encoding]::new($false, $true)
$marker = '.opencode-artistic-theme.json'
$runtimeFiles = @('package.json', 'gui-experimental.cjs')

function Assert-LocalPath([string]$Path) {
    $resolved = [IO.Path]::GetFullPath($Path)
    if ($resolved -notmatch '^[a-zA-Z]:[\\/]') { throw 'A local drive is required.' }
    while ($resolved) {
        try {
            $attributes = [IO.File]::GetAttributes($resolved)
            if ($attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'A path component is a link. No changes made.' }
        } catch [IO.FileNotFoundException] {} catch [IO.DirectoryNotFoundException] {}
        $resolved = [IO.Path]::GetDirectoryName($resolved)
    }
}

function Read-Manifest([string]$Folder) {
    $file = Join-Path $Folder $marker
    Assert-LocalPath $file
    if (-not [IO.File]::Exists($file)) { throw 'An existing directory is not managed by this installer. Its contents were preserved.' }
    $data = [IO.File]::ReadAllText($file, $utf8) | ConvertFrom-Json
    if ($data.format -cne 'opencode-artistic-themes/v1' -or
        @('sakura-night-studio', 'obsidian-court-studio') -cnotcontains $data.package -or
        $data.version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid package receipt.' }
    foreach ($name in $runtimeFiles) {
        if ($data.sha256.$name -notmatch '^[a-fA-F0-9]{64}$') { throw 'Missing package digest.' }
    }
    return $data
}

function Confirm-Folder([string]$Folder) {
    Assert-LocalPath $Folder
    $receipt = Read-Manifest $Folder
    if ($receipt.package -cne $package) { throw 'The folder belongs to a different package.' }
    $items = @([IO.Directory]::EnumerateFileSystemEntries($Folder))
    if ($items.Count -ne 3) { throw 'Extra or missing files in the package. Your files were preserved.' }
    foreach ($name in $runtimeFiles) {
        $file = Join-Path $Folder $name
        Assert-LocalPath $file
        if (-not [IO.File]::Exists($file) -or
            (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $receipt.sha256.$name) {
            throw 'A package file was edited or is missing. Please preserve local changes before updating or uninstalling.'
        }
    }
    $identity = [IO.File]::ReadAllText((Join-Path $Folder 'package.json'), $utf8) | ConvertFrom-Json
    if ($identity.name -cne $package -or $identity.version -cne $receipt.version -or
        $identity.exports.'./gui-experimental' -cne './gui-experimental.cjs') { throw 'Package identity mismatch.' }
    return $receipt
}

function Clear-Package([string]$Folder) {
    # Remove individual known files only. Unknown contents prevent removal.
    [void](Confirm-Folder $Folder)
    foreach ($name in $runtimeFiles + $marker) { [IO.File]::Delete((Join-Path $Folder $name)) }
    [IO.Directory]::Delete($Folder, $false)
}

if (-not $ConfigDirectory) {
    $parent = $env:XDG_CONFIG_HOME
    if (-not $parent) { $parent = Join-Path $env:USERPROFILE '.config' }
    $ConfigDirectory = Join-Path $parent 'opencode'
}
$config = [IO.Path]::GetFullPath($ConfigDirectory)
$plugins = Join-Path $config 'plugins'
$payload = Join-Path $PSScriptRoot 'payload'
$new = Read-Manifest $payload
$package = $new.package
$target = Join-Path $plugins $package
# Keep staging outside the host's discovery path but on the same volume.
$previous = Join-Path $config ('.yyg-artistic-previous-' + $package)
$retired = Join-Path $config ('.yyg-artistic-retired-' + $package)
foreach ($path in $target, $previous, $retired) { Assert-LocalPath $path }
$sha = [Security.Cryptography.SHA256]::Create()
try { $key = [BitConverter]::ToString($sha.ComputeHash($utf8.GetBytes($target.ToUpperInvariant()))).Replace('-','') }
finally { $sha.Dispose() }
$lock = [Threading.Mutex]::new($false, ('Local\OpenCodeArtisticThemes-' + $key))
$locked = $false
$stage = $null
try {
    try { $locked = $lock.WaitOne(30000) } catch [Threading.AbandonedMutexException] { $locked = $true }
    if (-not $locked) { throw 'Another installation is still running. Try again shortly.' }
    if ([IO.Directory]::Exists($previous)) {
        [void](Confirm-Folder $previous)
        if ([IO.Directory]::Exists($target)) {
            [void](Confirm-Folder $target)
            Clear-Package $previous
        } else { [IO.Directory]::Move($previous, $target) }
    }
    if ([IO.Directory]::Exists($retired)) { Clear-Package $retired }
    if ([IO.File]::Exists($target)) { throw 'An unrelated file occupies the package path.' }
    $current = if ([IO.Directory]::Exists($target)) { Confirm-Folder $target }
    if ($Action -eq 'Uninstall') {
        if (-not $current) { Write-Output 'Already uninstalled.'; return }
        [IO.Directory]::Move($target, $retired)
        Clear-Package $retired
        Write-Output "Uninstalled $package."
        return
    }
    [void](Confirm-Folder $payload)
    if ($current -and $current.version -eq $new.version -and
        $current.sha256.'gui-experimental.cjs' -eq $new.sha256.'gui-experimental.cjs' -and
        $current.sha256.'package.json' -eq $new.sha256.'package.json') {
        Write-Output 'This version is already installed.'
        return
    }
    [void][IO.Directory]::CreateDirectory($plugins)
    $stage = Join-Path $config ('.yyg-artistic-stage-' + [guid]::NewGuid().ToString('N'))
    [void][IO.Directory]::CreateDirectory($stage)
    foreach ($name in $runtimeFiles + $marker) {
        [IO.File]::Copy((Join-Path $payload $name), (Join-Path $stage $name), $false)
    }
    [void](Confirm-Folder $stage)
    if ($current) { [IO.Directory]::Move($target, $previous) }
    try {
        [IO.Directory]::Move($stage, $target)
        $stage = $null
    } catch {
        if ($current -and -not [IO.Directory]::Exists($target)) { [IO.Directory]::Move($previous, $target) }
        throw
    }
    if ($current) { Clear-Package $previous }
    Write-Output "Installed $package $($new.version). Open Settings > Appearance > Theme."
} finally {
    try {
        if ($stage -and [IO.Directory]::Exists($stage)) {
            foreach ($name in $runtimeFiles + $marker) { [IO.File]::Delete((Join-Path $stage $name)) }
            [IO.Directory]::Delete($stage, $false)
        }
    } finally {
        if ($locked) { $lock.ReleaseMutex() }
        $lock.Dispose()
    }
}
