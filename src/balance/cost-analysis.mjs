import {thresholds} from './experimental-power.mjs';
export function analyzeCost(evaluation,intended){
 const pt=evaluation?.PT;
 const curve=thresholds.map((max,i)=>({cost:i+1,minExclusive:i?thresholds[i-1]:0,max}));
 const status=!Number.isFinite(pt)?'pending':pt<=0?'nonpositive':pt>thresholds.at(-1)?'above-ceiling':'within-curve';
 const validCost=Number.isInteger(intended)&&intended>=1&&intended<=curve.length;
 const cap=validCost?thresholds[intended-1]:null;
 const lower=validCost?(intended===1?0:thresholds[intended-2]):null;
 const efficiency=Number.isFinite(pt)&&validCost?pt/intended:null;
 const utilization=Number.isFinite(pt)&&validCost?pt/cap:null;
 const costAt=p=>p>0&&p<=thresholds.at(-1)?thresholds.findIndex(x=>x>=p)+1:null;
 const sensitivity=Number.isFinite(pt)?[-1,1].map(delta=>({delta,PT:pt+delta,cost:costAt(pt+delta)})):[];
 const suggestions=[];
 if(status==='above-ceiling')suggestions.push('Reduzir PT em pelo menos '+(pt-thresholds.at(-1))+' ou revisar excepcionalmente; não extrapolar a curva.');
 if(status==='nonpositive')suggestions.push('Revisar componentes e limitações; custo zero não é inferido.');
 if(intended===0)suggestions.push('Custo zero exige revisão específica; eficiência por custo indisponível.');
 else if(intended!==null&&!validCost)suggestions.push('Custo pretendido fora da curva inteira de 1 a 10; revisar.');
 if(status==='within-curve'&&validCost&&pt>cap)suggestions.push('Reduzir PT em pelo menos '+(pt-cap)+' ou revisar custo pretendido.');
 if(status==='within-curve'&&validCost&&pt<=lower)suggestions.push('Revisar custo pretendido ou justificar margem de poder.');
 return {curve,status,efficiency,utilization,sensitivity,suggestions,headroom:Number.isFinite(pt)&&validCost?cap-pt:null,requiresReview:status!=='within-curve'||!validCost};
}
