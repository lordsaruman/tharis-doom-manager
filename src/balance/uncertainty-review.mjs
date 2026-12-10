// Qualitative experimental uncertainty; no probability or cost adjustment.
export function reviewUncertainty(memory,scenarios=[]){
 const missing=Array.isArray(memory?.missing)?[...memory.missing]:[];
 const totals=scenarios.map(s=>s?.PT).filter(n=>typeof n==='number'&&Number.isFinite(n));
 return {status:'experimental',missing,uncalibrated:true,overlapReview:memory?.overlapReview===true,scenarioCount:totals.length,observedRange:totals.length>=2?{min:Math.min(...totals),max:Math.max(...totals)}:null,requiresReview:true,confidenceInterval:null,costAdjustment:null};
}
