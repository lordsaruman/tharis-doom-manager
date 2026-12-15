export function stagingProject(env){
 const project='tharis-doom-staging';
 if(env.ADMIN_STAGING_PROJECT!==project||env.GOOGLE_CLOUD_PROJECT!==project||
    env.ADMIN_ENVIRONMENT!=='staging'||env.FIREBASE_AUTH_EMULATOR_HOST||
    env.FIRESTORE_EMULATOR_HOST||env.ADMIN_ORIGIN==='https://lordsaruman.github.io')
  throw Error('Isolated Tharis staging project required');
 return project;
}
