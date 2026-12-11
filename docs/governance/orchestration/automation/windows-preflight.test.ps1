$ErrorActionPreference = 'Stop'
foreach ($scriptName in @('install-pilot.ps1','register-startup.ps1')) {
 $tokens = $null
 $parseErrors = $null
 $null = [System.Management.Automation.Language.Parser]::ParseFile(
  (Join-Path $PSScriptRoot $scriptName), [ref]$tokens, [ref]$parseErrors)
 if ($parseErrors.Count) { throw ($parseErrors | Out-String) }
 Write-Output "PASS PowerShell parser: $scriptName"
}

$global:TharisPilotTest_nodeCalls = @()
$global:TharisPilotTest_authCalls = @()
$global:TharisPilotTest_registered = 0
$global:TharisPilotTest_loginExit = 0
$global:TharisPilotTest_testExit = 0
$global:LASTEXITCODE = 0
function gh {
 if (($args -join ' ') -ne 'auth status') { throw 'Unexpected gh command' }
 $global:TharisPilotTest_authCalls += 'gh'
 $global:LASTEXITCODE = 0
}
function codex {
 if (($args -join ' ') -ne 'login status') { throw 'Unexpected Codex command' }
 $global:TharisPilotTest_authCalls += 'codex'
 $global:LASTEXITCODE = $global:TharisPilotTest_loginExit
}
function node {
 if ($args[0] -ne '--test' -or $args -contains '--run-pilot') { throw 'Preflight attempted dispatch' }
 $global:TharisPilotTest_nodeCalls += ,@($args)
 $global:LASTEXITCODE = $global:TharisPilotTest_testExit
}
function New-ScheduledTaskAction {
 param($Execute,$Argument,$WorkingDirectory)
 if (!(Test-Path -LiteralPath $Execute) -or $WorkingDirectory -ne $PSScriptRoot -or
     $Argument -ne ('"' + (Join-Path $PSScriptRoot 'adapter.mjs') + '" --run-pilot --watch')) {
  throw 'Unexpected task action'
 }
 'action'
}
function New-ScheduledTaskTrigger {
 param([switch]$AtLogOn,$User)
 if (!$AtLogOn -or !$User) { throw 'Expected a user-specific logon trigger' }
 'trigger'
}
function New-ScheduledTaskPrincipal {
 param($UserId,$LogonType,$RunLevel)
 if ($UserId -ne [System.Security.Principal.WindowsIdentity]::GetCurrent().Name -or
     $LogonType -ne 'Interactive' -or $RunLevel -ne 'Limited') { throw 'Expected a limited interactive principal' }
 'principal'
}
function New-ScheduledTaskSettingsSet {
 param($MultipleInstances,$ExecutionTimeLimit)
 if ($MultipleInstances -ne 'IgnoreNew' -or $ExecutionTimeLimit -ne [TimeSpan]::Zero) {
  throw 'Unexpected task settings'
 }
 'settings'
}
function Register-ScheduledTask {
 param($TaskName,$Action,$Trigger,$Principal,$Settings,$ErrorAction)
 if ($TaskName -ne 'TharisAutomationPilot' -or
     @($Action,$Trigger,$Principal,$Settings) -join ',' -ne 'action,trigger,principal,settings') {
  throw 'Unexpected registration'
 }
 $global:TharisPilotTest_registered++
}

& (Join-Path $PSScriptRoot 'install-pilot.ps1')
$expected = @(Get-ChildItem -LiteralPath $PSScriptRoot -Filter *.test.mjs -File | ForEach-Object FullName)
$actual = @($global:TharisPilotTest_nodeCalls[0] | Select-Object -Skip 1)
if ($global:TharisPilotTest_nodeCalls.Count -ne 1 -or ($global:TharisPilotTest_authCalls -join ',') -ne 'gh,codex' -or
    (Compare-Object $expected $actual)) { throw 'Expected all suites and local auth checks only' }
Write-Output "PASS preflight runs all $($expected.Count) Node suites without dispatch"

& (Join-Path $PSScriptRoot 'register-startup.ps1')
if ($global:TharisPilotTest_registered -ne 1 -or $global:TharisPilotTest_nodeCalls.Count -ne 2) { throw 'Expected one simulated registration after preflight' }
Write-Output 'PASS simulated registration uses a limited interactive user and does not launch the task'

foreach ($failure in @('auth','tests')) {
 $global:TharisPilotTest_loginExit = [int]($failure -eq 'auth')
 $global:TharisPilotTest_testExit = [int]($failure -eq 'tests')
 $caught = $null
 try { & (Join-Path $PSScriptRoot 'register-startup.ps1') } catch { $caught = $_.Exception.Message }
 $expectedError = if ($failure -eq 'auth') { 'Codex authentication required' } else { 'Tests failed' }
 if ($caught -ne $expectedError -or $global:TharisPilotTest_registered -ne 1) { throw "Registration did not stop on $failure failure" }
 Write-Output "PASS registration stops on simulated $failure failure"
}
$global:LASTEXITCODE = 0
