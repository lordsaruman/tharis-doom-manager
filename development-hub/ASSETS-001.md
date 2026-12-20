# DEV-HUB-ASSETS-001 | Phase A prototype

Base b5942dd. Reservation 29d0c54. Isolated review only.
No registration on local or HTTP entry points. No new OAuth grants.

In an isolated harness call registerAssetImage(server, { catalog, request })
before connecting. The trusted catalog maps IDs to approved Git blob hashes
in lordsaruman/tharis-doom-library. Never populate it from tool arguments.
Use a mock request for offline tests. Only PNG up to 1 MiB and 4096 per axis.
Header and trailer checks do not replace full image decoding or CRC checks.

Run node --test in development-hub. Local result 13/13 including linked
MCP client, exact byte comparison and regression of eight existing tools.
No live GitHub image, ChatGPT vision, CI or human acceptance verified here.
Before activation review access scope and catalog, validate real PNG decoding,
then test visual interpretation through the authenticated connector.
