#Requires -Version 5.1
[CmdletBinding()]
param([string]$OutputDirectory)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
$repo = Split-Path $PSScriptRoot
if (-not $OutputDirectory) { $OutputDirectory = Join-Path $repo 'release-assets' }
$output = [IO.Path]::GetFullPath($OutputDirectory)
[void][IO.Directory]::CreateDirectory($output)
$utf8 = [Text.UTF8Encoding]::new($false)
$fixedTime = [DateTimeOffset]::new(2000,1,1,0,0,0,[TimeSpan]::Zero)

function Add-Bytes($Archive, [string]$Name, [byte[]]$Bytes) {
    $entry = $Archive.CreateEntry($Name, [IO.Compression.CompressionLevel]::Optimal)
    $entry.LastWriteTime = $fixedTime
    $stream = $entry.Open()
    try { $stream.Write($Bytes, 0, $Bytes.Length) } finally { $stream.Dispose() }
}

function Move-Complete([string]$From, [string]$To) {
    if ([IO.File]::Exists($To)) {
        [IO.File]::Replace($From, $To, [Management.Automation.Language.NullString]::Value)
    } else { [IO.File]::Move($From, $To) }
}

function Add-TextFile($Archive, [string]$Name, [string]$RelativePath) {
    $content = [IO.File]::ReadAllText((Join-Path $repo $RelativePath), $utf8).Replace("`r`n","`n")
    if ($Name -eq 'docs/install.md') {
        # The public repository README links to a gallery. In the smaller binary
        # ZIP, point the guide's footer to the local quick-start instead.
        $content = [regex]::Replace($content, '(?m)^\[[^\r\n]+\]\(\.\./README\.md\)[^\r\n]*$', '[Package quick start](../START-HERE.txt)')
    }
    if ($Name.EndsWith('.ps1') -or $Name -eq 'START-HERE.txt') { $content = $content.Replace("`n","`r`n") }
    Add-Bytes $Archive $Name ($utf8.GetBytes($content))
}

$manifest = [Collections.Generic.List[string]]::new()
foreach ($theme in @('sakura-night','obsidian-court')) {
    $folder = Join-Path (Join-Path $repo 'themes') $theme
    $json = [IO.File]::ReadAllText((Join-Path $folder 'package.json'), $utf8) | ConvertFrom-Json
    if ($json.name -cne ($theme + '-studio') -or $json.version -notmatch '^\d+\.\d+\.\d+$' -or
        $json.exports.'./gui-experimental' -cne './gui-experimental.cjs') { throw 'Unexpected GUI plugin identity.' }
    $prettyName = if ($theme -eq 'sakura-night') { 'Sakura-Night' } else { 'Obsidian-Court' }
    $filename = "$prettyName-$($json.version)-Windows.zip"
    $temporary = Join-Path $output ('.pack-' + [guid]::NewGuid().ToString('N') + '.tmp')
    try {
        $file = [IO.File]::Open($temporary, 'CreateNew', 'ReadWrite', 'None')
        try {
            $archive = [IO.Compression.ZipArchive]::new($file, [IO.Compression.ZipArchiveMode]::Create, $true, $utf8)
            try {
                foreach ($action in 'Install','Uninstall') {
                    $wrapper = [IO.File]::ReadAllText((Join-Path $repo 'packaging/launcher.cmd'), $utf8)
                    $wrapper = $wrapper.Replace('@ACTION@', $action).Replace("`r`n","`n").Replace("`n","`r`n")
                    Add-Bytes $archive ($action + '.cmd') ([Text.Encoding]::ASCII.GetBytes($wrapper))
                }
                Add-TextFile $archive 'Manage-Theme.ps1' 'packaging/Manage-Theme.ps1'
                $hashes = [ordered]@{}
                foreach ($name in 'package.json','gui-experimental.cjs') {
                    $bytes = [IO.File]::ReadAllBytes((Join-Path $folder $name))
                    $sha = [Security.Cryptography.SHA256]::Create()
                    try { $hashes[$name] = [BitConverter]::ToString($sha.ComputeHash($bytes)).Replace('-','').ToLowerInvariant() }
                    finally { $sha.Dispose() }
                    Add-Bytes $archive ('payload/' + $name) $bytes
                }
                $receipt = [ordered]@{ format='opencode-artistic-themes/v1'; package=$json.name; version=$json.version; sha256=$hashes }
                Add-Bytes $archive 'payload/.opencode-artistic-theme.json' ($utf8.GetBytes(($receipt | ConvertTo-Json -Depth 3) + "`n"))
                foreach ($name in 'LICENSE','ARTWORK-LICENSE.md','THIRD-PARTY-NOTICES.md','licenses/OpenCode-MIT.txt','licenses/CC-BY-4.0.txt','docs/install.md') {
                    Add-TextFile $archive $name $name
                }
                Add-TextFile $archive 'START-HERE.txt' 'packaging/START-HERE.txt'
            } finally { $archive.Dispose() }
        } finally { $file.Dispose() }
        Move-Complete $temporary (Join-Path $output $filename)
        $digest = (Get-FileHash -LiteralPath (Join-Path $output $filename) -Algorithm SHA256).Hash.ToLowerInvariant()
        $manifest.Add("$digest  $filename")
        Write-Output $filename
    } finally { if ([IO.File]::Exists($temporary)) { [IO.File]::Delete($temporary) } }
}
$tempSum = Join-Path $output ('.pack-' + [guid]::NewGuid().ToString('N') + '.tmp')
try {
    [IO.File]::WriteAllText($tempSum, (($manifest -join "`n") + "`n"), $utf8)
    Move-Complete $tempSum (Join-Path $output 'SHA256SUMS.txt')
} finally { if ([IO.File]::Exists($tempSum)) { [IO.File]::Delete($tempSum) } }
