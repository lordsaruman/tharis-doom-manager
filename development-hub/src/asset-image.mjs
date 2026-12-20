import { createHash } from "node:crypto";
import { z } from "zod";

const limit = 1024 * 1024;
const signature = Buffer.from("89504e470d0a1a0a", "hex");

async function readPng(response, sha) {
  if (response.status !== 200 || Number(response.headers.get("content-length")) > limit) {
    await response.body?.cancel();
    throw Error("Response rejected");
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw Error("Oversized response");
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  const digest = createHash("sha1").update("blob " + size + "\0").update(bytes).digest("hex");
  if (digest !== sha || size < 45 || !bytes.subarray(0, 8).equals(signature)
      || bytes.readUInt32BE(8) !== 13 || bytes.toString("latin1", 12, 16) !== "IHDR"
      || bytes.subarray(-12).toString("hex") !== "0000000049454e44ae426082") {
    throw Error("Unexpected blob");
  }
  for (const offset of [16, 20]) {
    const dimension = bytes.readUInt32BE(offset);
    if (!dimension || dimension > 4096) throw Error("Invalid dimensions");
  }
  return bytes.toString("base64");
}

// Opt-in only. Trusted server configuration maps public IDs to approved Git blobs.
export function registerAssetImage(server, { catalog, token, request = fetch }) {
  const approved = new Map(Object.entries(catalog));
  server.registerTool("get_asset_image", {
    description: "Read an approved PNG from the Tharis library by ID.",
    inputSchema: { id: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/) },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true }
  }, async ({ id }) => {
    try {
      const sha = approved.get(id);
      if (typeof sha !== "string" || !/^[0-9a-f]{40}$/.test(sha)) throw Error();
      const response = await request("https://api.github.com/repos/lordsaruman/tharis-doom-library/git/blobs/" + sha, {
        redirect: "error", signal: AbortSignal.timeout(10000),
        headers: { Accept: "application/vnd.github.raw+json",
          ...(token ? { Authorization: "Bearer " + token } : {}) }
      });
      const data = await readPng(response, sha);
      return { content: [{ type: "image", mimeType: "image/png", data }] };
    } catch {
      return { isError: true, content: [{ type: "text", text: "Asset unavailable" }] };
    }
  });
}
