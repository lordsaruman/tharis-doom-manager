# Windows partial validation and offline regression
User screenshot: Windows PowerShell 5.1, Node v26.14.0, win32, requests=1, HTTP 200, simulatedEvidenceReads=0, notifications=null, success=false, failedStage=single-read. Four reported hashes match corrected EVIDENCE.md. Screenshot is user-provided evidence, not independently executed Windows test.
Current queue blob 61495532029c9250d4ecdec11455436162cd7574: CIN-01 state review, task branch preview/abertura-cinematografica, lock branch codex/cin-01-dragon-review, evidence.branch equals lock branch and evidence.commit 80227d7d0833e70c357dd8374f31c079458b150f. Original validator requires identical task/lock identity and claimed/blocked state. Reconstructed projection of all 11 tasks and both locks using fields consumed by validator; original exact source hashes verified against corrected evidence. Node v22.16.0 reproduced Invalid queue reservation. Exact Windows response was not retained, so this confirms current incompatibility, not conclusively the historical response cause.
Candidate patch (local review only): replace lock predicate !tasks.some(task => identity(task) === identity(lock) && ['claimed', 'blocked'].includes(task.state)) with:
```js
!queue.tasks.some(task => task.id === lock.id && task.repo === lock.repo &&
       ((task.branch === lock.branch && ['claimed', 'blocked', 'review'].includes(task.state)) ||
        (task.state === 'review' && task.evidence?.branch === lock.branch &&
         matches(task.evidence?.commit, commitSha))))
```
Preserve unique repo+branch lock checks. Candidate not applied to production branch; governance assigns implementation to Codex, no Codex invoked here. Review further policy for review reservations before integration.
Actual command node --test transport.test.mjs review.test.mjs; exit 0; 13 passed, 0 failed, 163.66591 ms. Seven original tests plus original rejection, candidate acceptance, unrelated branch rejection, wrong repository rejection, duplicate target rejection, local sync/dedup. 11 notifications, 5 simulated evidence reads, second sync zero notifications. No real module network calls. No scheduler. No new Windows run authorized. Preserve both queues disabled, AUTO-PROBE-001 blocked, all reservations and main.
