// Experimental interaction in the supplied metric, not calibrated power.
export function synergyInteraction({base,x,y,combined,metric}={}){
 const validMetric=typeof metric==='string'&&metric.trim().length>0;
 const values=[base,x,y,combined];
 const valid=validMetric&&values.every(v=>typeof v==='number'&&Number.isFinite(v));
 const delta=valid?combined-x-y+base:null;
 const interaction=Number.isFinite(delta)?delta:null;
 return {metric:validMetric?metric.trim():null,interaction,classification:interaction===null?'pending':interaction>0?'positive':interaction<0?'negative':'additive',power:null,requiresCalibration:true};
}
