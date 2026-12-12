import {validateEnvelope} from './library.mjs';
export function preparePublication(envelope){
 const id=envelope?.data?.libraryCardId;
 if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,128}$/.test(id))throw Error('Invalid identity');
 validateEnvelope(envelope,id);
 return {path:'cartas/'+id+'.tharis.json',content:JSON.stringify(envelope,null,2)+'\n'};
}
// Authentication and commit confirmation occur on GitHub, not in the browser application.
export function reviewUrl(){return 'https://github.com/lordsaruman/tharis-doom-library/tree/preview/library-v1';}
