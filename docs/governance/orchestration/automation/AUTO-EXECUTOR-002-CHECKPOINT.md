# AUTO-EXECUTOR-002 - checkpoint for independent review

Implementation tested at 02f04182ab1d9c1291ba0020d443090fa5535d49 on governance/automation-pilot.
Queue claim: 6e6bd25fd9879a991cf1f23849a98a3cc38cfdda on governance/multiagent-v1.

Continuous polling retries publication after the next interval. The adapter checks for
an existing open PR before creating one. The executor verifies the reservation owner
before dispatch and before completing the task. Uncertain completion stops polling and
prints sanitized probe evidence for reconciliation. The installer preflight checks
local authentication status and runs all four Node suites without dispatching a probe.

See AUTO-EXECUTOR-002-EVIDENCE.md for TAP, runtime, and exit codes. The first test
attempt exposed two fixture errors. The next exposed a stale read-count assertion.
Both were corrected before the recorded run against the implementation commit.

ERR-003 V2: class B for the sandboxed CLI DNS error ("Could not resolve host:
github.com") and guessed README.md/CHECKPOINT.md paths (GitHub REST 404).
Class C for the connector reads and confirmed queue CAS, and for the escalated
read-only git lookup and isolated clone. Actual pilot checkpoint: EXECUTOR_STATUS.md.
No credentials were changed.

Node used mocked GitHub and Codex calls. Windows PowerShell ran on the host with
mocked auth, test dispatch and Task Scheduler commands. Registration under a real
limited account and authenticated pilot dispatch remain subject to human approval.
No task was registered or started. Central automation stayed disabled.

Independent ChatGPT review: inspect the implementation diff and rerun the Node
and PowerShell commands in the evidence file. Check CI from the central queue.
