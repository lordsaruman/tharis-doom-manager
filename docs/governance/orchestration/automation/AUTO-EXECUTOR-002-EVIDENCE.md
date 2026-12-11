# AUTO-EXECUTOR-002 - execution evidence

Tested commit: 02f04182ab1d9c1291ba0020d443090fa5535d49
Node: v26.14.0
Command: node --test --test-reporter=tap (all four *.test.mjs suites)
Node exit code: 0

```text
TAP version 13
# Subtest: disabled queue performs reads only
ok 1 - disabled queue performs reads only
  ---
  duration_ms: 0.8853
  type: 'test'
  ...
# Subtest: CAS sends SHA and isolated branch
ok 2 - CAS sends SHA and isolated branch
  ---
  duration_ms: 0.1661
  type: 'test'
  ...
# Subtest: 409 is conflict
ok 3 - 409 is conflict
  ---
  duration_ms: 0.1631
  type: 'test'
  ...
# Subtest: probe uses isolated cwd and read-only sandbox
ok 4 - probe uses isolated cwd and read-only sandbox
  ---
  duration_ms: 2.8145
  type: 'test'
  ...
# Subtest: wrong or missing final answer fails
ok 5 - wrong or missing final answer fails
  ---
  duration_ms: 6.4621
  type: 'test'
  ...
# Subtest: dispatch and publish once
ok 6 - dispatch and publish once
  ---
  duration_ms: 1.8238
  type: 'test'
  ...
# Subtest: concurrent claim
ok 7 - concurrent claim
  ---
  duration_ms: 0.6372
  type: 'test'
  ...
# Subtest: failed probe retains lock
ok 8 - failed probe retains lock
  ---
  duration_ms: 0.1973
  type: 'test'
  ...
# Subtest: ambiguous CAS during claim does not retry or release the reservation
ok 9 - ambiguous CAS during claim does not retry or release the reservation
  ---
  duration_ms: 0.3983
  type: 'test'
  ...
# Subtest: ambiguous CAS during completion does not retry or release the reservation
ok 10 - ambiguous CAS during completion does not retry or release the reservation
  ---
  duration_ms: 0.1818
  type: 'test'
  ...
# Subtest: stale reservation before probe cannot advance queue
ok 11 - stale reservation before probe cannot advance queue
  ---
  duration_ms: 0.1535
  type: 'test'
  ...
# Subtest: stale reservation after probe cannot advance queue
ok 12 - stale reservation after probe cannot advance queue
  ---
  duration_ms: 0.1135
  type: 'test'
  ...
# Subtest: exit zero without verified response retains lock
ok 13 - exit zero without verified response retains lock
  ---
  duration_ms: 0.1471
  type: 'test'
  ...
# Subtest: failed publication retries without rerunning Codex
ok 14 - failed publication retries without rerunning Codex
  ---
  duration_ms: 0.7997
  type: 'test'
  ...
# Subtest: existing PR reused
ok 15 - existing PR reused
  ---
  duration_ms: 0.2106
  type: 'test'
  ...
# Subtest: disabled queue does not publish
ok 16 - disabled queue does not publish
  ---
  duration_ms: 0.0795
  type: 'test'
  ...
# Subtest: watch recovers an ambiguous publication by reusing the open PR without rerunning Codex
ok 17 - watch recovers an ambiguous publication by reusing the open PR without rerunning Codex
  ---
  duration_ms: 2.5358
  type: 'test'
  ...
# Subtest: eligible isolated task
ok 18 - eligible isolated task
  ---
  duration_ms: 0.8195
  type: 'test'
  ...
# Subtest: disabled, unapproved, stale, locked, protected and dependencies fail closed
ok 19 - disabled, unapproved, stale, locked, protected and dependencies fail closed
  ---
  duration_ms: 0.1434
  type: 'test'
  ...
1..19
# tests 19
# suites 0
# pass 19
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 124.7256
```

Command: powershell -NoProfile -ExecutionPolicy Bypass -File .\windows-preflight.test.ps1
PowerShell exit code: 0

```text
PASS PowerShell parser: install-pilot.ps1
PASS PowerShell parser: register-startup.ps1
Preflight complete. Use -Start for foreground polling after pilot authorization.
PASS preflight runs all 4 Node suites without dispatch
Preflight complete. Use -Start for foreground polling after pilot authorization.
PASS simulated registration uses a limited interactive user and does not launch the task
PASS registration stops on simulated auth failure
PASS registration stops on simulated tests failure
```
