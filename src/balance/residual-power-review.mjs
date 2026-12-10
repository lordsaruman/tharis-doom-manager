// Experimental evidence review; never derives a numeric PE or PL.
export function reviewResidualPower(entries){
 if(!Array.isArray(entries))throw new TypeError('entries must be an array');
 const allowed=new Set(['tempo','flexibilidade','territorio']);
 const seen=new Set();
 const rows=entries.map(e=>{
  if(!e||typeof e.id!=='string'||!e.id.trim()||seen.has(e.id))throw new TypeError('unique evidence id required');
  seen.add(e.id);
  const reason=typeof e.evidence==='string'?e.evidence.trim():'';
  const residual=allowed.has(e.dimension)&&reason!==''&&e.excludesPC===true&&e.excludesPH===true&&e.excludesPS===true;
  return {id:e.id,dimension:e.dimension??null,evidence:reason,eligibleForReview:residual};
 });
 return {rows,power:null,requiresCalibration:true};
}
