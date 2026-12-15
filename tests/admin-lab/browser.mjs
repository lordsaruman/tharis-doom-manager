import assert from 'node:assert/strict';
import {mount} from './panel.mjs';
import {seed,close,revoke} from './service.mjs';
import {prepare} from './auth.mjs';

export async function exercise(page,admin,inspect){
 let active=true;
 try{
  await seed();
  const player=await (await prepare('alice'))();
  await player('access',{id:'enter',event:'enter'});
  await player('message',{id:'hello',body:'Ajuda com o deck'});
  await page.exposeBinding('labCommand',async({frame},op,data)=>{
   if(!active||frame!==page.mainFrame())throw Error('Inactive fixture');
   return admin(op,data);
  });
  await page.evaluate(mount);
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
  await submit('mission','Conferir deck','#tdTeamList','writer · Conferir deck');
  await page.locator('#tdAdminOpenMedals').click();
  await submit('medal','Primeira vez','#tdTeamList','alice · Primeira vez');
  await tab('players');
  await submit('grant','15','#playersList','alice · 15');
  await tab('inbox');
  await submit('reply','Resposta enviada','#adminInbox','alice · Ajuda com o deck · Resposta enviada');
  assert.equal((await player('list',{table:'inbox'}))[0].reply,'Resposta enviada');
  await tab('access');
  await expectText('#tdAccessRows','alice · enter');
  await tab('activity');
  await expectText('#activityList','fixture · grant · alice');
  await tab('settings');
  await submit('visual',null,'#tdAdmDesktopStatus','sample-a');
  await tab('overview');
  await expectText('#tdAdmRecent','Alice Teste');
  if(inspect){
   const {createInterface}=await import('node:readline/promises');
   const terminal=createInterface({input:process.stdin,output:process.stdout});
   try{await terminal.question('Laboratório aberto. Pressione Enter no terminal para testar a revogação e encerrar.')}
   finally{terminal.close()}
   await page.evaluate(()=>document.querySelector('[data-sector="admin"]').click());
  }
  await revoke();
  await page.locator('#tdAdminNav [data-td-admin-tab="players"]').click();
  await page.locator('#tdFirebaseAdminNotice').filter({hasText:'forbidden'}).waitFor({timeout:6000});
  assert.equal(await page.locator('#playersList [data-table],#tdAdmRecent [data-table]').count(),0);
  assert.equal(await page.locator('#importBtn').isDisabled(),true);
  await assert.rejects(admin('list',{table:'directory'}),/forbidden/);
  console.log('PASS native controls, eight sections, verified emulator session and revoked role');
 }finally{active=false;await close()}
}
