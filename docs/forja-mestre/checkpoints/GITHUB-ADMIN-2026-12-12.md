# GITHUB-ADMIN-LIBRARY-2026-12-12 — implementation candidate

- Scope: hosted GitHub Pages only; administration of Forge / approved Library cards.
- Isolated branch: `preview/github-admin-library-20261212`, based on manager Beta `4098e86ae461f5fba3b7876914940acc0222757f`.
- Security: authenticated GitHub `/user` identity must be repository owner `lordsaruman`, with GitHub repository `admin` and `push` permissions; validate again on publish.
- No Supabase administrator role is granted or emulated. Other Supabase-dependent modules remain untouched.
- Existing approved-only atomic publication, SHA-256 assets, readback, 43 IDs, and local private drafts are retained.
- New public UI is read-only until validated admin session. Token stays in memory, with explicit logout.
- N3 gates: unit/security verification and real-browser unauthorized/authorized/logout flow on the Beta workflow; avoid repeating historical catalog migration tests.
- Publication is conditional on gate success and explicit readback; this document does not claim tests have passed.
