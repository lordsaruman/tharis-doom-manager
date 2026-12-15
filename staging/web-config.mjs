export function validateWebConfig(c){
 if(c?.projectId!=='tharis-doom-staging'||c.authDomain!=='tharis-doom-staging.firebaseapp.com'||
    !/^AIza[\w-]{35}$/.test(c.apiKey)||!/^1:\d+:web:[a-f0-9]+$/i.test(c.appId)||
    c.appId.split(':')[1]!==c.messagingSenderId)throw Error('Projeto inválido');
 const {projectId,authDomain,apiKey,appId,messagingSenderId}=c;
 return {projectId,authDomain,apiKey,appId,messagingSenderId};
}
export function parseWebConfig(text){
 const cfg={};
 for(const [,key,value] of text.matchAll(/["']?\b(projectId|apiKey|authDomain|appId|messagingSenderId)["']?\s*:\s*["']([^"']+)["']/g))cfg[key]=value;
 return validateWebConfig(cfg);
}
