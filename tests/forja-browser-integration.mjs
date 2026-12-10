import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
const html=fs.readFileSync('index.html','utf8');
const a=html.indexOf('function traitPowerLegacy('), b=html.indexOf('function abilityBuilder(f)',a);
assert.ok(a>=0&&b>a);
const fixture=`<!doctype html><meta charset="utf-8"><script type="module" src="/src/balance/experimental-power-loader.mjs"></script><main></main><script>
const data={'Tipo de Carta':'Criatura','Ataque':3,'Defesa':3,'Vida':3,'Custo previsto':7,'Nome da habilidade 1':'Teste','Características':'A'};
const val=k=>data[k]??'', traits=()=>['A'];
${html.slice(a,b)}
window.mount=()=>{document.querySelector('main').replaceChildren();experimentalPanel(document.querySelector('main'))};
</script>`;
const server=http.createServer((req,res)=>{if(req.url==='/'){res.setHeader('Content-Type','text/html');return res.end(fixture)}if(/^\/src\/balance\/[a-z-]+\.mjs$/.test(req.url)){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('.'+req.url))}res.writeHead(404);res.end()});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try {
 browser=await chromium.launch({headless:true});
 const results=[];
 for(const fallback of [false,true]){
  const page=await browser.newPage();
  if(fallback)await page.route('**/experimental-power-loader.mjs',r=>r.abort());
  await page.goto('http://127.0.0.1:'+server.address().port);
  assert.equal(await page.evaluate(()=>!!window.TharisExperimentalPower),!fallback);
  await page.evaluate(()=>window.mount());
  const panel=page.locator('[data-experimental-panel]');
  const read=async()=>JSON.parse((await panel.locator('pre').first().innerText()).split('\nCusto previsto:')[0]);
  assert.equal((await read()).PT,null);
  for(const [name,value] of [['PC — A','2'],['PH — Teste','3'],['PS — avaliação manual','0'],['PE — avaliação manual','0'],['PL — avaliação manual','0']])await panel.locator('label').filter({hasText:name}).locator('input').fill(value);
  const result=await read();assert.equal(result.PT,14);assert.equal(result.suggestedCost,4);
  assert.match(await panel.locator('pre').first().innerText(),/Custo previsto: 7/);
  results.push(result);
  await page.evaluate(()=>{data['Descrição da habilidade 1']='Alterada';document.querySelector('[data-experimental-panel]').refreshExperimental()});
  assert.equal((await read()).components.PH,null);
  await page.close();
 }
 assert.deepEqual(results[0],results[1]);
 console.log('Chromium: module and fallback panel parity, manual cost preserved, PH invalidation passed.');
} finally {await browser?.close();await new Promise(r=>server.close(r))}
