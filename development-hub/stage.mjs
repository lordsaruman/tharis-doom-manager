import {copyFile,mkdir,mkdtemp,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";

export async function stage(){
  const dir=await mkdtemp(join(tmpdir(),"tharis-hub-preview-"));
  for(const sub of ["api","src","public"])await mkdir(join(dir,sub));
  for(const file of ["api/mcp.mjs","api/oauth-metadata.mjs","src/oauth.mjs","src/http-policy.mjs","package.json","package-lock.json","vercel.json"]){
    await copyFile(new URL(file,import.meta.url),join(dir,file));
  }
  await writeFile(join(dir,"public/index.html"),"<!doctype html><title>Tharis Doom Hub</title>");
  return dir;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) console.log(await stage());
