import {canEditForge} from '../identity-v1/profile-ui.mjs';

// Local UI capability only; remote publication remains independently authorized.
if(location.protocol==='https:'&&location.hostname==='lordsaruman.github.io'){
 const style=document.createElement('style');
 style.textContent=`body:not(.td-firebase-forge-admin) #newBtn,
 body:not(.td-firebase-forge-admin) #editSelectedBtn,
 body:not(.td-firebase-forge-admin) #tdEditMasterCard,
 body:not(.td-firebase-forge-admin) #tdForge [data-library-save],
 body:not(.td-firebase-forge-admin) #tdFirebaseForgeEntry,
 body:not(.td-firebase-forge-admin) #tdForge:target{display:none!important}`;
 document.head.append(style);
 function sync(){
  const allowed=canEditForge();
  document.body.classList.toggle('td-firebase-forge-admin',allowed);
  if(!allowed){if(location.hash==='#tdForge')location.hash='sector-library';document.getElementById('modal')?.classList.remove('open')}
 }
 window.addEventListener('td-firebase-profile-change',sync);
 window.addEventListener('hashchange',sync);
 sync();
}
