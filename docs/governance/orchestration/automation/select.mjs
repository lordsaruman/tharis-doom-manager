// Read-only pilot selector. Never launches Codex or writes to GitHub.
export function select(queue,allowed,heads){
 if(queue.automationEnabled!==true)return [];
 return queue.tasks.filter(t=>t.state==='ready'&&t.agent==='codex'&&t.automationApproved===true&&allowed.some(a=>a.repo===t.repo&&a.branch===t.branch)&&!queue.protectedBranches.includes(t.branch)&&heads[t.repo+'@'+t.branch]===t.base&&!queue.locks.some(l=>l.repo===t.repo&&l.branch===t.branch)&&(t.dependencies??[]).every(id=>queue.tasks.some(d=>d.id===id&&d.state==='accepted')));
}
