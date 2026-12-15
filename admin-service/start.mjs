// Only isolated staging is supported. No default project or production fallback.
import {initializeApp} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
import {createAdminServer} from './http.mjs';
import {createCommands} from './commands.mjs';

import {stagingProject} from './project.mjs';
const projectId=stagingProject(process.env);
const {ADMIN_ORIGIN:origin,PORT='8080'}=process.env;
const app=initializeApp({projectId});
const db=getFirestore(app);
const server=createAdminServer({origin,auth:getAuth(app),session:createCommands(db,db.doc('adminWorkspace/staging'))});
server.listen(Number(PORT));
