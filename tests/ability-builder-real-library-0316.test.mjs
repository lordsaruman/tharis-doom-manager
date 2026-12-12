import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const reviewPath = new URL('../data/balance/library-ability-review.json', import.meta.url);
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const review = JSON.parse(fs.readFileSync(reviewPath, 'utf8'));
const start = html.indexOf('function abilityBuilder(f)');
const end = html.indexOf("function render(){q('.stage')", start);
assert.ok(start >= 0 && end > start, 'existing builder must remain available');
const builderSource = html.slice(start, end);

test('03.16: real Lady Jocasta entry remains unapproved and identifies unresolved ability parameters', () => {
  assert.equal(review.entries.length, 47, 'existing reviewed-library sample size');
  const lady = review.entries.find(e => e.name === "Lady Jocasta D'Meer");
  assert.ok(lady, 'must read the original source record');
  assert.equal(lady.id, 'd00e296c-4cd3-4f56-8c26-9c29c6999479');
  assert.equal(lady.trait, 'ESCUDO DIVINO');
  assert.equal(lady.structuredAbility, null, 'source must not be silently promoted');
  assert.equal(lady.status, 'analise_proposta');
  assert.match(lady.effect, /DOMO DE PLATINA/);
  assert.match(lady.effect, /VOZ DE BAHAMAS/);
  assert.match(lady.openQuestions, /allegiance/);
  const result = new Function('lady', `
    class E {
      constructor(tag) { this.tag=tag; this.children=[]; this.value=''; this.textContent=''; this.disabled=false; }
      append(e) { e.parent=this; this.children.push(e); }
      setAttribute() {}
      remove() { if(this.parent) this.parent.children=this.parent.children.filter(e=>e!==this); }
    }
    const document={createElement:t=>new E(t)};
    const secondary=lady.effect.split('♦ VOZ DE BAHAMAS ♦')[1].trim();
    let data={abilityBuilderDraftV1:{
      version:1,conditions:0,effects:1,
      values:{
        Nome:'DOMO DE PLATINA',
        Gatilho:'Entrada em campo',
        Categoria:'Conceder característica',
        Característica:'BARREIRA',
        Alvos:'todos',
        Cobertura:'Todos',
        'Efeito 1':'VOZ DE BAHAMAS — '+secondary
      }
    }};
    ${builderSource}
    const root=new E('div');abilityBuilder(root);
    const nodes=(e)=>[e,...e.children.flatMap(nodes)];
    const all=nodes(root);
    const button=all.find(e=>e.tag==='button'&&e.textContent==='Validar habilidade');
    if(!button)throw Error('missing validation button');
    button.onclick();
    const messages=all.filter(e=>typeof e.textContent==='string').map(e=>e.textContent);
    const state=data.abilityBuilderDraftV1;
    return {messages,triggerId:state.triggerId,effectId:state.effectId,additional:state.additionalEffects,values:state.values};
  `)(lady);
  assert.equal(result.triggerId, 'field.enter');
  assert.equal(result.effectId, 'grant.trait');
  assert.ok(result.messages.some(m=>m.includes('concessão coletiva: revisar vínculo dos alvos e inclusão da própria carta')), 'unspecified all-target allegiance/self must remain pending');
  assert.ok(result.messages.some(m=>m.includes('categoria dos efeitos adicionais')), 'the second ability cannot be silently classified');
  assert.equal(result.additional.length, 1);
  assert.equal(result.additional[0].effectId, null);
  assert.match(result.additional[0].description, /Saca Guardião de Platina/);
  assert.equal(result.values.Alvos, 'todos');
  assert.equal(result.values['Vínculo do alvo']??'', '');
  assert.equal(result.values['Incluir a própria carta']??'', '');
  assert.equal(lady.structuredAbility, null);
});

test('03.16: other review entries remain proposals rather than official ability definitions', () => {
  const nimui=review.entries.find(e=>e.name==='Nimui, Espectro da Vingança');
  assert.ok(nimui);
  assert.match(nimui.openQuestions, /imunidades/);
  assert.equal(nimui.structuredAbility,null);
  assert.equal(review.entries.filter(e=>e.structuredAbility!==null).length,0);
});
