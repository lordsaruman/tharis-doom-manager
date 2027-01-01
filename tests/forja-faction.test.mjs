import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('Forja desktop permite selecionar, trocar e remover a facção',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const start=html.indexOf('b.onclick=()=>',html.indexOf('for(const name of catalog().factions)'))
 const handler=html.slice(start,html.indexOf(';factions.append(b)',start))
 const buttons=['Moiras','Monte Celéstia'].map(name=>({name,setAttribute(k,v){this[k]=v}}))
 const data={'Facção':''},previews=[]
 const bind=new Function('window','data','val','factions','b','name','preview',handler)
 for(const b of buttons)bind({matchMedia:()=>({matches:true})},data,k=>data[k],{querySelectorAll:()=>buttons},b,b.name,()=>previews.push(data['Facção']))
 for(const i of [0,1,1,0]){
  buttons[i].onclick()
  assert.deepEqual(buttons.filter(b=>b['aria-pressed']==='true').map(b=>b.name),data['Facção']?[data['Facção']]:[])
 }
 assert.deepEqual(previews,['Moiras','Monte Celéstia','','Moiras'])
})
