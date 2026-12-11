# TRANSPORT-001 offline execution evidence

Tested commit: c2623b1394af833f8e430d23a0f82b3586e1bb05
Node: v26.14.0
Command: node --test --test-reporter=tap transport.test.mjs
Exit code: 0

Tests used fixture responses and temporary local directories. No live network, model, subprocess or scheduler calls from the module. OS-level egress and power-loss durability were not tested.

SHA-256 of raw Git blob bytes at the tested commit (`git cat-file blob <commit>:<path>`):
```text
91b8fbed12d0ad2279089857d6283af2784533002c0cb1c6debc772c6f3e8d10  core.mjs
d3155a3d7962ceea5d1a69f079f60d951ad51070c2bee7ed549bda9fcb2bae49  github.mjs
5a07d720044b65852400e919086e58deba753234c0bfde7bd1e0b02dbde9e8cc  transport.mjs
5f69f0de9c4c9cb55cc3d880ebdd9a4276f698b5f3476384f575b106dae77de8  transport.test.mjs
```

The original report hashed the Windows working-tree files. All four had LF line endings except for a single final CRLF. Git stored LF throughout. Replacing only the final LF in each committed blob with CRLF reproduced all four previously published digests and matched the Windows files byte for byte. The table above uses committed bytes. The original test run and TAP below are preserved.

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
