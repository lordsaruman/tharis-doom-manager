# Checkpoint — GitHub administrator for Forge and Library (2026-12-12)

Status: **Beta published; technical N3 passed; awaiting user's real-account UI homologation**.

## Scope and preservation
- Manager repository: `lordsaruman/tharis-doom-manager`.
- Beta branch: `preview/ajustes-gerenciador`, SHA `b5c52ee799a707154394e0cc1b4e2e13b1576962`.
- Implementation branch: `preview/github-admin-library-20261212`.
- Original Beta baseline: `4098e86ae461f5fba3b7876914940acc0222757f`.
- Source catalog: `lordsaruman/tharis-doom-library`, `preview/library-v1`; SHA observed after deployment `d679cfe30c199bb90cb89082d7c87904c557fa77`. No card writes were performed in this task; 43 approved cards and their IDs were not edited.
- `main`, Arena, Player Experience, Supabase profiles and ERR-003 preserved. No Codex, paid service, credential collection or local user procedure.

## Implementation
- UI uses existing in-memory token GitHub session. Accessible card-admin login is in the Library inspector.
- Authorized identity must be the authenticated GitHub `lordsaruman` account, matching the repository owner numeric ID, with `admin` and `push` permission.
- Publication revalidates authenticated admin access before the existing atomic approved-only write and exact SHA readback.
- Non-authenticated card-creation/edit/publication controls are hidden in hosted GitHub Pages. Other Supabase administrative functions are not granted or emulated.
- Public catalog remains approved-only. Private drafts stay local on GitHub Pages.
- Actual GitHub connector identity `lordsaruman`, repository permission `admin` and push confirmed; browser real-token acceptance remains for user homologation.

## Evidence
- Isolated first browser run `49045149937` failed: overlay navigation intercepted login click; real defect corrected by placing login in Library inspector.
- Isolated N3 run `49045298441` **success**: owner restrictions, privacy contract, Chromium unauthorized/authorized/logout.
- Beta full Forja regression `49045392944` **success**, including library save and Chromium admin path.
- GitHub Pages build/deployment `49045391478` **success**, deployment log confirms exact SHA and `https://lordsaruman.github.io/tharis-doom-manager/`.
- Human homologation: pending. Do not claim ordinary GitHub OAuth login; existing access uses a restricted GitHub token entered only into the browser dialog.

## Follow-up
User: open the Beta, use `Entrar como administrador GitHub` in the Library inspector with a GitHub token authorized for the Library repository, confirm visible controls and sign out. Do not share the token in chat. Do not publish a real card merely to test authentication. Only re-open code if real UI failure is confirmed.
