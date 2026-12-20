import {createRemoteJWKSet, jwtVerify} from "jose";

export const scope="tharis.read";
export function config(env=process.env){
 const issuer=env.HUB_OAUTH_ISSUER,resource=env.HUB_OAUTH_RESOURCE;
 const owner=env.HUB_OWNER_SUB,client=env.HUB_OAUTH_CLIENT_ID;
 const jwks=env.HUB_OAUTH_JWKS_URL;
 // The tunnel rewrites discovery URLs. Never infer a trusted audience from headers.
 const audience=env.HUB_OAUTH_TUNNEL_RESOURCE??resource;
 if(!owner?.trim()||!client?.trim()) throw Error("OAuth configuration incomplete");
 for(const v of [issuer,resource,jwks,audience]){
  const u=new URL(v);
  if(u.protocol!=="https:"||u.username||u.password||u.search||u.hash||u.href!==v)
   throw Error("Invalid OAuth URL");
 }
 if(new URL(jwks).origin!==new URL(issuer).origin||new URL(resource).pathname!=="/api/mcp")
  throw Error("Invalid OAuth binding");
 if(env.HUB_OAUTH_TUNNEL_RESOURCE!==undefined){
  const id=env.HUB_TUNNEL_ID;
  if(!/^tunnel_[a-zA-Z0-9_-]+$/.test(id)||new URL(audience).pathname!=="/v1/mcp/"+id)
   throw Error("Invalid tunnel binding");
 }
 const supabase=new URL(issuer).pathname.replace(/\/$/,"")==="/auth/v1";
 if(supabase&&!env.HUB_SUPABASE_PUBLISHABLE_KEY) throw Error("Missing Supabase configuration");
 const cutoff=env.HUB_OAUTH_REVOKED_THROUGH;
 if(cutoff!==undefined&&(!/^\d+$/.test(cutoff)||!Number.isSafeInteger(Number(cutoff))))throw Error("Invalid revocation cutoff");
 return {issuer,resource,audience,owner,client,jwks,supabase,revokedThrough:Number(cutoff??0)};
}
export function metadata(c){
 return {resource:c.resource,authorization_servers:[c.issuer],bearer_methods_supported:["header"],scopes_supported:[scope]};
}
let cached;
function keys(c){
 if(cached?.url!==c.jwks)
  cached={url:c.jwks,resolve:createRemoteJWKSet(new URL(c.jwks),{timeoutDuration:5000,cacheMaxAge:300000})};
 return cached.resolve;
}
export async function verify(header,c,resolve,fetcher=fetch){
 if(typeof header!=="string"||header.length>16384||!/^Bearer [A-Za-z0-9._-]+$/.test(header)) return false;
 const token=header.slice(7);
 try{
  const {payload}=await jwtVerify(token,resolve??keys(c),{
   ...(c.supabase?{}:{typ:"at+jwt"}),issuer:c.issuer,audience:c.audience,subject:c.owner,algorithms:["RS256","ES256"],
   requiredClaims:["exp","iat","client_id","scope"],maxTokenAge:3600
  });
  if(payload.iat<=c.revokedThrough)return false;
  if(payload.client_id!==c.client||typeof payload.scope!=="string"||!payload.scope.split(" ").includes(scope)) return false;
  if(!c.supabase) return true;
  const response=await fetcher(c.issuer.replace(/\/$/,"")+"/user",{
   headers:{Authorization:"Bearer "+token,apikey:process.env.HUB_SUPABASE_PUBLISHABLE_KEY},
   redirect:"error",signal:AbortSignal.timeout(10000)
  });
  return response.ok&&(await response.json()).id===c.owner;
 }catch{return false;}
}
export function challenge(c){
 const u=new URL(c.resource);
 return 'Bearer resource_metadata="'+u.origin+'/.well-known/oauth-protected-resource'+u.pathname+'", scope="'+scope+'"';
}

