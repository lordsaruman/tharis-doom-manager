import {createLoopback} from "./src/loopback.mjs";
import {config} from "./src/oauth.mjs";
const server=createLoopback();
server.on("error",err=>{console.error("Loopback startup failed",err.code);process.exitCode=1});
server.listen(18764,"127.0.0.1",()=>{
 console.log("Tharis Doom Hub listening on 127.0.0.1:18764");
 try{config()}catch{console.warn("OAuth configuration unavailable: protected endpoints return 503")}
});
