# Authenticated Windows validation — 2026-12-11

Clean isolated checkout at `%LOCALAPPDATA%\TharisDoom\automation-pilot`, tested checkpoint `20defaeaf8c6c1e0ecccb9807339709adfb5d3a0`.

- Node `execFileSync` resolved the installed GitHub CLI v2.106.1. `gh auth status --hostname github.com` exited 0 using the existing Windows login. Account and credential output was suppressed.
- The local CLI performed an authenticated GET on `docs/governance/orchestration/automation/PILOT_QUEUE.json` at `governance/automation-queue`. Exit 0, blob `d824baab4b85677e0f83270c0e96f29c65ce17ec`, `automationEnabled: false`, zero tasks and zero locks.
- `powershell -NoProfile -ExecutionPolicy Bypass -File .\install-pilot.ps1` ran without `-Start` and exited 0. The installer reported preflight completion and ran all four Node suites: 19 passed, 0 failed, 0 skipped.
- The prior standalone PowerShell simulation already passed and was not repeated. No scheduler task was registered, no model call was dispatched, no credential was changed and no expense was authorized.

Independent ChatGPT review requested. Scope: authenticated read-only Windows preflight and the isolated queue GET.
