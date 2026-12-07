/* Tharis Doom V4.5 — independent card mechanics contract. */
(function(root){
'use strict';
const version='4.5';
const keys=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase();
const traits=c=>String(c.trait||'').split(',').map(keys).filter(Boolean);
function validate(card){
 const errors=[],warnings=[], t=traits(card);
 const p=card.traitParameters||{};
 for(const family of ['MULT-ATAQUE','FORTALECER','GENERAL'])if(t.includes(family+' I')&&t.includes(family+' II'))errors.push('Níveis incompatíveis: '+family);
 if(t.includes('MULT-ATAQUE')||t.includes('SACAR'))warnings.push('Característica legada requer revisão individual.');
 if(t.includes('REABASTECER')&&p.REABASTECER==null)warnings.push('REABASTECER: parâmetro N não configurado.');
 if(p.REABASTECER!=null&&(!Number.isSafeInteger(p.REABASTECER)||p.REABASTECER<1))errors.push('REABASTECER: informe inteiro positivo.');
 if(t.includes('ATIRADOR')&&t.some(x=>/^MULT-ATAQUE [I]+$/.test(x)))warnings.push('ATIRADOR com MULT-ATAQUE exige limite explícito na carta.');
 if(t.includes('GUARDIAO')&&!card.guardianProgression)warnings.push('GUARDIÃO: progressão não configurada.');
 const g=card.guardianProgression;
 if(g){if(!Array.isArray(g.levels)||g.levels.length!==3||g.levels.some((l,i)=>l.level!==i+1||l.requiredXP!==[0,3,6][i]))errors.push('GUARDIÃO: níveis devem corresponder a 0/3/6 XP.');
 if(!Array.isArray(g.xpTriggers)||!Array.isArray(g.abilities))errors.push('GUARDIÃO: listas inválidas.');
 else if(!g.xpTriggers.length||!g.abilities.length)warnings.push('GUARDIÃO: gatilhos ou benefícios ainda não configurados.');}
 if(card.abilities!=null&&!Array.isArray(card.abilities))errors.push('Habilidades: lista inválida.');
 return {errors,warnings,valid:errors.length===0};
}
function merge(existing,patch){return {...existing,...patch};}
function guardianTemplate(){return {levels:[{level:1,requiredXP:0},{level:2,requiredXP:3},{level:3,requiredXP:6}],xpTriggers:[],abilities:[]};}
const api={version,validate,merge,guardianTemplate};
if(typeof module==='object'&&module.exports)module.exports=api;else root.TharisCardMechanicsV45=api;
})(typeof globalThis!=='undefined'?globalThis:this);
