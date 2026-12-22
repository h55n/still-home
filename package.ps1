$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
node tools/build.mjs
if ($LASTEXITCODE) { throw 'Build failed' }
npm test
if ($LASTEXITCODE) { throw 'Simulation test failed' }
$files = @('build','src','tests','tools','docs','README.md','CHANGELOG.md','AGENTS.md','HANDOFF.md','ROADMAP.md','LICENSES.md','assets.json','package.json','package-lock.json','setup.ps1','package.ps1')
$bundle = 'Still-Home-Alder-Vale.zip'
Compress-Archive -LiteralPath $files -DestinationPath $bundle -Force
$archive = [System.IO.Compression.ZipFile]::Open((Join-Path $PSScriptRoot $bundle), 'Update')
try {
  $evidence = 'screenshots/gates','screenshots/v5','screenshots/play' | Where-Object { Test-Path -LiteralPath $_ -PathType Container }
  foreach ($shot in ($evidence | ForEach-Object { Get-ChildItem -LiteralPath $_ -Recurse -File })) {
    $name = [IO.Path]::GetRelativePath($PSScriptRoot,$shot.FullName).Replace('\','/')
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$shot.FullName,$name)
  }
} finally { $archive.Dispose() }
Get-FileHash $bundle
