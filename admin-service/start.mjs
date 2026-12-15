// Only isolated staging is supported. No default project or production fallback.
import {initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {createAdminServer} from './http.mjs';
import {createCommands} from './commands.mjs';

const {ADMIN_STAGING_PROJECT:projectId,ADMIN_ORIGIN:origin,PORT='8080'}=process.env;
if(!projectId||process.env.GOOGLE_CLOUD_PROJECT!==projectId||process.env.ADMIN_ENVIRONMENT!=='staging'||
   process.env.FIREBASE_AUTH_EMULATOR_HOST||process.env.FIRESTORE_EMULATOR_HOST)
 throw Error('Explicit isolated staging project required');
const app=initializeApp({projectId});
const db=getFirestore(app);
const server=createAdminServer({origin,auth:getAuth(app),session:createCommands(db,db.doc('adminWorkspace/staging'))});
server.listen(Number(PORT));
