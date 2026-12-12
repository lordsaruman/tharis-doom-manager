import { lstatSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// Read-only inventory. The report intentionally excludes card content, IDs and local paths.
export function migrationPlan(database, artDirectory) {
 const db=new DatabaseSync(database,{readOnly:true});
 const report={approved:0,uniqueIds:0,localArt:0,embeddedArt:0,missingArt:0,invalid:0,published:0};
 const identities=new Set(), fingerprint=createHash('sha256');
 try{
  db.exec('PRAGMA query_only=ON; BEGIN');
  const rows=db.prepare("SELECT id, card_data, image_path FROM cards WHERE approval_status = 'approved' ORDER BY id").iterate();
  for(const row of rows){
   report.approved++;
   if(typeof row.id!=='string'||!/^[a-zA-Z0-9_-]{1,128}$/.test(row.id)||identities.has(row.id)){
    report.invalid++;continue;
   }
   identities.add(row.id);
   let data;
   try{data=JSON.parse(row.card_data);if(!data||typeof data!=='object'||Array.isArray(data))throw Error();}
   catch{report.invalid++;continue}
   let hash=null;
   if(typeof data.image==='string'&&/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(data.image)){
    hash=createHash('sha256').update(Buffer.from(data.image.split(',')[1],'base64')).digest('hex');
    report.embeddedArt++;
   }else if(typeof row.image_path==='string'&&/^[a-zA-Z0-9_.-]+\.(png|jpe?g|webp)$/i.test(row.image_path)&&basename(row.image_path)===row.image_path){
    const source=join(artDirectory,row.image_path);
    try{
     if(!lstatSync(source).isFile())throw Error();
     hash=createHash('sha256').update(readFileSync(source)).digest('hex');
     report.localArt++;
    }catch{report.missingArt++}
   }else report.missingArt++;
   fingerprint.update(JSON.stringify([row.id,row.card_data,hash])+'\n');
  }
  db.exec('COMMIT');
 }finally{db.close()}
 report.uniqueIds=identities.size;
 report.inputSha256=fingerprint.digest('hex');
 report.blockers=[
  ...(report.invalid?['invalid-source-records']:[]),
  ...(report.missingArt?['missing-original-art']:[]),
  'full-resolution-frame-and-art-parity-pending'
 ];
 return report;
}

if(process.argv.length===4){
 console.log(JSON.stringify(migrationPlan(process.argv[2],process.argv[3]),null,2));
}
