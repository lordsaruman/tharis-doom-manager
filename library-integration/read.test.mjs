import assert from 'node:assert/strict';
import {loadLibraryCards} from './read.mjs';
const sha='a'.repeat(40),id='fixture';
const catalog={format:'tharis-library-catalog',version:1,cards:[{id,status:'approved',path:'cartas/fixture.tharis.json'}]};
const envelope={format:'tharis-forge-card',version:1,data:{libraryCardId:id},libraryCard:{id,name:'Fixture'}};
const fetcher=async url=>({ok:true,json:async()=>url.includes('/git/ref/')?{object:{sha}}:url.endsWith('catalogo.json')?catalog:envelope});
assert.equal((await loadLibraryCards(fetcher))[0].id,id);
catalog.cards.push(catalog.cards[0]);await assert.rejects(loadLibraryCards(fetcher),/Invalid entry/);
