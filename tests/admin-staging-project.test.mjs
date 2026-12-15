import {test} from 'node:test';
import assert from 'node:assert/strict';
import {stagingProject} from '../admin-service/project.mjs';

test('Only the separate staging project can start the deployed service',()=>{
 const project='tharis-doom-staging';
 const env={ADMIN_STAGING_PROJECT:project,GOOGLE_CLOUD_PROJECT:project,ADMIN_ENVIRONMENT:'staging',ADMIN_ORIGIN:'https://staging.test.invalid'};
 assert.equal(stagingProject(env),project);
 for(const override of [
  {ADMIN_STAGING_PROJECT:'tharis-doom-identity',GOOGLE_CLOUD_PROJECT:'tharis-doom-identity'},
  {ADMIN_STAGING_PROJECT:undefined},{GOOGLE_CLOUD_PROJECT:'other'},
  {ADMIN_ENVIRONMENT:'production'},{FIRESTORE_EMULATOR_HOST:'localhost:18487'},
  {FIREBASE_AUTH_EMULATOR_HOST:'localhost:19099'},{ADMIN_ORIGIN:'https://lordsaruman.github.io'}
 ])assert.throws(()=>stagingProject({...env,...override}),/Isolated/);
});
