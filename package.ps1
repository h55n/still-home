$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
node tools/build.mjs
if ($LASTEXITCODE) { throw 'Build failed' }
node tests/sim.mjs
if ($LASTEXITCODE) { throw 'Simulation test failed' }
$files = @('build','src','tests','tools','docs','screenshots','README.md','CHANGELOG.md','AGENTS.md','HANDOFF.md','ROADMAP.md','LICENSES.md','assets.json','package.json','package-lock.json','setup.ps1','package.ps1')
Compress-Archive -LiteralPath $files -DestinationPath 'Still-Home-0.1.0-visual.zip' -Force
Get-FileHash 'Still-Home-0.1.0-visual.zip'
