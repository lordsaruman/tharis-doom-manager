param([switch]$Start)
$ErrorActionPreference = 'Stop'
foreach ($cmd in @('node','gh','codex')) { Get-Command $cmd -ErrorAction Stop | Out-Null }
gh auth status
if ($LASTEXITCODE -ne 0) { throw 'GitHub authentication required' }
codex login status
if ($LASTEXITCODE -ne 0) { throw 'Codex authentication required' }
Push-Location $PSScriptRoot
try {
 node --test select.test.mjs executor.test.mjs adapter.test.mjs
 if ($LASTEXITCODE -ne 0) { throw 'Tests failed' }
 node adapter.mjs --run-pilot
 if ($LASTEXITCODE -ne 0) { throw 'Pilot check failed' }
 if ($Start) { node adapter.mjs --run-pilot --watch; if ($LASTEXITCODE -ne 0) { throw 'Executor stopped' } }
 else { Write-Host 'Preflight complete. Use -Start for foreground polling after pilot authorization.' }
} finally { Pop-Location }
