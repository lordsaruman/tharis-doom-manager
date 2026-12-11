param([switch]$Remove)
$ErrorActionPreference='Stop'
$name='TharisAutomationPilot'
if ($Remove) { Unregister-ScheduledTask -TaskName $name -Confirm:$false; return }
$node=(Get-Command node -CommandType Application).Source
$script=Join-Path $PSScriptRoot 'adapter.mjs'
if (!(Test-Path $script)) { throw 'Adapter missing' }
& (Join-Path $PSScriptRoot 'install-pilot.ps1')
$action=New-ScheduledTaskAction -Execute $node -Argument ('"'+$script+'" --run-pilot --watch') -WorkingDirectory $PSScriptRoot
$user=[System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$trigger=New-ScheduledTaskTrigger -AtLogOn -User $user
$principal=New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
$settings=New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName $name -Action $action -Trigger $trigger -Principal $principal -Settings $settings -ErrorAction Stop
