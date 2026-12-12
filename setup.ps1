$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
npm.cmd ci --ignore-scripts --no-fund --no-audit
if ($LASTEXITCODE) { throw 'Dependency install failed' }
node tools/build.mjs
if ($LASTEXITCODE) { throw 'Build failed' }
