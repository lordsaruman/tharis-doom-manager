param([Parameter(Mandatory=$true)][string]$Parent)
$ErrorActionPreference = 'Stop'
$root = Join-Path ([IO.Path]::GetFullPath($Parent)) ('acl-fixture-' + [Guid]::NewGuid())
try {
    $owner = [Security.Principal.WindowsIdentity]::GetCurrent().User
    $acl = [Security.AccessControl.DirectorySecurity]::new()
    $acl.SetOwner($owner)
    $acl.SetAccessRuleProtection($true, $false)
    foreach ($sid in @($owner.Value, 'S-1-5-18', 'S-1-5-32-544')) {
        $principal = [Security.Principal.SecurityIdentifier]::new($sid)
        $rule = [Security.AccessControl.FileSystemAccessRule]::new($principal, 'FullControl',
            'ContainerInherit,ObjectInherit', 'None', 'Allow')
        $acl.AddAccessRule($rule)
    }
    [IO.Directory]::CreateDirectory($root, $acl) | Out-Null
    & node.exe --require (Join-Path $PSScriptRoot 'guard.cjs') (Join-Path $PSScriptRoot 'windows-fixture.mjs') $root
    exit $LASTEXITCODE
} catch {
    Write-Output 'WINDOWS_ACL_FIXTURE_BLOCKED'
    exit 1
}
