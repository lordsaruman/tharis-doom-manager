import assert from 'node:assert/strict';
import {createAdminServer} from '../../admin-service/http.mjs';
import {getApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {once} from 'node:events';
import {session,seed,close,revoke} from './service.mjs';


import {getFirestore} from 'firebase-admin/firestore';
import {createCommands} from '../../admin-service/commands.mjs';
const demo=process.env.TD_ADMIN_STAGING_TEST!=='1';
let server,player;
export async function startHttp(page){
  await seed();
  const db=getFirestore(getApp('admin-lab'));
  const commands=demo?session:createCommands(db,db.collection('adminWorkspace').doc());
  player=commands('alice');
  await player('access',{id:'enter',event:'enter'});
  await player('message',{id:'hello',body:'Ajuda com o deck'});
  const origin='https://lordsaruman.github.io';
  server=createAdminServer({auth:getAuth(getApp('admin-lab')),session:commands,origin,demo});
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  server.unref();
  const local='http://127.0.0.1:'+server.address().port+'/v1/admin';
  // Only the test origin is intercepted. No token or command leaves loopback.
  await page.route(demo?'https://admin.test.invalid/v1/admin':'https://staging.test.invalid/v1/admin',async route=>{
   const request=route.request();
   const headers=await request.allHeaders();
   const response=await fetch(local,{method:request.method(),headers:{
    authorization:headers.authorization||'','content-type':headers['content-type']||'',origin:headers.origin||origin
   },body:request.postData(),redirect:'error'});
   await route.fulfill({status:response.status,headers:{'access-control-allow-origin':origin,'content-type':'application/json'},body:await response.text()});
  });
}
export async function exercise(page,admin,inspect){
 try{
  const ready=name=>page.locator('#tdFirebaseAdminNotice[data-ready="'+name+'"]').waitFor({timeout:6000});
  const tab=async name=>{
   await page.locator('#tdAdminNav [data-td-admin-tab="'+name+'"]').click();
   await ready(name);
  };
  const expectText=async(selector,text)=>{
   await page.locator(selector).getByText(text,{exact:false}).first().waitFor({timeout:6000});
  };
  async function submit(op,value,selector,expected){
   const form=page.locator('form[data-op="'+op+'"]').first();
   if(value)await form.locator('input').fill(value);
   await form.locator('button').click();
   await expectText(selector,expected);
  }
  await ready('tools');
  const chooser=page.waitForEvent('filechooser',{timeout:6000});
  await page.locator('#importBtn').click();
  const file=await chooser;
  await file.setFiles({name:'fixture.json',mimeType:'application/json',
   buffer:Buffer.from(JSON.stringify({cards:[{id:'test1',name:'Carta de exemplo'}]}))});
  await expectText('#tdImportPreview','Carta de exemplo');
  await page.locator('#dvEditorOpen').click();
  await page.locator('#dvField_title').fill('Diário');
  await page.locator('#dvField_body').fill('<b>Texto sem HTML</b>');
  await page.locator('#dvEditorForm [type=submit]').click();
  await expectText('#dvEditorList','Rascunho');
  assert.equal(await page.locator('#dvEditorList b').count(),0);
  await submit('publish',null,'#dvEditorList','Publicado no teste');
  await page.locator('#dvEditorClose').click();
  await tab('team');
  await page.locator('#tdAdminOpenMissions').click();
  await page.locator('#tdTeamList select').selectOption('writer');
  await submit('mission','Conferir deck','#tdTeamList','writer · Conferir deck');
  await page.locator('#tdAdminOpenMedals').click();
  await page.locator('#tdTeamList select').selectOption('alice');
  await submit('medal','Primeira vez','#tdTeamList','alice · Primeira vez');
  await tab('players');
  if(demo)await submit('grant','15','#playersList','alice · 15');
  else assert.equal(await page.locator('[data-op=grant]').count(),0);
  await tab('inbox');
  await submit('reply','Resposta enviada','#adminInbox','alice · Ajuda com o deck · Resposta enviada');
  assert.equal((await player('list',{table:'inbox'}))[0].reply,'Resposta enviada');
  await tab('access');
  await expectText('#tdAccessRows','alice · enter');
  await tab('activity');
  await expectText('#activityList','fixture · reply · alice');
  await tab('settings');
  if(demo)await submit('visual',null,'#tdAdmDesktopStatus','sample-a');
  else assert.equal(await page.locator('[data-op=visual]').count(),0);
  await tab('overview');
  await expectText('#tdAdmRecent',demo?'Alice Teste':'alice · player');
  if(inspect){
   const {createInterface}=await import('node:readline/promises');
   const terminal=createInterface({input:process.stdin,output:process.stdout});
   try{await terminal.question('Laboratório aberto. Pressione Enter no terminal para testar a revogação e encerrar.')}
   finally{terminal.close()}
   await page.evaluate(()=>document.querySelector('[data-sector="admin"]').click());
  }
  await revoke();
  await page.locator('#tdAdminNav [data-td-admin-tab="players"]').click();
  await page.locator('#tdFirebaseAdminNotice').filter({hasText:'Acesso negado'}).waitFor({timeout:6000});
  assert.equal(await page.locator('#playersList [data-table],#tdAdmRecent [data-table]').count(),0);
  assert.equal(await page.locator('#importBtn').isDisabled(),true);
  await assert.rejects(admin('list',{table:'directory'}),/forbidden/);
  console.log(demo?'PASS demo':'PASS staging','native controls, eight sections, verified emulator session and revoked role');
 }finally{server.close();await close()}
}
