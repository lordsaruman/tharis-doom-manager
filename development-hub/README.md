# Tharis Doom Development Hub

## Codex local plugin 0.2.0

Use Node 22+ and Git. In development-hub, run the following with absolute paths to the manager checkout and a new marketplace directory.

    npm ci --ignore-scripts
    npm test
    node prepare-local.mjs MANAGER MARKETPLACE
    node smoke-local.mjs MARKETPLACE/plugins/tharis-doom-hub/.mcp.json
    codex plugin marketplace add MARKETPLACE
    codex plugin add tharis-doom-hub@tharis-local

Keep the runtime folder, Node executable, manager checkout and marketplace in place. The generated manifest contains absolute local paths. Never publish the generated directory. To uninstall use codex plugin remove tharis-doom-hub@tharis-local and codex plugin marketplace remove tharis-local.

Ask for tharis-status in a new Codex session. The stdio process reads origin tracking refs only. Refresh those separately before relying on local data. Verify the canonical online HEAD and reservation before any work. External repositories and CI fail explicitly offline. The PPC index is returned as source content, without automatic record retrieval or writing.

## Private HTTP prototype

The HTTP handler requires OAuth configuration from src/oauth.mjs and read-only GitHub access. No static bearer fallback. See CHECKPOINT.md and PROTECTED_INSTALLATION.md. N3 remains pending. Do not expose or deploy.
