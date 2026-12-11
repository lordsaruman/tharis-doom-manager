$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$env:NODE_OPTIONS = ''
# Private disposable directory: current user, SYSTEM, Administrators only.
$root = Join-Path $env:LOCALAPPDATA ('TharisDoom-preflight-' + [guid]::NewGuid().ToString())
try {
 New-Item -ItemType Directory -Path $root | Out-Null
 $sid = [System.Security.Principal.WindowsIdentity]::GetCurrent().User
 $acl = New-Object System.Security.AccessControl.DirectorySecurity
 $acl.SetOwner($sid)
 $acl.SetAccessRuleProtection($true,$false)
 foreach ($s in @($sid.Value,'S-1-5-18','S-1-5-32-544')) {
  $id = New-Object System.Security.Principal.SecurityIdentifier($s)
  $rule = New-Object System.Security.AccessControl.FileSystemAccessRule($id,'FullControl','ContainerInherit,ObjectInherit','None','Allow')
  $acl.AddAccessRule($rule)
 }
 Set-Acl -LiteralPath $root -AclObject $acl
 $actual = Get-Acl -LiteralPath $root
 $allowed = @($sid.Value,'S-1-5-18','S-1-5-32-544')
 if (!$actual.AreAccessRulesProtected -or $actual.GetOwner([System.Security.Principal.SecurityIdentifier]).Value -ne $sid.Value) { throw 'ACL' }
 foreach ($r in $actual.GetAccessRules($true,$true,[System.Security.Principal.SecurityIdentifier])) { if ($r.IsInherited -or $allowed -notcontains $r.IdentityReference.Value -or $r.AccessControlType -ne 'Allow') { throw 'ACL' } }
 $env:THARIS_ACL_TEST = 'passed'
 & node.exe .\run.mjs
 $code = $LASTEXITCODE
} catch { Write-Output 'PRE-FLIGHT BLOCKED: ACL or local execution'; $code=1 }
finally { if (Test-Path -LiteralPath $root) { Remove-Item -LiteralPath $root -Recurse -Force }; Remove-Item Env:THARIS_ACL_TEST -ErrorAction SilentlyContinue }
exit $code
