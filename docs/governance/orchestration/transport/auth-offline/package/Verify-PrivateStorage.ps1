param([Parameter(Mandatory=$true)][string]$Directory)
$ErrorActionPreference = 'Stop'
try {
    $full = [IO.Path]::GetFullPath($Directory)
    if ($full -cne $Directory -or $full -notmatch '^[A-Za-z]:\\[^:]+$') { throw 'path' }
    $sidType = [Security.Principal.SecurityIdentifier]
    $user = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    $private = @($user, 'S-1-5-18', 'S-1-5-32-544')
    $trusted = $private + 'S-1-5-80-956008885-3418522649-1831038044-1853292631-2271478464'
    # Include generic write/all, delete, delete-child, change permissions and take ownership.
    $replaceRights = [long]0x500D0040
    $fingerprint = [Collections.Generic.List[string]]::new()

    function Check-Item($item, [bool]$isPrivate, [bool]$isRoot) {
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'reparse' }
        $acl = Get-Acl -LiteralPath $item.FullName
        $owner = $acl.GetOwner($sidType).Value
        $rules = @($acl.GetAccessRules($true, $true, $sidType))
        if ($rules.Count -eq 0 -or -not $acl.AreAccessRulesCanonical) { throw 'acl' }
        if ($isPrivate) {
            if ($owner -ne $user -or ($isRoot -and -not $acl.AreAccessRulesProtected)) { throw 'owner or inheritance' }
            foreach ($rule in $rules) {
                if ($private -notcontains $rule.IdentityReference.Value -or
                    $rule.AccessControlType -ne [Security.AccessControl.AccessControlType]::Allow) { throw 'private ACL' }
            }
        } else {
            if ($trusted -notcontains $owner) { throw 'ancestor owner' }
            foreach ($rule in $rules) {
                if ($trusted -notcontains $rule.IdentityReference.Value -and
                    $rule.AccessControlType -eq [Security.AccessControl.AccessControlType]::Allow -and
                    -not ($rule.PropagationFlags -band [Security.AccessControl.PropagationFlags]::InheritOnly) -and
                    ([long]$rule.FileSystemRights -band $replaceRights)) { throw 'ancestor ACL' }
            }
        }
        if (-not $isPrivate -or $isRoot) {
            $fingerprint.Add($item.FullName + '|' + $acl.GetSecurityDescriptorSddlForm('Owner,Access'))
        }
    }

    $chain = [Collections.Generic.Stack[string]]::new()
    for ($part = [IO.DirectoryInfo]::new($full); $null -ne $part; $part = $part.Parent) {
        $chain.Push($part.FullName)
    }
    while ($chain.Count -gt 0) {
        $item = Get-Item -LiteralPath $chain.Pop() -Force
        if (-not $item.PSIsContainer) { throw 'directory' }
        $isRoot = $chain.Count -eq 0
        Check-Item $item $isRoot $isRoot
    }
    $pending = [Collections.Generic.Stack[string]]::new()
    $pending.Push($full)
    while ($pending.Count -gt 0) {
        foreach ($child in Get-ChildItem -LiteralPath $pending.Pop() -Force) {
            Check-Item $child $true $false
            if ($child.PSIsContainer) { $pending.Push($child.FullName) }
        }
    }
    $hash = [Security.Cryptography.SHA256]::Create()
    try {
        $bytes = [Text.Encoding]::UTF8.GetBytes(($fingerprint -join "`n"))
        [BitConverter]::ToString($hash.ComputeHash($bytes)).Replace('-', '').ToLowerInvariant()
    } finally { $hash.Dispose() }
} catch {
    [Console]::Error.WriteLine('TRANSPORT_STORAGE_DENIED')
    exit 1
}
