# AUTO-PROBE-001 — simulated end-to-end regression
2026-12-11. Independent ChatGPT validation. Node v22.16.0, Linux isolated /tmp/tharis-e2e. Command: node --test e2e.test.mjs. Exit 0.
Exact Git blob hashes verified locally against fetched GitHub sources:
adapter.mjs 014b93df92347f01d3475cffecc508b8f6ee5a8d
executor.mjs f9e5646269976e262e30195472e53e1c09f14e61
select.mjs 2f00f73a688553459a5f06c491918e9f63c7e8c4

All external subprocesses injected through adapter(exec); no real gh, Codex, model API, or PR calls in tests. In-memory queue and CAS; real temporary output file and cleanup. TAP summary:
ok 1 - disabled queue: no probe or publication (2.358808 ms)
ok 2 - blocked task: no probe or publication (0.517956 ms)
ok 3 - full simulated success, evidence, cleanup, PR reuse (4.592347 ms)
ok 4 - invalid response retains reservation and blocks publication (1.101562 ms)
ok 5 - publication retry does not rerun probe (1.230165 ms)
ok 6 - concurrent pollers reserve once (1.998517 ms)
ok 7 - ambiguous evidence CAS preserves lock and prevents rerun (1.847961 ms)
1..7
tests 7; pass 7; fail 0; cancelled 0; skipped 0; todo 0; duration_ms 127.278897.

Scope: seven new integration tests, not a rerun of the previous 19. Publication retry tested across two poll invocations, not continuous watch. Simulated success does not prove live billing safeguards, authenticated dispatch, actual PR publication or automatic ChatGPT return. Test harness created for independent review; no functional code changes. AUTO-PROBE-001 remains blocked; no paid credit use authorized.