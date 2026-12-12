import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
const root=process.cwd();
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg'};
const server=http.createServer((req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');
 const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
 if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({headless:true});
 const origin='http://127.0.0.1:'+server.address().port;
 for(const fallback of [false,true]){
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 await page.route('**/*',r=>{const url=r.request().url();return !url.startsWith(origin+'/')||(fallback&&url.endsWith('/experimental-power-loader.mjs'))?r.abort():r.continue()});
 await page.addInitScript(()=>localStorage.setItem('tdForgeDraft',JSON.stringify({'Nome da Carta':'Teste CI','Tipo de Carta':'Criatura','Ataque':3,'Defesa':3,'Vida':3,'Custo previsto':7,'Nome da habilidade 1':'Teste','Características':'A',experimentalPowerV1:{uncertaintyScenariosV1:[{PT:99,assumption:'invalid',source:'CI',components:{PB:0,PC:0,PH:0,PS:0,PE:0,PL:0}}]}})));
 await page.goto(origin+'/#tdForge',{waitUntil:'load'});
 assert.equal(await page.evaluate(()=>!!window.TharisExperimentalPower),!fallback);
 if(!fallback)assert.equal(await page.evaluate(()=>typeof window.TharisExperimentalPower.mountExperimentalPanel),'function');
 const forge=page.locator('#tdForge');
 await forge.waitFor({state:'visible'});
 const steps=forge.locator('.steps button');
 assert.equal(await steps.count(),10);
 for(let i=0;i<10;i++){
 await steps.nth(i).click();
 assert.equal(await forge.locator('.stage').innerText(),'ETAPA '+(i+1)+' / 10');
 }
 await steps.nth(3).click();
 assert.equal(await forge.locator('[data-experimental-panel]').count(),0,'builder must not mix with Habilidades 1 e 2');
 assert.equal(await forge.locator('input').count()>0,true);
 await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);
 assert.equal(await forge.locator('[data-experimental-panel]').count(),1,'builder has its own stage');
 assert.ok(await forge.locator('.layout > main.paper > .fields > section.td-ability-builder').count()>=1,'builder must appear in its dedicated stage');
 const actionButtons=forge.locator('footer > button');
 assert.equal(await actionButtons.count(),5);
 const rowTops=await actionButtons.evaluateAll(buttons=>buttons.map(b=>Math.round(b.getBoundingClientRect().top)));
 assert.equal(new Set(rowTops).size,1,'five footer buttons must remain on one row');
 await steps.nth(2).click();
 const layout=forge.locator('[data-trait-layout]');
 const visual=layout.locator('[data-trait-setting="text"]');
 const catalog=forge.locator('.master-traits input');
 if(!fallback){
 const pick=forge.locator('.master-traits').getByRole('checkbox',{name:'ATIRADOR',exact:true});
 const legacy=forge.locator('.master-traits').getByRole('checkbox',{name:'A',exact:true});
 if(await legacy.count())await legacy.uncheck();
 await pick.check();
 await steps.nth(4).click();
 assert.equal(await forge.locator('.td-forge-advanced').evaluate(e=>e.open),false);
 assert.equal(await forge.locator('.td-forge-overview').isVisible(),true);
 const pcPanel=forge.locator('[data-experimental-panel]');
 const pcRead=async()=>JSON.parse((await pcPanel.locator('pre').first().textContent()).split('\nCusto previsto:')[0]).components.PC;
 assert.ok(Math.abs((await pcRead())-1.8)<1e-9);
 await steps.nth(2).click();
 await pick.uncheck();
 await steps.nth(4).click();
 assert.equal(await pcRead(),0);
 await steps.nth(2).click();
 await page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('tdForgeDraft'));d['Características']='A';localStorage.setItem('tdForgeDraft',JSON.stringify(d))});
 await page.reload({waitUntil:'load'});
 await steps.nth(2).click();
 }
 const picks=await catalog.count();
 assert.ok(picks>2);
 const canvas=forge.locator('.master-canvas');
 const renderCalls=async()=>page.evaluate(()=>{
  const calls=[];
  const proto=CanvasRenderingContext2D.prototype;
  const fill=proto.fillText;
  proto.fillText=function(text,x,y,...args){calls.push({text,x,y,align:this.textAlign,font:this.font});return fill.call(this,text,x,y,...args)};
  try{window.tdMasterDraw(document.querySelector('.master-canvas'),{type:'Criatura',rarity:'Bronze',name:'Nome de teste',trait:'BARREIRA, ATIRADOR, GUARDIÃO',effect:'HABILIDADE',traitLayout:{}})}finally{proto.fillText=fill}
  return calls;
 });
 const calls=await renderCalls();
 const trait=calls.filter(call=>/BARREIRA|ATIRADOR|GUARDIÃO/.test(call.text));
 assert.ok(trait.length>0);
 assert.ok(trait.every(call=>call.y>771*.64&&call.y<771*.70));
 const baseline=await canvas.evaluate(el=>el.toDataURL());
 await visual.fill('Características visuais de teste');
 await layout.locator('[data-trait-setting="font"]').selectOption('sans');
 await layout.locator('[data-trait-setting="align"]').selectOption('right');
 assert.notEqual(await canvas.evaluate(el=>el.toDataURL()),baseline);
 for(const [k,value] of [['size','115'],['x','3'],['y','1'],['spacing','130']])
  await layout.locator('[data-trait-setting="'+k+'"]').evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input'))},value);
 const traitsDownloadPromise=page.waitForEvent('download');
 await forge.getByRole('button',{name:'Exportar carta',exact:true}).click();
 const traitsDownload=await traitsDownloadPromise;
 const traitsExported=JSON.parse(fs.readFileSync(await traitsDownload.path(),'utf8'));
 assert.equal(traitsExported.data['Características'],'A');
 assert.deepEqual(traitsExported.data.traitLayout,{size:115,x:3,y:1,spacing:130,text:'Características visuais de teste',font:'sans',align:'right'});
 await layout.getByRole('button',{name:'Restaurar aparência'}).click();
 assert.equal(await visual.inputValue(),'');
 assert.equal(await layout.locator('[data-trait-setting="align"]').inputValue(),'center');
 await visual.fill('Rascunho com visual próprio');
 await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);
 const panel=forge.locator('[data-experimental-panel]');await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);
 await panel.waitFor({state:'visible'});
 assert.equal(await panel.count(),1);
 assert.equal(JSON.parse(await panel.locator('[data-uncertainty-review] pre').innerText()).rejectedStoredScenarios,1,'initial persisted rejection');
 assert.equal(await panel.evaluate(el=>typeof el.refreshExperimental),'function');
 assert.equal(await panel.locator('select').count(),3);
 const read=async()=>JSON.parse((await panel.locator('pre').first().textContent()).split('\nCusto previsto:')[0]);
 assert.equal((await read()).PT,null);
 for(const [name,value] of [['PC — A','2'],['PH — Teste','3'],['PS — avaliação manual','0'],['PE — avaliação manual','0'],['PL — avaliação manual','0']])await panel.locator('label').filter({hasText:name}).locator('input').fill(value);
 assert.equal((await read()).PT,14);
 assert.equal((await read()).suggestedCost,4);
 assert.match(await panel.locator('pre').first().textContent(),/Custo previsto: 7/);
 const synergy=forge.locator('[data-synergy-scenario]');
 assert.equal(await synergy.count(),fallback?0:1);
 if(!fallback){
 for(const [label,value] of [['Rodada','1'],['Posição','frente'],['Custo','3'],['Adversário','teste'],['Vida disponível','8'],['Efeito X','X'],['Efeito Y','Y'],['Métrica comum','dano'],['Base','2'],['X isolado','4'],['Y isolado','5'],['X + Y','9']])await synergy.locator('label').filter({hasText:label}).locator('input').fill(value);
 assert.equal(JSON.parse(await synergy.locator('pre').innerText()).interaction,2);
 const field=label=>synergy.locator('label').filter({hasText:label}).locator('input');
 const scenario=async()=>JSON.parse(await synergy.locator('pre').innerText());
 await field('X + Y').fill('7');assert.equal((await scenario()).classification,'additive');
 await field('X + Y').fill('6');assert.equal((await scenario()).classification,'negative');
 await field('X + Y').fill('');assert.equal((await scenario()).interaction,null);
 await field('X + Y').fill('9');
 await field('Adversário').fill('');assert.equal((await scenario()).interaction,null);
 await field('Adversário').fill('teste');assert.equal((await scenario()).interaction,2);
 assert.equal((await scenario()).power,null);
 assert.equal((await read()).PT,14);

 assert.equal(JSON.parse(await synergy.locator('pre').innerText()).power,null);
 assert.equal((await read()).PT,14);
 }
 // Rebuild the panel after navigating away: the same draft must retain its evaluations.
 await steps.nth(0).click();
 await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);
 await panel.waitFor({state:'visible'});
 assert.equal((await read()).PT,14);
 assert.equal((await read()).suggestedCost,4);
 assert.match(await panel.locator('pre').first().textContent(),/Custo previsto: 7/);
 for(const [name,value] of [['PC — A','2'],['PH — Teste','3'],['PS — avaliação manual','0'],['PE — avaliação manual','0'],['PL — avaliação manual','0']])assert.equal(await panel.locator('label').filter({hasText:name}).locator('input').inputValue(),value);
 {
 const ps=panel.locator('label').filter({hasText:'PS — avaliação manual'}).locator('input');
 const pe=panel.locator('label').filter({hasText:'PE — avaliação manual'}).locator('input');
 const residual=panel.locator('label').filter({hasText:'PE residual:'}).locator('input');
 await ps.fill('2');await pe.fill('3');
 assert.equal((await read()).PT,null);assert.equal((await read()).overlapReview,true);
 assert.match(await panel.locator('pre').first().textContent(),/PT bloqueado/);
 await residual.check();assert.equal((await read()).PT,19);
 await steps.nth(0).click();await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);
 assert.equal(await residual.isChecked(),true);assert.equal((await read()).PT,19);
 await residual.uncheck();assert.equal((await read()).PT,null);
 await residual.check();await ps.fill('0');await pe.fill('0');
 }
 const review=panel.locator('[data-pe-review]');
 const reviewStatus=review.locator('[data-pe-review-status]');
 assert.match(await reviewStatus.innerText(),/incompleta/);
 for(const [label,value] of [['Dimensão','tempo'],['Evidência estratégica','ação antecipada'],['Contexto e comparação','rodada 2'],['Contrajogo ou limitação','remoção'],['Fonte ou referência','playtest inicial']])await review.locator('label').filter({hasText:label}).locator('input').fill(value);
 for(const k of ['PC','PH','PS','PL'])await review.locator('label').filter({hasText:'exclui '+k}).locator('input').check();
 assert.match(await reviewStatus.innerText(),/Elegível/);assert.equal((await read()).PT,14);
 await steps.nth(0).click();await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);assert.match(await reviewStatus.innerText(),/Elegível/);
 await review.getByRole('button',{name:'Adicionar evidência PE',exact:true}).click();
 const second=review.locator('[data-pe-entry="pe-1"]');
 await second.locator('label').filter({hasText:'Evidência estratégica'}).locator('input').fill('segunda evidência');
 await second.locator('label').filter({hasText:'Fonte ou referência'}).locator('input').fill('playtest 01');
 await steps.nth(0).click();await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);
 assert.equal(await second.locator('label').filter({hasText:'Fonte ou referência'}).locator('input').inputValue(),'playtest 01');
 assert.equal(await review.locator('[data-pe-entry]').count(),2);
 assert.match(await reviewStatus.first().innerText(),/Elegível/);
 const pl=panel.locator('[data-pl-review]');
 const plStatus=pl.locator('[data-pl-review-status]');
 for(const [label,value] of [['Restrição PL','sacrifício'],['Contexto PL','rodada 2'],['Comparação sem restrição','sem sacrifício'],['Ônus observado','perda de criatura'],['Referência PL','playtest'],['Classificação PL','onerosa'],['Avaliação compensatória','none']])await pl.locator('label').filter({hasText:label}).locator('input').fill(value);
 for(const label of ['PL: exclui PH','PL: exclui PE','PL: benefício compensatório revisado'])await pl.locator('label').filter({hasText:label}).locator('input').check();
 assert.match(await plStatus.innerText(),/Elegível/);assert.equal((await read()).PT,14);
 await steps.nth(0).click();await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);assert.match(await plStatus.innerText(),/Elegível/);
 await pl.getByRole('button',{name:'Adicionar limitação PL',exact:true}).click();
 const plSecond=pl.locator('[data-pl-entry="pl-1"]');
 await plSecond.locator('label').filter({hasText:'Restrição PL'}).locator('input').fill('segunda restrição');
 const editor=panel.locator('[data-coefficient-editor]');
 const ef=label=>editor.locator('label').filter({hasText:label}).locator('input');
 await ef('Perfil experimental').fill('teste-ci');await editor.getByRole('button',{name:'Abrir ou criar perfil'}).click();
 await ef('Valor experimental').fill('2');await ef('Justificativa experimental').fill('teste CI');await editor.getByRole('button',{name:'Salvar coeficiente'}).click();
 assert.equal(JSON.parse(await editor.locator('pre').innerText()).comparison.experimental,12);
 await steps.nth(0).click();await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);assert.equal(await ef('Perfil experimental').inputValue(),'teste-ci');
 const memory=panel.locator('[data-calculation-memory]');await memory.locator('textarea').fill('memória CI');await memory.getByRole('button',{name:'Salvar memória',exact:true}).click();assert.equal(JSON.parse(await memory.locator('pre').innerText()).PT,fallback?14:17);
 await memory.getByRole('button',{name:'Salvar memória',exact:true}).click();await memory.getByRole('button',{name:'Comparar últimas avaliações'}).click();assert.equal(JSON.parse(await memory.locator('pre').innerText()).PT,0);await memory.getByRole('button',{name:'Reproduzir memória'}).click();assert.equal(JSON.parse(await memory.locator('pre').innerText()).consistent,true);
 await memory.locator('select').nth(0).selectOption('0');await memory.locator('select').nth(1).selectOption('1');await memory.getByRole('button',{name:'Comparar avaliações selecionadas'}).click();assert.equal(JSON.parse(await memory.locator('pre').innerText()).PT,0);
 const uncertainty=panel.locator('[data-uncertainty-review]');const uf=name=>uncertainty.locator('label').filter({hasText:name}).locator('input');
 for(const pt of ['12','18']){await uf('PT do cenário').fill(pt);await uf('Premissa do cenário').fill('hipótese '+pt);await uf('Referência do cenário').fill('teste CI');await uncertainty.getByRole('button',{name:'Adicionar cenário'}).click()}
 assert.deepEqual(JSON.parse(await uncertainty.locator('pre').innerText()).observedRange,{min:12,max:18});assert.equal(JSON.parse(await uncertainty.locator('pre').innerText()).rejectedStoredScenarios,1);assert.equal(JSON.parse(await uncertainty.locator('pre').innerText()).scenarios[0].kind,'declared');
 // Save locally, reload, and reopen through the actual draft dialog.
 await page.on('dialog',d=>d.accept());
 await forge.locator('[data-save]').click();
 await page.waitForFunction(()=>document.querySelector('#tdForge [role=status]')?.textContent.includes('Cópia local salva')||document.querySelector('#tdForge [role=status]')?.textContent.includes('Rascunho salvo'));
 await page.reload({waitUntil:'load'});
 await forge.getByRole('button',{name:'Rascunhos salvos',exact:true}).click();
 const dialog=forge.locator('.td-drafts-dialog');
 await dialog.waitFor({state:'visible'});
 await dialog.locator('.td-draft-row').filter({hasText:'Teste CI'}).first().getByRole('button',{name:'Avaliar / editar'}).click();
 await steps.nth(2).click();
 assert.equal(await visual.inputValue(),'Rascunho com visual próprio');
 assert.equal(await forge.locator('.master-traits input:checked').count(),1);
 await steps.nth(4).click(); await forge.locator('.td-forge-advanced').evaluate(e=>e.open=true);
 await panel.waitFor({state:'visible'});
 assert.equal((await read()).PT,fallback?14:17);
 assert.match(await panel.locator('pre').first().textContent(),/Custo previsto: 7/);
 if(!fallback)assert.equal(JSON.parse(await synergy.locator('pre').innerText()).interaction,2);
 assert.equal(await panel.locator('label').filter({hasText:'PE residual:'}).locator('input').isChecked(),true);
 assert.equal(await review.locator('[data-pe-entry]').count(),2);
 assert.equal(await second.locator('label').filter({hasText:'Fonte ou referência'}).locator('input').inputValue(),'playtest 01');
 await second.getByRole('button',{name:'Excluir evidência',exact:true}).click();
 assert.equal(await review.locator('[data-pe-entry]').count(),1);
 assert.match(await reviewStatus.innerText(),/Elegível/);
 assert.equal(await pl.locator('[data-pl-entry]').count(),2);
 assert.equal(await plSecond.locator('label').filter({hasText:'Restrição PL'}).locator('input').inputValue(),'segunda restrição');
 await plSecond.getByRole('button',{name:'Excluir limitação',exact:true}).click();
 assert.match(await plStatus.innerText(),/Elegível/);
 assert.equal(await pl.locator('label').filter({hasText:'Restrição PL'}).locator('input').inputValue(),'sacrifício');
 assert.equal(await ef('Perfil experimental').inputValue(),'teste-ci');
 assert.equal(JSON.parse(await editor.locator('pre').innerText()).comparison.experimental,12);
 await ef('Justificativa experimental').fill('restaurar');await editor.getByRole('button',{name:'Restaurar coeficiente'}).click();assert.equal(JSON.parse(await editor.locator('pre').innerText()).comparison.experimental,9);assert.equal((await read()).PT,14);
 await ef('Parâmetro experimental').fill('PH.efeitos.dano');await ef('Valor experimental').fill('2');await ef('Justificativa experimental').fill('PH CI');await editor.getByRole('button',{name:'Salvar coeficiente'}).click();
 assert.equal(JSON.parse(await editor.locator('pre').innerText()).phComparison.experimental,2);
 const downloadPromise=page.waitForEvent('download');await editor.getByRole('button',{name:'Exportar perfil JSON'}).click();const download=await downloadPromise;assert.equal(download.suggestedFilename(),'perfil-experimental.json');const exported=JSON.parse(fs.readFileSync(await download.path(),'utf8'));assert.equal(exported.values['PH.efeitos.dano'],2);assert.equal(exported.status,'experimental');
 assert.equal(await memory.locator('textarea').inputValue(),'memória CI');assert.ok((await memory.innerText()).includes('Avaliações salvas: 2'));const memoryDownload=page.waitForEvent('download');await memory.getByRole('button',{name:'Exportar memória JSON'}).click();assert.equal((await memoryDownload).suggestedFilename(),'memoria-calculo.json');
 assert.equal(JSON.parse(await uncertainty.locator('pre').innerText()).scenarioCount,2);
 // Editing a declared (manual) scenario must replace rather than duplicate the entry.
 await uf('Índice do cenário').fill('1');await uncertainty.getByRole('button',{name:'Editar cenário',exact:true}).click();
 await uf('PT do cenário').fill('11');await uf('Premissa do cenário').fill('hipótese revisada');
 await uncertainty.getByRole('button',{name:'Adicionar cenário',exact:true}).click();
 let ur=JSON.parse(await uncertainty.locator('pre').innerText());assert.equal(ur.scenarioCount,2);assert.equal(ur.scenarios[0].PT,11);assert.equal(ur.scenarios[0].assumption,'hipótese revisada');
 await uf('Índice do cenário').fill('2');await uncertainty.getByRole('button',{name:'Editar cenário',exact:true}).click();
 await uncertainty.getByRole('button',{name:'Cancelar edição',exact:true}).click();assert.equal(await uf('PT do cenário').inputValue(),'');
 await uf('PT do cenário').fill('19');await uf('Premissa do cenário').fill('hipótese nova');await uf('Referência do cenário').fill('teste CI');
 await uncertainty.getByRole('button',{name:'Adicionar cenário',exact:true}).click();ur=JSON.parse(await uncertainty.locator('pre').innerText());assert.equal(ur.scenarioCount,3);assert.equal(ur.scenarios[1].PT,18);assert.equal(ur.scenarios[2].PT,19);
 await uf('Índice do cenário').fill('3');await uncertainty.getByRole('button',{name:'Excluir cenário',exact:true}).click();
 assert.equal(JSON.parse(await uncertainty.locator('pre').innerText()).scenarioCount,2);
 for(const [k,v] of Object.entries({PB:9,PC:2,PH:3,PS:0,PE:0,PL:1}))await uncertainty.getByText('Cenário '+k,{exact:true}).locator('input').fill(String(v));await uf('Premissa do cenário').fill('parametrizado');await uf('Referência do cenário').fill('CI');await uncertainty.getByRole('button',{name:'Salvar cenário parametrizado'}).click();assert.equal(JSON.parse(await uncertainty.locator('pre').innerText()).scenarios[2].PT,13);assert.equal(JSON.parse(await uncertainty.locator('pre').innerText()).scenarios[2].kind,'calculated');await uf('Índice do cenário').fill('3');await uncertainty.getByRole('button',{name:'Editar cenário',exact:true}).click();await uncertainty.getByText('Cenário PL',{exact:true}).locator('input').fill('2');await uncertainty.getByRole('button',{name:'Salvar cenário parametrizado'}).click();assert.equal(JSON.parse(await uncertainty.locator('pre').innerText()).scenarios[2].PT,12);await uncertainty.getByRole('button',{name:'Excluir cenário',exact:true}).click();assert.equal(JSON.parse(await uncertainty.locator('pre').innerText()).scenarioCount,2);const ud=page.waitForEvent('download');await uncertainty.getByRole('button',{name:'Exportar incerteza JSON'}).click();const uncertaintyDownload=await ud;assert.equal(uncertaintyDownload.suggestedFilename(),'incerteza-experimental.json');assert.equal(JSON.parse(fs.readFileSync(await uncertaintyDownload.path(),'utf8')).rejectedStoredScenarios,1);assert.equal((await read()).PT,14);
 if(!fallback){
 // Complementary automatic scenario in the real panel, isolated from previous manual fixture.
 const synthetic=await browser.newPage();
 await synthetic.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await synthetic.addInitScript(()=>{
 if(sessionStorage.getItem('auto-seeded'))return;
 sessionStorage.setItem('auto-seeded','1');
 const state={version:1,effectId:'damage',triggerId:'field.enter',effects:1,conditions:0,values:{Nome:'Composto CI',Gatilho:'Entrada em campo',Categoria:'Dano','Categoria do efeito 1':'Cura','Intensidade do efeito 1':'2','Frequência do efeito 1':'Na entrada','Duração do efeito 1':'Instantâneo','Frequência':'Na entrada','Duração':'Instantâneo','Cobertura':'Individual','Quantidade de alvos':'1','Método de seleção':'determinado',Intensidade:'3'},additionalEffects:[{slot:1,effectId:'heal',intensity:'2',frequency:'Na entrada',duration:'Instantâneo'}]};
 localStorage.setItem('tdForgeDraft',JSON.stringify({'Nome da Carta':'Automática CI','Tipo de Carta':'Criatura','Ataque':4,'Defesa':3,'Vida':3,'Custo previsto':4,'Características':'ATIRADOR',abilityBuilderDraftV1:state,experimentalPowerV1:{autoPC:true,phMode:'structured',PS:1,residualNumericV1:{confirmPE:true,confirmPL:true,pe:{imediato:5,inicial:2,sinergia:0,flexibilidade:0,exploracao:0},pl:{condicao_moderada:0,condicao_dificil:0,posicionamento:0,nao_ataca:0,descarte:2,sacrificio:0,autodestruicao:0,dependencia:0}}}}));
 });
 await synthetic.goto(origin+'/#tdForge',{waitUntil:'load'});
 const sf=synthetic.locator('#tdForge');await sf.locator('.steps button').nth(4).click(); await page.locator('.td-forge-advanced').evaluate(e=>e.open=true).catch(()=>{});
 const sp=sf.locator('[data-experimental-panel]');await sf.locator('.td-forge-advanced').evaluate(e=>e.open=true);
 const field=name=>sp.locator('label').filter({hasText:name}).locator('input');
 await field('PH composto: confirmo').check();
 for(const id of ['primary','1']){await field('PH '+id+' — Grupo').fill('a');await field('PH '+id+' — Modo').fill('cumulative');await field('PH '+id+' — Probabilidade').fill(id==='primary'?'1':'0.5');}
 const sr=async()=>JSON.parse((await sp.locator('pre').first().textContent()).split('\nCusto previsto:')[0]);
 assert.ok(Math.abs((await sr()).PT-19.7)<1e-8);assert.equal((await sr()).suggestedCost,5);
 const preview=sp.locator('[data-cost-preview-result]');assert.match(await preview.innerText(),/Eficiência PT\/custo:/);assert.match(await preview.innerText(),/Sensibilidade/);assert.match(await preview.innerText(),/Reduzir PT/);
 const sm=sp.locator('[data-calculation-memory]');await sm.locator('textarea').fill('auto CI');await sm.getByRole('button',{name:'Salvar memória',exact:true}).click();await sm.getByRole('button',{name:'Reproduzir memória'}).click();assert.equal(JSON.parse(await sm.locator('pre').innerText()).consistent,true);
 await synthetic.on('dialog',d=>d.accept());await sf.locator('[data-save]').click();await synthetic.waitForFunction(()=>/Cópia local salva|Rascunho salvo/.test(document.querySelector('#tdForge [role=status]')?.textContent??''));
 await synthetic.reload({waitUntil:'load'});await sf.getByRole('button',{name:'Rascunhos salvos',exact:true}).click();await sf.locator('.td-draft-row').filter({hasText:'Automática CI'}).first().getByRole('button',{name:'Avaliar / editar'}).click();await sf.locator('.steps button').nth(4).click(); await page.locator('.td-forge-advanced').evaluate(e=>e.open=true).catch(()=>{});assert.ok(Math.abs((await sr()).PT-19.7)<1e-8);assert.match(await sp.locator('pre').first().textContent(),/Custo previsto: 4/);
 await synthetic.close();
 }
 await page.close();
 }
 console.log('Full HTML: nine stages, module/fallback and experimental panel passed. Draft navigation retention passed.');
}finally{await browser?.close();await new Promise(r=>server.close(r))}
