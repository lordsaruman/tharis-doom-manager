import test from 'node:test';
import assert from 'node:assert/strict';
import {classify,htmlLevel} from '../.github/scripts/forja-level.mjs';

const twin = ['index.html','tharis-doom-manager-novo (1).html'];
const sample = '<style id="td-forge-fit-v1">#tdForge{color:#fff;width:20px}</style><script>\nfunction refreshNewFlag(){\n button.textContent="Nova Carta";\n}\n</script>';
const change = (a,b) => htmlLevel(sample,sample.replace(a,b));

test('N1 somente documentação ou apresentação simples',()=>{
 assert.equal(classify(['docs/x.md']),'N1');
 assert.equal(change('#fff','#000'),'N1');
 assert.equal(classify(twin,rev=>rev?sample.replace('#fff','#eee'):sample),'N1');
});
test('N2 para apresentação localizada com navegador',()=>{
 assert.equal(change('20px','30px'),'N2');
 assert.equal(change('Nova Carta','Marcar nova'),'N2');
});
test('N3 em dúvida, segurança, gravação ou mudança transversal',()=>{
 for(const paths of [[],[twin[0]],['src/balance/x.js'],['identity-v1/profile.js'],['.github/workflows/x.yml'],[...twin,'data/a.json'],['docs/x.md\n.js']])
  assert.equal(classify(paths),'N3');
 assert.equal(change('Nova Carta','saveCard'),'N3');
 assert.equal(change('Nova Carta','admin'),'N3');
 assert.equal(change('20px','url(x)'),'N3');
 assert.equal(change('refreshNewFlag','persistLibraryCard'),'N3');
 assert.equal(htmlLevel(sample,sample.replace('#fff','#eee').replace('Nova Carta','Nova')),'N3');
 assert.equal(htmlLevel(sample,sample),'N3');
});
test('HTML divergente ou script inválido bloqueia o lote',()=>{
 assert.throws(()=>classify(twin,(_,p)=>p),/divergentes/);
 assert.throws(()=>classify(twin,()=>sample.replace('button.textContent','const =')),SyntaxError);
});

test('Integração com o HTML da Forja e gravação protegida', async()=>{
 const {readFileSync}=await import('node:fs');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const verify = (a,b,level) => {
  assert.ok(html.includes(a));
  assert.equal(classify(twin,rev=>rev?html.replace(a,b):html),level);
 };
 verify('async function persistLibraryCard(c){','async function persistLibraryCard(c){ void 0;', 'N3');
 const injected=html.replace('</head>', sample+'</head>');
 assert.equal(classify(twin,rev=>rev?injected.replace(sample,sample.replace('20px','21px')):injected),'N2');
 assert.equal(change('20px','20px;display:none'),'N3');
 assert.equal(change('button.textContent="Nova Carta"','button.textContent=sendData()'),'N3');
 assert.equal(change('button.textContent','data.isNew'),'N3');
});
