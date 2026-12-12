# Windows bridge update after independent review

This procedure updates the existing user checkout and leaves the installed Node,
GitHub CLI and Codex CLI in place. This change has offline evidence only.

1. Obtain the exact approved commit SHA from the independent GitHub review.
   Confirm the canonical queue has no claimed work or newly eligible jobs
   during the maintenance window. Preserve both blocked reservations. Confirm
   the existing service manager can identify the resident watcher and that
   its restart checks are clear. Coordinate the window through the queue.
2. In PowerShell, run the following with the reviewed SHA. A failed command is
   a stop condition. Preserve local edits and retain the previous SHA for
   rollback. Fetching and testing do not start the executor.

   ```powershell
   $root = Join-Path $env:LOCALAPPDATA 'TharisDoom\automation-service'
   $ref = 'refs/heads/codex/auto-service-patch-diagnostics'
   $approved = '<40-character SHA from independent review>'
   if ($approved -notmatch '^[0-9a-f]{40}$') { throw 'Expected exact reviewed SHA' }
   $dirty = git -C $root status --porcelain
   if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'Existing checkout must be clean' }
   $previous = git -C $root rev-parse HEAD
   if ($LASTEXITCODE -ne 0) { throw 'Could not identify installed version' }
   git -C $root -c fetch.recurseSubmodules=false fetch --no-tags origin $ref
   if ($LASTEXITCODE -ne 0) { throw 'Fetch failed' }
   $fetched = git -C $root rev-parse FETCH_HEAD
   if ($LASTEXITCODE -ne 0 -or $fetched -ne $approved) { throw 'Reviewed SHA differs' }
   git -C $root merge --ff-only $approved
   if ($LASTEXITCODE -ne 0) { throw 'Stop and reconcile checkout' }
   $dir = Join-Path $root 'docs\governance\orchestration\automation'
   node --check (Join-Path $dir 'auto-service.mjs')
   if ($LASTEXITCODE -ne 0) { throw 'Syntax check failed' }
   node --test (Join-Path $dir 'auto-service-paths.test.mjs')
   if ($LASTEXITCODE -ne 0) { throw 'Offline tests failed' }
   ```

3. After separate authorization to restart, verify the same queue maintenance
   conditions and run the existing `node "$dir\service-manager.mjs" --repair`.
   Use its PID and claim checks. Do not bypass a refusal, kill an unverified
   process, delete a queue reservation or run two watchers. If the update or
   restart fails, keep the service stopped as applicable and reconcile using
   the retained SHA and clean checkout before any further restart.
4. Verify the watcher PID and a new sanitized startup entry. This shows only
   startup. End-to-end validation requires a new individually authorized
   isolated task with a proven included-plan-only billing safeguard, one
   invocation, verified commit and GitHub `review` transition with the lock
   released. Never reuse either blocked task. Only after that validation,
   prepare the library-save handoff under its then-current authorization.

## Diagnosing a rejected patch

The queue preserves `errorCode: invalid_patch` and adds a fixed
`patchReason`: `empty_change`, `untracked_directory`, `unexpected_path`,
`invalid_file_type`, or `unsupported_status`. The reason contains no path,
prompt, patch text, stderr or credentials. Failed validations keep the lock
and do not retry. Changed HEAD, oversize output or a missing expected marker
retain their separate existing error codes.

Examples covered offline include no pending edits, exact allowlist mismatch,
an untracked directory summary, links or missing files, malformed porcelain,
copy/rename records and rejected Git status. The historical workspaces were
deleted after rejection; the previous invocations cannot be attributed to any
one category from the records available.
