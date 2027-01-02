import {cpSync,readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs'
if(process.env.VERCEL_ENV!=='preview'||process.env.VERCEL_GIT_COMMIT_REF!=='preview/forja-github-app-002'){
 throw Error('Build exclusivo para o Preview da Biblioteca.')
}
mkdirSync('dist',{recursive:true})
for(const dir of ['assets','modules','identity-v1','library-integration','src/balance','data/balance']){
 cpSync(dir,'dist/'+dir,{recursive:true,filter:path=>!path.endsWith('.test.mjs')&&!path.endsWith('app-access.mjs')})
}
for(const name of readdirSync('.')){
 if(/\.(webp|png|jpg|svg|css|woff2?|ttf|mp3|js|ico)$/i.test(name))cpSync(name,'dist/'+name)
}
const page=readFileSync('index.html','utf8').replace('<head>','<head><meta name="td-library-preview" content="1">')
writeFileSync('dist/index.html',page)
writeFileSync('dist/tharis-doom-manager-novo (1).html',page)
