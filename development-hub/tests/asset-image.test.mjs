import {test} from "node:test";
import assert from "node:assert/strict";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {createServer} from "../api/mcp.mjs";
import { createHash } from "node:crypto";
import { registerAssetImage } from "../src/asset-image.mjs";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
const hash = bytes => createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");

test("opt-in MCP image preserves bytes and rejects unauthorized or invalid responses", async t => {
  const server = createServer();
  const client = new Client({ name: "image-test", version: "1" });
  const [a,b] = InMemoryTransport.createLinkedPair();
  const bad = Buffer.alloc(70);
  let body = png, calls = [];
  registerAssetImage(server, {
    catalog: { sample: hash(png), invalid: hash(bad) },
    request: async (url, options) => {
      calls.push({ url, options });
      return new Response(body);
    }
  });
  t.after(async () => { await client.close(); await server.close(); });
  await server.connect(a);
  await client.connect(b);
  const read = id => client.callTool({ name: "get_asset_image", arguments: { id } });
  assert.equal((await read("unknown")).isError, true);
  assert.equal(calls.length, 0);
  assert.deepEqual((await read("sample")).content, [
    { type: "image", mimeType: "image/png", data: png.toString("base64") }
  ]);
  assert.equal(calls[0].url, "https://api.github.com/repos/lordsaruman/tharis-doom-library/git/blobs/" + hash(png));
  assert.equal(calls[0].options.redirect, "error");
  assert.equal(calls[0].options.headers.Accept, "application/vnd.github.raw+json");
  body = bad;
  assert.equal((await read("invalid")).isError, true);
  body = Buffer.from(png);
  body[40] ^= 1;
  assert.equal((await read("sample")).isError, true);
  body = Buffer.alloc(1024 * 1024 + 1);
  assert.equal((await read("sample")).isError, true);
});
