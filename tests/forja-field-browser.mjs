import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const part = (a, b) => {
 const start = html.indexOf(a), end = html.indexOf(b, start + a.length);
 assert.ok(start >= 0 && end > start);
 return html.slice(start, end);
};
const browser = process.argv[2];
assert.ok(browser, 'Provide the Chrome/Chromium executable path');
const temp = mkdtempSync(join(tmpdir(), 'forja-field-browser-'));
try {
 const fixture = join(temp, 'index.html');
 writeFileSync(fixture, `<!doctype html><meta charset="utf-8"><body data-result="pending">
 <section><div class="cardmock"><canvas id="complete"></canvas></div></section>
 <script>
 const canvas=document.querySelector('#complete');
 let data={}, fullRenders=0;
 const val=()=> 'Criatura';
 const status=message=>document.body.dataset.status=message;
 const masterLibraryCard=()=>({type:'Criatura', image:data.image,life:4,cost:2,power:3,defense:5,name:'oculto',trait:'oculto',effect:'oculto',flavor:'oculto'});
 const drawCalls=[];
 ${part('function drawApprovedCreatureStats(', 'function getCreatureRarityFrame(')}
 window.tdMasterDrawFieldFrame=(canvas,card)=>drawApprovedCreatureStats({
  save(){},restore(){},fillText(...args){drawCalls.push(args)}
 },card,canvas.width,canvas.height);
 window.tdMasterDraw=()=>fullRenders++;
 ${part("let visualMode='complete';", 'function preview(){refreshPB();')}
 ${part("const visualControls=document.createElement('div');", 'window.tdOpenMasterCard=card=>')}
 (async()=>{
  const check=(value,label)=>{if(!value)throw Error(label)};
  const swatch=document.createElement('canvas');swatch.width=80;swatch.height=40;
  const ctx=swatch.getContext('2d');ctx.fillStyle='red';ctx.fillRect(0,0,80,40);
  data.image=swatch.toDataURL();
  refreshVisualMode();
  check(fullRenders===1&&!canvas.hidden&&fieldCanvas.hidden,'initial complete mode');
  fieldButton.click();
  check(canvas.hidden&&!fieldCanvas.hidden&&!fieldOptions.hidden,'field controls visible');
  await renderFieldImage(fieldCanvas,data.image,fieldSettings());
  window.tdMasterDrawFieldFrame(fieldCanvas,masterLibraryCard());
  check(fieldCanvas.getContext('2d').getImageData(204,406,1,1).data[0]===255,'field crop drew art');
  check(fieldCanvas.width===408&&fieldCanvas.height===812,'portrait field dimensions');
  const numbers=drawCalls.slice(-4);
  check(numbers.map(a=>a[0]).join('')==='4235','only the four live attributes are drawn');
  check(numbers[0][1]<204&&numbers[1][1]>204&&numbers[0][2]<100&&numbers[3][2]>700,'attribute centers');
  fieldInputs.x.value='42';fieldInputs.x.dispatchEvent(new Event('input'));
  check(data.fieldAppearance.x===42 && data.image===swatch.toDataURL(),'independent appearance');
  check(boundedFieldImage(fieldCanvas).startsWith('data:image/webp'),'rendered field output');
  completeButton.click();
  check(fullRenders===2&&!canvas.hidden&&fieldCanvas.hidden&&fieldOptions.hidden,'back to complete');
  document.body.dataset.result='passed';
 })().catch(error=>document.body.dataset.result=error.message);
 </script>`);
 const result = spawnSync(browser, ['--headless=new', '--disable-gpu', '--no-first-run',
  '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND',
  '--disable-component-update', '--dump-dom', '--virtual-time-budget=3000',
  '--user-data-dir=' + join(temp, 'profile'), pathToFileURL(fixture).href],
 { encoding: 'utf8', timeout: 20000 });
 if (result.error) throw result.error;
 assert.equal(result.status, 0, result.stderr);
 assert.match(result.stdout, /data-result="passed"/);
 console.log('Chromium: mode controls, independent crop, rendered WebP and return to Completo passed.');
} finally {
 rmSync(temp, { recursive: true, force: true, maxRetries: 4, retryDelay: 200 });
}
