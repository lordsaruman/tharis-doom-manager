$ErrorActionPreference = 'Stop'
foreach ($cmd in @('node','gh','codex')) { Get-Command $cmd -ErrorAction Stop | Out-Null }
gh auth status
if ($LASTEXITCODE -ne 0) { throw 'GitHub authentication required' }
Push-Location $PSScriptRoot
try {
 node --test adapter.test.mjs
 if ($LASTEXITCODE -ne 0) { throw 'Tests failed' }
 Write-Host 'Preflight passed. Queue remains disabled. Run node adapter.mjs --run-pilot for a single check.'
} finally { Pop-Location }
