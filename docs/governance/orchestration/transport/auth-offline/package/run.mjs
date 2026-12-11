import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
const root=dirname(fileURLToPath(import.meta.url));
const dest=process.argv[2] || join(process.env.LOCALAPPDATA||tmpdir(),'TharisDoom','transport-auth-integrated',randomUUID());mkdirSync(dest,{recursive:true});
const report={commit:'758a8ac292ae98c18d550306ea57544df88e3e8d',mode:'AUTH-CONSOLIDATED-OFFLINE',node:process.version,platform:process.platform,liveNetworkAuthorized:false,requestBudget:0,liveRelease:false,costVerified:false,credentialVerified:false,permissionVerified:false,manifestVerified:false,runs:[],success:false};
try{
 const manifest=JSON.parse(readFileSync(join(root,'MANIFEST.json'),'utf8'));
 for(const [name,hash] of Object.entries(manifest.files)){if(!/^[\w.-]+$/.test(name)||createHash('sha256').update(readFileSync(join(root,name))).digest('hex')!==hash)throw Error('manifest');}
 report.manifestVerified=true;
 const env={...process.env};for(const k of Object.keys(env))if(/token|secret|api.?key|password|credential|node_options/i.test(k))delete env[k];
 for(const [label,concurrency,files,expected] of [['sequential',1,['transport.test.mjs','review.test.mjs'],13],['parallel',2,['transport.test.mjs','review.test.mjs'],13],['auth34',1,['auth.test.mjs'],12],['preflight',1,['preflight.test.mjs'],6],['integrated',1,['integrated.test.mjs'],10],['consolidated',1,['consolidated.test.mjs'],6]]){
 const p=spawnSync(process.execPath,['--require',join(root,'guard.cjs'),'--test',`--test-concurrency=${concurrency}`,'--test-reporter=tap',...files],{cwd:root,env,encoding:'utf8',timeout:180000});
 const tap=(p.stdout||'').split(root).join('[PACKAGE]').split(dest).join('[REPORT]');
 const count=Number(tap.match(/^# pass (\d+)$/m)?.[1]||0);const fail=Number(tap.match(/^# fail (\d+)$/m)?.[1]??-1);const ok=p.status===0&&count===expected&&fail===0&&/^# skipped 0$/m.test(tap)&&/^# cancelled 0$/m.test(tap);
 // Publish only fixed test names and numeric TAP summary, not failure stacks.
 writeFileSync(join(dest,`TAP-${label}.txt`),tap.split(/\r?\n/).filter(s=>/^(TAP version \d+|(?:not )?ok \d+ - [\w ,;:.-]+|1\.\.\d+|# (?:tests|suites|pass|fail|cancelled|skipped|todo|duration_ms) [\d.]+)$/.test(s)).join('\n')+'\n');
 report.runs.push({label,exitCode:p.status,passed:count,failed:fail,success:ok});if(!ok)throw Error('tests');
 }report.success=true;
}catch{report.failedStage=report.manifestVerified?'offline-tests':'manifest';process.exitCode=1;}
writeFileSync(join(dest,'REPORT.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
