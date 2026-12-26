import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync('index.html','utf8')
const source=html.slice(html.indexOf('function drawInsigniaFlag('),html.indexOf('function originalFlag('))

test('Bandeira adaptável sob a esfera e dentro da moldura',()=>{
 for(const type of ['Magias','Construção']){
  let previous=0
  for(const count of [1,2,3]){
   const images=Array.from({length:count},(_,i)=>i)
   const draw=Function('flagInsignias','return '+source)(()=>images)
   let rim=[]
   const points=[],boxes=[]
   const noop=()=>{}
   const ctx={ellipse:(...args)=>{rim=args},save:noop,restore:noop,beginPath:noop,closePath:noop,fill:noop,stroke:noop,
    moveTo:(...p)=>points.push(p),lineTo:(...p)=>points.push(p),
    drawImage:(...p)=>boxes.push(p)}
   draw(ctx,{type},388,772,'background')
   assert.equal(points.length,0)
   draw(ctx,{type},388,772,'emblems')
   assert.equal(boxes.length,count)
   const [[right,start],[,base],[,tip],,[left,end]]=points
   const [cx,cy,rx,ry,,a,b]=rim
   const top=cy+ry
   assert(Math.abs((cx+rx*Math.cos(a))-(left))<0.005)
   assert(Math.abs((cx+rx*Math.cos(b))-(right))<0.005)
   assert(Math.abs((cy+ry*Math.sin(a))-(end))<0.005)
   assert(Math.abs((cy+ry*Math.sin(b))-(start))<0.005)
   assert((top)>(Math.max(start,end)))
   assert((right)<(387))
   assert((tip)>(base))
   if(previous)assert(Math.abs((tip-previous)-(.082*388))<0.005)
   previous=tip
   let bottom=top
   for(const [,x,y,w,h] of boxes){
    assert((x)>(left))
    assert((x+w)<(right))
    assert((y)>(bottom))
    bottom=y+h
    assert((bottom)<(base))
   }
  }
 }
})
