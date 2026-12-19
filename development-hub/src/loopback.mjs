import {createServer} from "node:http";
import mcp from "../api/mcp.mjs";
import discovery from "../api/oauth-metadata.mjs";

export function createLoopback(){
 const server=createServer({requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
  res.status=code=>{res.statusCode=code;return res};
  res.json=value=>{
   res.setHeader("Content-Type","application/json");
   res.end(JSON.stringify(value));
  };
  res.setHeader("Cache-Control","no-store");
  if(req.headers.host!=="127.0.0.1:"+req.socket.localPort||req.headers.origin)
   return res.status(403).end();
  try{
   if(req.url==="/healthz"&&req.method==="GET")return res.json({local:true});
   if(req.url==="/.well-known/oauth-protected-resource/api/mcp")return discovery(req,res);
   if(req.url!=="/api/mcp")return res.status(404).end();
   if(Number(req.headers["content-length"])>65536)return res.status(413).end();
   await mcp(req,res);
  }catch{
   if(!res.headersSent)res.status(500);
   res.end();
  }
 });
 return server;
}
