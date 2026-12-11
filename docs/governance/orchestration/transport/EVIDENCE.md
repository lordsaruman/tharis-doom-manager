# TRANSPORT-001 offline execution evidence

Tested commit: c2623b1394af833f8e430d23a0f82b3586e1bb05
Node: v26.14.0
Command: node --test --test-reporter=tap transport.test.mjs
Exit code: 0

Tests used fixture responses and temporary local directories. No live network, model, subprocess or scheduler calls from the module. OS-level egress and power-loss durability were not tested.

SHA-256 of tested source files:
```text
06c537c6d9fa29d42533c6e0e5f6553ba611997ec66e84fea822c315b1c12db0  core.mjs
572397b59d0645f167b1d2ea9ecc481d94ebac52660bac2d71575f055a1d1020  github.mjs
a1a0d040fd60ea42087421f522699bbc4f69f3ae740d47d99a593057043126c1  transport.mjs
f76feb290067cd675b566e69282350308a7f723672ef9aa018e116907e9f95a4  transport.test.mjs
```

Exact TAP:
```text
TAP version 13
# Subtest: fixture-only end to end: changes, unchanged, evidence updates, dedup and restart
ok 1 - fixture-only end to end: changes, unchanged, evidence updates, dedup and restart
  ---
  duration_ms: 39.0809
  type: 'test'
  ...
# Subtest: exclusive writer and stale lock are respected
ok 2 - exclusive writer and stale lock are respected
  ---
  duration_ms: 12.103
  type: 'test'
  ...
# Subtest: malformed snapshot, read failure and evidence mismatch preserve the snapshot
ok 3 - malformed snapshot, read failure and evidence mismatch preserve the snapshot
  ---
  duration_ms: 16.1517
  type: 'test'
  ...
# Subtest: failed state replacement preserves prior snapshot and outbox replays after interruption
ok 4 - failed state replacement preserves prior snapshot and outbox replays after interruption
  ---
  duration_ms: 26.7513
  type: 'test'
  ...
# Subtest: forbidden destinations, methods and evidence references never reach the sender
ok 5 - forbidden destinations, methods and evidence references never reach the sender
  ---
  duration_ms: 0.3411
  type: 'test'
  ...
# Subtest: redirect and response size limit fail closed
ok 6 - redirect and response size limit fail closed
  ---
  duration_ms: 0.4302
  type: 'test'
  ...
# Subtest: production modules have only allowlisted static dependencies and no execution hooks
ok 7 - production modules have only allowlisted static dependencies and no execution hooks
  ---
  duration_ms: 1.1904
  type: 'test'
  ...
1..7
# tests 7
# suites 0
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 165.289
```
