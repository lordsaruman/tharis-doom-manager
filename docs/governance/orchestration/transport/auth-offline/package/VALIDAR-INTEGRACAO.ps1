$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$env:NODE_OPTIONS=''
$root=Join-Path $env:LOCALAPPDATA 'TharisDoom\transport-operational-v1'
$sid=[System.Security.Principal.WindowsIdentity]::GetCurrent().User
$allowed=@($sid.Value,'S-1-5-18','S-1-5-32-544')
function Check-Private($p) {
 $item=Get-Item -LiteralPath $p -Force
 if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {throw 'reparse'}
 $a=Get-Acl -LiteralPath $p
 if ($a.GetOwner([System.Security.Principal.SecurityIdentifier]).Value -ne $sid.Value) {throw 'owner'}
 $rules=@($a.GetAccessRules($true,$true,[System.Security.Principal.SecurityIdentifier]))
 if ($rules.Count -eq 0) {throw 'empty ACL'}
 foreach($r in $rules){if($allowed -notcontains $r.IdentityReference.Value -or $r.AccessControlType -ne 'Allow'){throw 'ACL'}}
}
try {
 if (!(Test-Path -LiteralPath $root)) {
  New-Item -ItemType Directory -Path $root | Out-Null
  $acl=New-Object System.Security.AccessControl.DirectorySecurity
  $acl.SetOwner($sid);$acl.SetAccessRuleProtection($true,$false)
  foreach($s in $allowed){$id=New-Object System.Security.Principal.SecurityIdentifier($s);$rule=New-Object System.Security.AccessControl.FileSystemAccessRule($id,'FullControl','ContainerInherit,ObjectInherit','None','Allow');$acl.AddAccessRule($rule)}
  Set-Acl -LiteralPath $root -AclObject $acl
 }
 Check-Private $root
 if (!(Get-Acl -LiteralPath $root).AreAccessRulesProtected){throw 'inheritance'}
 foreach($item in Get-ChildItem -LiteralPath $root -Force -Recurse){Check-Private $item.FullName}
 $env:THARIS_ACL_TEST='passed'
 & node.exe .\run.mjs
 exit $LASTEXITCODE
} catch {Write-Output 'INTEGRATION BLOCKED: local ACL or execution';exit 1}
finally {Remove-Item Env:THARIS_ACL_TEST -ErrorAction SilentlyContinue}
