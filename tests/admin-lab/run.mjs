// Run inside Firebase CLI emulators:exec using the firebase.admin-lab.json.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const cwd=fileURLToPath(new URL('../../',import.meta.url));
if(process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:18487'||
   process.env.FIREBASE_AUTH_EMULATOR_HOST!=='127.0.0.1:19099'){
 throw Error('Use the dedicated local emulators for demo-tharis.');
}
for(const file of ['firebase/test-rules.mjs','tests/admin-lab/test.mjs',
                   'tests/admin-lab/auth-test.mjs','tests/admin-lab/http-test.mjs','tests/identity-profile-browser.mjs']){
 const result=spawnSync(process.execPath,[file],{
  cwd,stdio:'inherit',env:{...process.env,TD_ADMIN_LAB:'1'}
 });
 if(result.error)throw result.error;
 if(result.status!==0)throw Error('Failed: '+file);
}
