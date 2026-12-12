import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const slice = (start, end) => {
 const from = html.indexOf(start);
 const to = html.indexOf(end, from + start.length);
 assert.ok(from >= 0 && to > from, start);
 return html.slice(from, to);
};

test('all executable inline scripts parse', () => {
 for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  if (/\bsrc=|type=["'](?:module|application\/)/i.test(match[1])) continue;
  new vm.Script(match[2]);
 }
});

test('field appearance clamps independently of the complete card', () => {
 const context = vm.createContext({});
 vm.runInContext(slice('function fieldSettings(', 'async function renderFieldImage('), context);
 const settings = context.fieldSettings({zoom:900,x:-200,y:'50'});
 assert.equal(JSON.stringify(settings), JSON.stringify({zoom:220,x:-100,y:0}));
 assert.equal(JSON.stringify(context.fieldSettings()), JSON.stringify({zoom:100,x:0,y:0}));
});

test('publication updates one library ID and retains both modes across reopening', async () => {
 const library = new Map(), drafts = new Map();
 const context = vm.createContext({
  data: { image: 'complete', fieldSource: 'alternate', fieldAppearance: {x:40} },
  save: {}, publish: {}, location: {}, confirm: () => true, status: () => {},
  document: { createElement: () => ({}) },
  crypto: { randomUUID: () => 'one-card' }, uid: () => 'draft-1', window: {},
  draftId: null, fieldSettings: x => x,
  boundedFieldImage: output => output.field,
  renderFieldImage: async (output, source, appearance) => { output.field = source + appearance.x; },
  persistDraft: async v => { drafts.set(v.id, structuredClone(v)); },
  forgeGitSave: async () => {}
 });
 vm.runInContext(`
 const envelope=()=>({id:draftId||uid(),data:JSON.parse(JSON.stringify(data))});
 const masterLibraryCard=()=>({name:'Fixture',image:data.image,imagePath:data.imagePath});
 const restore=v=>{data=v.data;draftId=v.id};
 ` + slice('window.tdOpenMasterCard=card=>', "const publish=document.createElement('button');") +
 slice('publish.onclick=async()=>', 'const modes=q('), context);
 context.window.tdPersistLibraryCard = async card => {
  assert.equal(drafts.get('draft-1').data.libraryCardId, card.id);
  library.set(card.id, { ...library.get(card.id), ...card, imagePath: 'stored/complete.png' });
 };
 await context.publish.onclick();
 let card = library.get('one-card');
 assert.equal(card.image, 'complete');
 assert.equal(card.fieldImage, 'alternate40');
 context.window.tdOpenMasterCard(card);
 assert.equal(context.data.fieldSource, 'alternate');
 assert.equal(context.data.imagePath, 'stored/complete.png');
 context.data.fieldAppearance.x = 60;
 await context.publish.onclick();
 card = library.get('one-card');
 assert.equal(card.fieldImage, 'alternate60');
 assert.equal(card.image, 'complete');
 // Reopen without a new field source: preserve the prior field image instead of blanking it.
 context.data.fieldSource = '';
 context.data.image = '';
 await context.publish.onclick();
 card = library.get('one-card');
 assert.equal(card.fieldImage, 'alternate60');
 assert.equal(card.id, 'one-card');
 assert.equal(library.size, 1);
});

test('the library upsert preserves existing field data on edits through the artisan', async () => {
 const cards = [{id:'fixture', fieldImage:'field', forgeData:{fieldAppearance:{zoom:140}}}];
 const context = vm.createContext({
  cards, tdHomeHost:true, cloudLibraryReady:true, parseTraitNames:()=>[],
  render:()=>{}, updateCardInspector:()=>{},
  $:()=>({classList:{remove(){}}}),
  fetch:async (_url, request)=>({ok:true,json:async()=>({card:JSON.parse(request.body)})})
 });
 vm.runInContext(slice('async function persistLibraryCard(c)', 'window.tdPersistLibraryCard='), context);
 await context.persistLibraryCard({id:'fixture',name:'Updated',image:'complete'});
 assert.equal(cards.length, 1);
 assert.equal(cards[0].fieldImage, 'field');
 assert.equal(cards[0].image, 'complete');
 await context.persistLibraryCard({id:'legacy',name:'Legacy',image:'legacy'});
 assert.equal(cards[1].fieldImage, undefined);
});
