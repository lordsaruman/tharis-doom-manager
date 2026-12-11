# Isolated Windows preflight validation

Tested checkpoint: `20defaeaf8c6c1e0ecccb9807339709adfb5d3a0`.
Independent checkout: `%LOCALAPPDATA%\TharisDoom\automation-pilot`. HEAD matched and the checkout was clean after testing.

| Check | Observed result |
| --- | --- |
| Node resolution with `spawnSync` | v26.14.0, exit 0 |
| Codex resolution with `spawnSync` | codex-cli 0.174.0-alpha.17, exit 0 |
| Existing Codex login via `spawnSync('codex', ['login', 'status'])` | Exit 0; output suppressed |
| GitHub CLI resolution | Get-Command found no executable; Node returned ENOENT. Standard and configured GH CLI auth sources checked showed no configuration or token variable; presence checked without reading secrets. |
| `install-pilot.ps1` without `-Start` | Exit 1 before authentication or dispatch. `CommandNotFoundException,Microsoft.PowerShell.Commands.GetCommandCommand` for gh. |
| Node TAP, four `*.test.mjs` suites | Exit 0, 19 passed, 0 failed, 0 skipped |
| `windows-preflight.test.ps1` | Exit 0. Both scripts parsed. Simulated preflight ran all four suites without dispatch; simulated registration used a limited interactive principal; simulated auth/test failures prevented registration. |
| Authenticated isolated queue GET through the GitHub connector | Blob `d824baab4b85677e0f83270c0e96f29c65ce17ec`, `automationEnabled: false`. Local authenticated GET through gh remains unverified. |

The first sandboxed shell resolved LOCALAPPDATA to a different sandbox profile; its attempts did not run against the checkout. The recorded tests were run after checking HEAD in the Windows host profile. ERR-003 V2 class B for path mismatch and missing gh, and class C for verified Windows test execution and connector read. No task was registered, no model call was dispatched, no credentials or executable installations were changed, and neither queue was enabled. No costs were authorized.

**Independent review requested from ChatGPT.** Verify these results against the tested checkpoint. Full authenticated Windows preflight remains blocked until an existing authenticated GitHub CLI is available on PATH.
