// Pure transition helper. Caller MUST publish using current blob SHA (CAS).
export function claim(queue,id,agent,head){
 const q=structuredClone(queue),t=q.tasks.find(x=>x.id===id);
 if(!t||t.state!=='ready'||t.agent!==agent||t.base!==head||!t.repo||!t.branch||q.protectedBranches.includes(t.branch))throw Error('ineligible');
 if(q.locks.some(l=>l.repo===t.repo&&l.branch===t.branch))throw Error('locked');
 if((t.dependencies??[]).some(d=>!q.tasks.some(x=>x.id===d&&x.state==='accepted')))throw Error('dependency');
 t.state='claimed';q.locks.push({id,agent,repo:t.repo,branch:t.branch});q.audit.push({event:'claim',id,agent,head});return q;
}
export function releaseForReview(queue,id,agent,evidence){
 const q=structuredClone(queue),t=q.tasks.find(x=>x.id===id);
 if(!t||t.state!=='claimed'||!q.locks.some(l=>l.id===id&&l.agent===agent)||!evidence?.commit||!evidence?.ci)throw Error('missing evidence or ownership');
 t.state='review';t.evidence=evidence;q.locks=q.locks.filter(l=>l.id!==id);q.audit.push({event:'review',id,agent,evidence});return q;
}

// Identity and evidence must be verified by caller against GitHub; strings alone are not authentication.
export function approve(queue,id,reviewer,evidence){
 const q=structuredClone(queue),t=q.tasks.find(x=>x.id===id);
 if(!t||t.state!=='review'||reviewer===t.agent||!reviewer||evidence?.commit!==t.evidence?.commit||evidence?.ci!==t.evidence?.ci||evidence?.conclusion!=='success'||!evidence?.reference)throw Error('invalid review');
 if(t.humanApprovalRequired&&reviewer!=='thiago')throw Error('human approval required');
 t.state='accepted';q.approvals??=[];q.approvals.push({id,reviewer,evidence});q.audit.push({event:'accepted',id,reviewer,evidence});return q;
}
