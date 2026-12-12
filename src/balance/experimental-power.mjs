// Experimental v0.2 — no official cost mutation.
export const thresholds=Object.freeze([3,7,12,17,23,30,38,47,57,68]);
const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
export function basePower(card,weights=null){
 if(card?.type!=='creature')return null;
 const v=[card.A,card.D,card.V];
 if(!v.every(valid))return null;
 const w=weights??[1,1,1];if(!Array.isArray(w)||w.length!==3||!w.every(valid))return null;
 const sum=v.reduce((a,b,i)=>a+b*w[i],0);return valid(sum)?sum:null;
}
export function evaluate(card,components={}){
 const values={PB:basePower(card,components.pbWeights),PC:null,PH:null,PS:null,PE:null,PL:null};
 for(const k of ['PC','PH','PS','PE','PL'])if(valid(components[k]))values[k]=components[k];
 const overlapReview=values.PS>0&&values.PE>0&&components.peExcludesSynergy!==true;
 const missing=Object.keys(values).filter(k=>values[k]===null);
 const sum=missing.length||overlapReview?null:values.PB+values.PC+values.PH+values.PS+values.PE-values.PL;
 const PT=Number.isFinite(sum)?sum:null;
 const index=PT!==null&&PT>0?thresholds.findIndex(x=>x>=PT):-1;
 return {version:1,status:'experimental',components:values,missing,...(overlapReview?{overlapReview:true}:{}),PT,suggestedCost:card?.type==='creature'&&index>=0?index+1:null,requiresReview:PT===null||PT<=0||PT>68};
}
