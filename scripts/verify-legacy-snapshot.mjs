#!/usr/bin/env node
// Offline comparison only: no network, migration or personally identifying output.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const TABLE_KEYS=Object.freeze({
 player_profiles:'user_id',player_wallets:'user_id',wallet_transactions:'id',
 staff_notifications:'id',manager_settings:'id',storefront_public:'id',
 cards:'id',player_decks:'id',development_tasks:'id'
});
const USER_FIELDS=Object.freeze({
 player_profiles:'user_id',player_wallets:'user_id',wallet_transactions:'user_id',
 staff_notifications:'user_id',player_decks:'owner_id',development_tasks:'created_by'
});
function sorted(v){
 if(Array.isArray(v))return v.map(sorted);
 if(v!==null&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,sorted(v[k])]));
 return v;
}
const digest=v=>createHash('sha256').update(JSON.stringify(sorted(v))).digest('hex');
const refHash=v=>digest(String(v)).slice(0,12);
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const check=(condition,msg)=>{if(!condition)throw Error(msg)};
export function verifySnapshot({source,target,identityMap}){
 check(record(source?.tables),'source.tables object required');
 check(record(target?.tables),'target.tables object required');
 check(record(identityMap),'explicit identityMap object required');
 const mapped=Object.entries(identityMap);
 check(mapped.every(([legacy,uid])=>legacy&&typeof uid==='string'&&uid.trim()),'invalid identity mapping');
 check(new Set(mapped.map(([,uid])=>uid)).size===mapped.length,'identity mapping collision');
 const report={version:'ID06-VERIFY-1',readOnly:true,sourceFingerprint:digest(source),
  targetFingerprint:digest(target),mappingCount:mapped.length,tables:{},
  summary:{new:0,identical:0,conflicts:0,unmapped:0}};
 for(const [table,key] of Object.entries(TABLE_KEYS)){
  const rows=source.tables[table],existing=target.tables[table];
  check(Array.isArray(rows),'source table absent: '+table);
  check(Array.isArray(existing),'target table absent: '+table);
  const index=new Map();
  for(const row of existing){
   check(record(row)&&row[key]!=null,'invalid target row: '+table);
   const id=String(row[key]);
   check(!index.has(id),'duplicate target key in '+table+': '+refHash(id));
   index.set(id,row);
  }
  const seen=new Set(),tally={source:rows.length,target:existing.length,new:0,
   identical:0,conflicts:0,unmapped:0,conflictRefs:[],unmappedRefs:[]};
  for(const row of rows){
   check(record(row)&&row[key]!=null,'invalid source row: '+table);
   const id=String(row[key]);
   check(!seen.has(id),'duplicate source key in '+table+': '+refHash(id));
   seen.add(id);
   const owner=USER_FIELDS[table];
   if(owner&&row[owner]!=null&&!Object.hasOwn(identityMap,String(row[owner]))){
    tally.unmapped++;tally.unmappedRefs.push(refHash(id));continue;
   }
   const remote=index.get(id);
   if(!remote)tally.new++;
   else if(digest(remote)===digest(row))tally.identical++;
   else{tally.conflicts++;tally.conflictRefs.push(refHash(id))}
  }
  report.tables[table]=tally;
  for(const name of ['new','identical','conflicts','unmapped'])report.summary[name]+=tally[name];
 }
 report.safeToStage=report.summary.conflicts===0&&report.summary.unmapped===0;
 report.importAuthorized=false;
 return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [sourceFile,targetFile,mapFile]=process.argv.slice(2);
 if(!sourceFile||!targetFile||!mapFile){
  console.error('Usage: node scripts/verify-legacy-snapshot.mjs SOURCE.json TARGET.json IDENTITY_MAP.json');
  process.exitCode=2;
 }else try{
  const [source,target,identityMap]=await Promise.all(
   [sourceFile,targetFile,mapFile].map(async f=>JSON.parse(await readFile(f,'utf8')))
  );
  const report=verifySnapshot({source,target,identityMap});
  console.log(JSON.stringify(report,null,2));
  if(!report.safeToStage)process.exitCode=1;
 }catch(e){console.error('Verification stopped:',e.message);process.exitCode=2}
}
