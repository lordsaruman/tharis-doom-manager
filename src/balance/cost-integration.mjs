import {evaluate} from './experimental-power.mjs';
// Experimental read-only bridge; official cost is never written.
export function integrateCost(card,components,manualCost=null){
 const evaluation=evaluate(card,components??{});
 const intended=typeof manualCost==='number'&&Number.isFinite(manualCost)&&manualCost>=0?manualCost:null;
 return {version:1,status:'experimental',evaluation,intendedCost:intended,officialCostAdjustment:null,requiresReview:evaluation.requiresReview||intended===null};
}
