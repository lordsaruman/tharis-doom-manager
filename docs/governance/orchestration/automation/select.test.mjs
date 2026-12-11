import test from 'node:test';import assert from 'node:assert/strict';import {select} from './select.mjs';
const t={id:'p',repo:'r',branch:'pilot',base:'abc',state:'ready',agent:'codex',automationApproved:true};
const q={automationEnabled:true,tasks:[t],locks:[],protectedBranches:['main']};
const allowed=[{repo:'r',branch:'pilot'}],heads={'r@pilot':'abc'};
test('eligible isolated task',()=>assert.deepEqual(select(q,allowed,heads),[t]));
test('disabled, unapproved, stale, locked, protected and dependencies fail closed',()=>{for(const x of [{...q,automationEnabled:false},{...q,tasks:[{...t,automationApproved:false}]},{...q,locks:[{repo:'r',branch:'pilot'}]},{...q,protectedBranches:['pilot']},{...q,tasks:[{...t,dependencies:['missing']}]},{...q,tasks:[{...t,agent:'chatgpt'}]}])assert.deepEqual(select(x,allowed,heads),[]);assert.deepEqual(select(q,allowed,{'r@pilot':'stale'}),[]);assert.deepEqual(select(q,[],heads),[])});
