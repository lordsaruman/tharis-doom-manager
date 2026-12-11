# Windows PowerShell 5.1. The report directory must already exist.
param([Parameter(Mandatory=$true)][string]$ReportDirectory)
$ErrorActionPreference = 'Stop'
if ($PSVersionTable.PSEdition -ne 'Desktop') { throw 'Use Windows PowerShell 5.1.' }
$output = (Get-Item -LiteralPath $ReportDirectory).FullName
Remove-Item Env:NODE_OPTIONS -ErrorAction SilentlyContinue
& node.exe --require (Join-Path $PSScriptRoot 'guard.cjs') (Join-Path $PSScriptRoot 'run.mjs') $output
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
$acl = & (Join-Path $PSScriptRoot 'TESTAR-ACL.ps1') -Parent $output
$status = $LASTEXITCODE
[IO.File]::WriteAllText((Join-Path $output 'WINDOWS-ACL.json'),
    ($acl -join "`n") + "`n", [Text.UTF8Encoding]::new($false))
exit $status
