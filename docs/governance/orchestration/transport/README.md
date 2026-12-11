# Deterministic transport

`syncOnce({ directory, reader })` from `transport.mjs` consumes one central queue
snapshot. `createGitHubReader({ token })` from `github.mjs` supplies the fixed
read-only adapter. Supply credentials from the local process and keep them out
of command arguments and output. Use a dedicated, private local directory.

The initial snapshot emits current task tuples. Each later change emits at most
one notification per repository, branch, task ID, state and evidence commit,
including across restarts. AUTO-PROBE-001 is excluded from notification delivery.
Only an evidence commit SHA paired with its allowlisted task repository is used
for GitHub retrieval. Descriptive fields and URLs in queue data are ignored.

`state.json` contains the last validated task projection and the durable inbox
and outbox journals. Pending outbox entries are replayed as inbox text files by
event ID. A process crash can leave `writer.lock`; confirm the process stopped
and inspect the journal before manually removing a stale lock. Deploy on a
local filesystem supporting exclusive creation and atomic same-directory rename.
Flushes cover file contents; sudden power loss and network filesystem semantics
were not validated.

Run offline from this directory with `node --test --test-reporter=tap transport.test.mjs`.
No runner or scheduler is installed. Activation and live GitHub adapter tests
remain subject to separate approval. Run in a separate process with network
egress restricted to GitHub; source restrictions do not enforce OS-level isolation.
