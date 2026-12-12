# Offline bridge patch diagnostics evidence

Tested commit: 477d07302f2cdb9b5da58a9d02b987bc582a21ee
Node: v26.14.0
Command: node --test --test-reporter=tap auto-service-paths.test.mjs
Exit code: 0

Windows host; temporary Git fixtures only. Syntax check passed. The directory junction test passed, and the file symlink test was skipped because the Windows profile could not create a file symlink. An earlier sandbox run refused junction creation; the final run used the Windows host profile. No Codex CLI, live watcher, network adapter, or blocked job was executed. No real automation end-to-end result is claimed.

Exact TAP:
```text
TAP version 13
# Subtest: empty repository has no changes
ok 1 - empty repository has no changes
  ---
  duration_ms: 245.2143
  type: 'test'
  ...
# Subtest: nested untracked file reports its full allowlist path
ok 2 - nested untracked file reports its full allowlist path
  ---
  duration_ms: 190.2048
  type: 'test'
  ...
# Subtest: multiple new files are never collapsed to a directory
ok 3 - multiple new files are never collapsed to a directory
  ---
  duration_ms: 230.0016
  type: 'test'
  ...
# Subtest: modified tracked file and new nested file are enumerated
ok 4 - modified tracked file and new nested file are enumerated
  ---
  duration_ms: 315.0928
  type: 'test'
  ...
# Subtest: space-containing filenames keep exact path with NUL encoding
ok 5 - space-containing filenames keep exact path with NUL encoding
  ---
  duration_ms: 186.5909
  type: 'test'
  ...
# Subtest: renames are rejected and cannot supply an extra path record
ok 6 - renames are rejected and cannot supply an extra path record
  ---
  duration_ms: 345.2148
  type: 'test'
  ...
# Subtest: deletion is rejected instead of reaching git add
ok 7 - deletion is rejected instead of reaching git add
  ---
  duration_ms: 307.3982
  type: 'test'
  ...
# Subtest: symlink is rejected as not a regular file
ok 8 - symlink is rejected as not a regular file # SKIP OS disallows creating symbolic links
  ---
  duration_ms: 137.7485
  type: 'test'
  ...
# Subtest: a collapsed untracked directory receives its own diagnostic
ok 9 - a collapsed untracked directory receives its own diagnostic
  ---
  duration_ms: 0.1511
  type: 'test'
  ...
# Subtest: malformed, duplicate, conflicted and copied status fail closed
ok 10 - malformed, duplicate, conflicted and copied status fail closed
  ---
  duration_ms: 0.1907
  type: 'test'
  ...
# Subtest: directory and vanished file are rejected as invalid file types
ok 11 - directory and vanished file are rejected as invalid file types
  ---
  duration_ms: 139.0746
  type: 'test'
  ...
# Subtest: a directory junction or directory symlink cannot be traversed
ok 12 - a directory junction or directory symlink cannot be traversed
  ---
  duration_ms: 138.4869
  type: 'test'
  ...
# Subtest: Git status failure emits only a fixed category
ok 13 - Git status failure emits only a fixed category
  ---
  duration_ms: 178.5034
  type: 'test'
  ...
# Subtest: GitHub evidence contains only allowlisted failure codes and reasons
ok 14 - GitHub evidence contains only allowlisted failure codes and reasons
  ---
  duration_ms: 0.215
  type: 'test'
  ...
1..14
# tests 14
# suites 0
# pass 13
# fail 0
# cancelled 0
# skipped 1
# todo 0
# duration_ms 2477.5689
```
