const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true});
try{
const assert=require('node:assert/strict');
const p=await b.newPage();p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(45000);p.on('pageerror',e=>console.log(e.message.slice(0,140)));p.on('dialog',d=>d.accept());
await p.route('**/*',r=>{if(['image','font','media'].includes(r.request().resourceType()))return r.abort();let f=new URL(r.request().url()).pathname.slice(1)||'index.html';return /^[\w./-]+$/.test(f)&&!f.includes('..')&&fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort()})
await p.goto('http://forge.test/#tdForge',{waitUntil:'domcontentloaded'});
await p.locator('#tdForgeMaster').waitFor({state:'visible'});
await p.evaluate(()=>tdOpenForgeArtisan({id:'orig',name:'Teste',type:'Criatura',effect:'Texto',power:'4',trait:'ARMAR'}))
await p.fill('#name','Alterada');await p.click('#tdForgeMaster');
assert.deepEqual(await p.evaluate(()=>[tdMasterSnapshot().name,tdMasterSnapshot().id,tdMasterSnapshot().effect]),['Alterada','orig','Texto'])
await p.click('#tdForge .modes button:first-child');await p.click('#tdForgeArtisan');assert.ok(await p.isChecked('#isNew'));await p.click('#tdForgeMaster');
await p.locator('#tdForge .steps button').filter({hasText:/caracter/i}).first().click();
await p.fill('[data-custom-trait-name]','Oráculo');await p.press('[data-custom-trait-name]','Enter');assert.equal(await p.evaluate(()=>tdMasterSnapshot().trait),'ARMAR, Oráculo')
const snapshot=await p.evaluate(()=>tdMasterSnapshot())
const {publicForgeEnvelope}=await import('../library-integration/public-card.mjs')
const saved=publicForgeEnvelope({data:snapshot.forgeData},snapshot)
assert.equal(saved.libraryCard.id,'orig')
assert.equal(saved.libraryCard.isNew,true)
assert.ok(saved.libraryCard.newSince>0)
await p.click('[data-blank]')
assert.equal(await p.evaluate(()=>tdMasterSnapshot().id),undefined)
assert.equal(await p.evaluate(()=>tdMasterSnapshot().trait),'')
await p.reload({waitUntil:'domcontentloaded'})
await p.locator('#tdForge .steps button').filter({hasText:/caracter/i}).first().click()
assert.equal(await p.locator('#tdForge .fields label').filter({hasText:'Oráculo'}).count(),1)
await p.click('#tdForgeArtisan')
assert.equal(await p.locator('#traitPicker input[value="Oráculo"]').isChecked(),false)
console.log('OK')
}finally{await b.close()}
})()
