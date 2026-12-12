import {traitPower} from './power-aggregators.mjs';
// Historical examples only, explicit opt-in; no official coefficients.
export function experimentalPC(selected,entries,attack,enabled=false){
 const manual=traitPower(selected,entries);
 if(!enabled)return manual;
 const rows=manual.rows.map(r=>{
 if(r.value!==null)return {...r,source:'manual'};
 if(Object.hasOwn(entries,r.name)&&String(entries[r.name]??'').trim()!=='')return r;
 if(r.name!=='ATIRADOR'||typeof attack!=='number'||!Number.isFinite(attack)||attack<0)return r;
 return {...r,value:1.2+0.2*attack,source:'experimental-matrix',formula:'1.2+0.2*A',attack};
 });
 const total=rows.length&&rows.every(r=>r.value!==null)?rows.reduce((s,r)=>s+r.value,0):null;
 return {rows,total:Number.isFinite(total)?total:null};
}
