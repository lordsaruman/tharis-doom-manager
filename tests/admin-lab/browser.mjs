import assert from 'node:assert/strict';
import {mount} from './panel.mjs';
import {seed,session,close,revoke} from './service.mjs';
export async function exercise(page){
 const admin=session('fixture');
 const player=session('alice');
 let active=true;
 try{
  await seed();
  await player('access',{id:'enter',event:'enter'});
  await player('message',{id:'hello',body:'Ajuda com o deck'});
  await page.exposeBinding('labCommand',async({frame},op,data)=>{
   if(!active||frame!==page.mainFrame()||!await frame.evaluate(()=>window.tdFirebaseAdminVerified===true))throw Error('Inactive fixture');
   return admin(op,data);
  });
  await page.evaluate(mount);
  const lab=page.locator('#adminLab');
  const tab=async name=>{
   await page.locator('#tdAdminNav [data-td-admin-tab="'+name+'"]').click();
   await page.locator('#adminLab[data-ready="'+name+'"]').waitFor({timeout:5000});
  };
  async function submit(op,values,expected){
   const form=lab.locator('form[data-op="'+op+'"]').first();
   for(const [i,v] of values.entries())await form.locator('input').nth(i).fill(v);
   await form.locator('button').click();
   await lab.getByText(expected,{exact:false}).first().waitFor({timeout:5000});
  }
  await lab.locator('input[type=file]').setInputFiles({name:'fixture.json',mimeType:'application/json',
   buffer:Buffer.from(JSON.stringify({cards:[{id:'test1',name:'Carta de exemplo'}]}))});
  await submit('stage',[],'Carta de exemplo');
  await submit('draft',['Diário','<b>Texto sem HTML</b>'],'Rascunho');
  assert.equal(await lab.locator('b').count(),0);
  await submit('publish',[],'Publicado no teste');
  await submit('visual',[],'sample-a');
  await tab('team');
  await submit('mission',['Conferir deck'],'writer · Conferir deck');
  await submit('medal',['Primeira vez'],'alice · Primeira vez');
  await tab('players');
  await submit('grant',['15'],'alice · 15');
  await tab('inbox');
  await submit('reply',['Resposta enviada'],'alice · Ajuda com o deck · Resposta enviada');
  assert.equal((await player('list',{table:'inbox'}))[0].reply,'Resposta enviada');
  await tab('access');
  assert.match(await lab.innerText(),/alice · enter/);
  await tab('activity');
  assert.match(await lab.innerText(),/fixture · grant · alice/);
  await tab('settings');
  assert.match(await lab.innerText(),/sample-a/);
  await tab('overview');
  await revoke();
  await page.locator('#tdAdminNav [data-td-admin-tab="players"]').click();
  await lab.getByRole('status').filter({hasText:'forbidden'}).waitFor({timeout:5000});
  assert.equal(await lab.locator('[data-table]').count(),0);
  await assert.rejects(admin('list',{table:'directory'}),/forbidden/);
  console.log('PASS Firebase admin panel, eight sections and revoked role');
 }finally{
  active=false;
  await close();
 }
}
