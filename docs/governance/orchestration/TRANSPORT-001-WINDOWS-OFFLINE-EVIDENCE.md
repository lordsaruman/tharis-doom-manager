# TRANSPORT-001 Windows offline candidate validation
User-provided REPORT.json and TAP.txt: mode offline-fixtures, Node v26.14.0, win32, exitCode 0, passed13 true, manifestVerified true, networkGuard Node HTTP/HTTPS/net/TLS/fetch, liveNetworkAuthorized false. No independent Windows execution by ChatGPT.
## TAP results (transcribed)
| Test | Result | ms |
|---|---|---:|
| original rejects current queue projection | ok | 1.8186 |
| candidate accepts explicit review branch | ok | 0.2395 |
| unrelated branch rejected | ok | 0.4195 |
| wrong repository rejected | ok | 0.1039 |
| duplicate target rejected | ok | 0.384 |
| offline local sync and dedup | ok | 63944.9928 |
| fixture-only end to end: changes, unchanged, evidence updates, dedup and restart | ok | 63846.1276 |
| exclusive writer and stale lock are respected | ok | 57.6454 |
| malformed snapshot, read failure and evidence mismatch preserve the snapshot | ok | 49.5854 |
| failed state replacement preserves prior snapshot and outbox replays after interruption | ok | 76.4553 |
| forbidden destinations, methods and evidence references never reach the sender | ok | 0.4549 |
| redirect and response size limit fail closed | ok | 1.8976 |
| production modules have only allowlisted static dependencies and no execution hooks | ok | 1.635 |
Total 13 passed, 0 failed/cancelled/skipped/todo, 64117.7493 ms.
## Performance investigation
Static review of committed transport.mjs blob de931d55b631bd3a7f8fd91fcdff1eda1413b5f4: atomicReplace awaits open, writeFile, file.sync, close, rename, unlink cleanup. Each notification is serialized and flushed separately, plus two state replacements per changed snapshot. Retry waits are 100 and 200 ms per failed operation, not a direct explanation for 64 seconds on successful fixtures. Two slow test durations sum to more than total suite duration, confirming overlap. Likely contributors include concurrent filesystem flushes, storage latency or endpoint scanning; none established. Node version and environment differ. Do not disable antivirus or remove durability guarantees.
Next offline diagnostic: run node --test --test-concurrency=1 --test-reporter=tap transport.test.mjs review.test.mjs with the existing network guard preloaded; compare with original parallel run. Instrument each atomicReplace phase using performance.now, report counts and aggregate/max timings, no file content or private paths. Compare fresh local directories on same disk; retain fsync. Separate profiling from acceptance.
## Integration preparation
Candidate validated on Linux and Windows, not yet committed to functional branch. Apply only the reviewed reservation predicate from TRANSPORT-001-WINDOWS-PARTIAL-REVIEW.md, retain unique repo/branch checks, require evidence branch and valid commit for alternate review branch; add six regression tests and retain seven original tests. Reconcile policy for review locks, verify HEAD and exclusive CAS reservation before code changes, publish actual source hashes and TAP; independent review and human approval before activation. No Codex invocation authorized in this step. No new module network calls or scheduler. Central queue remains disabled, isolated probe blocked. No functional changes or reservation changes made.
