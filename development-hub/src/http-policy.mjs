// Only server-to-server MCP is supported. Keep the same policy on every host.
export const maxBytes = 65536;
export function checkRequest(req,res,allowed=process.env.HUB_ALLOWED_ORIGIN) {
  // Support native Node responses when NODEJS_HELPERS=0.
  if (!res.status) res.status=code=>{res.statusCode=code;return res};
  if (!res.json) res.json=data=>{
    res.setHeader("Content-Type","application/json");
    res.end(JSON.stringify(data));
  };
  res.setHeader("Cache-Control","no-store");
  if (req.headers.origin !== undefined) {
    if (!allowed || req.headers.origin !== allowed) return 403;
    try {
      const u=new URL(allowed);
      if(u.protocol!=="https:" || u.origin!==allowed || u.hostname.includes("*")) return 403;
    } catch { return 403; }
  }
  const length = req.headers["content-length"];
  if (length !== undefined) {
    if (!/^\d+$/.test(length)) return 400;
    if (Number(length)>maxBytes) return 413;
  }
  if (req.headers["content-encoding"] && req.headers["content-encoding"]!=="identity") return 415;
}

export async function readMessage(req) {
  if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") return {error:415};
  try {
    // Read the stream when available, before accessing a platform's lazy body getter.
    let raw;
    if (req.readable && req[Symbol.asyncIterator]) {
      const chunks=[];
      let bytes=0;
      for await (const chunk of req.iterator({destroyOnReturn:false})) {
        bytes+=Buffer.byteLength(chunk);
        if(bytes>maxBytes){ req.resume(); return {error:413}; }
        chunks.push(Buffer.from(chunk));
      }
      raw=Buffer.concat(chunks);
    } else {
      const body=req.body;
      // Pre-parsed JSON loses the original byte count. Fail closed.
      if(!Buffer.isBuffer(body) && typeof body!=="string") return {error:400};
      raw=body;
    }
    if (Buffer.byteLength(raw)>maxBytes) return {error:413};
    const message=JSON.parse(raw.toString());
    if (!message || typeof message!=="object" || Array.isArray(message)) return {error:400};
    return {message};
  } catch {return {error:400};}
}
