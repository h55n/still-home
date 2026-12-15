import * as T from 'three'
import {block as b,batch,randomStream} from './blocks.js'
import {tuning as t} from './config/tuning.ts'
import {furnish} from './furnish.js'

export function tree(g,x,z,r){
 const h=1.6+r()*1.6
 b(g,0x574539,x,h/2,z,.23,h,.23)
 for(let j=0;j<16;j++){
  const a=r()*6.28,d=r()*.95
  b(g,[0x46543a,0x667047,0x6e7142,0x4c5c46,0x637051][j%5],x+Math.cos(a)*d,h+.6-d+r()*.55,z+Math.sin(a)*d,.6+r()*.65,.55+r()*.48,.7+r()*.52,a)
 }
}
export function fence(g,x,z){
 for(const y of [.26,.58])b(g,0x846443,x,y,z,1,.115,.075)
 for(let i=0;i<4;i++)b(g,0x9d8968,x-.4+i*.25,.4,z+.06,.16,.83-i%2*.052,.085)
}
function wall(g,x,z,vertical,low,window){
 const part=(c,u,y,v,l,h,d)=>vertical?b(g,c,x+v,y,z+u,d,h,l):b(g,c,x+u,y,z+v,l,h,d)
 const H=low?.37:1.93
 part(0x49382c,0,.13,0,1,.26,.34)
 part(0xb79f79,0,H/2,0,1,H,.26)
 part(0x604634,0,H+.03,0,1,.08,.32)
 for(let j=0;j<H/.23-1;j++)part(0x897862,0,.21+j*.23,.134,1,.011,.01)
 part(0x694e37,-.45,H/2,0,.085,H,.32)
 if(window&&!low){
  part(0x374945,0,1.21,.15,.78,.9,.06)
  part(0x93b4b6,0,1.21,.195,.67,.8,.04)
  for(const v of [-.35,0,.35])part(0x463627,v,1.21,.24,.045,.88,.06)
  part(0x463627,0,1.23,.24,.77,.055,.07)
  part(0xc59864,0,.73,.21,.93,.09,.23)
 }
}
export function buildRegion(id,raw=false,stage=3){
 const m=t.regions[id],[ox,oz]=m.origin,g=new T.Group(),r=randomStream(405+ox*41+oz)
 const [l,n,right,south]=m.bounds
 for(let j=0;j<14;j++)for(let i=0;i<16;i++){
  const ch=m.rows[j][i],x=i+.5,z=j+.5,indoor='v#_d'.includes(ch)
  if(indoor){
   for(let k=0;k<5;k++)b(g,[0xa7845d,0x98714d,0x996f4c,0xac8766][Math.floor(r()*4)],x-.4+k*.2,-.04,z,.194,.08,.997)
   if(ch==='#'||ch==='v')wall(g,x,z,i===l||i===right,i===right||j===south,ch==='v'||(j===n&&i===5))
   continue
  }
  const path='+=r'.includes(ch)
  b(g,ch==='w'?0x496669:ch==='p'?0x6f5137:path?0x948774:0x6c7046,x,-.078,z,1,.14,1)
  for(let k=0;k<8;k++){
   const size=.05+r()*.22
   b(g,path?[0x877c6b,0xada085,0x796958][k%3]:ch==='w'?0x738d89:ch==='p'?0x583922:[0x62683b,0x86844c,0x6f753e,0x989251][k%4],x+r()-.5,.003,z+r()-.5,size,.012,size*.47,r())
  }
  if(ch==='t'&&(i+j)%3===0)tree(g,x,z,r)
  if(ch==='f')fence(g,x,z)
  if(ch==='g'||ch==='t'){
   for(let k=0;k<4;k++)b(g,[0x556236,0x939245,0xb5a961,0x667238][k],x+r()-.5,.055,z+r()-.5,.04,r()*.19,.037)
  }
  if(ch==='s')b(g,0x827b6a,x,.21,z,.76,.46,.6,r())
  if(ch==='r')for(const dx of [-.32,.32])b(g,0x514d45,x+dx,.045,z,.071,.1,1)
  if(ch==='b')for(let k=0;k<5;k++)b(g,0x95683f,x-.4+k*.2,.03,z,.18,.1,1)
 }
 if(id==='G'){
  b(g,0x673d2c,5.65,.012,5.91,2.72,.023,2.21)
  b(g,0xa16a43,5.65,.027,5.91,2.54,.01,2.02)
  b(g,0x7d4334,5.65,.035,5.91,2.44,.01,1.92)
  for(let i=0;i<10;i++)for(let z of [5.09,6.73])b(g,0xbd8758,4.53+.25*i,.045,z,.12,.012,.12,.78)
  for(const i of [3,4,8,9]){
   b(g,0x593c28,i+.5,1.43,2.8,.92,.09,.37)
   for(let k=0;k<4;k++)b(g,[0xc79f69,0x71402d,0x506056,0xc8c2a0][k],i+.19+k*.19,1.57,2.8,.14,.19+r()*.17,.18)
  }
 }
 if(id!=='G'){
  const sets={
   A:['seed packet','sack','seed jar'],B:['hose','bucket','filter'],C:['workbench','tool rack','relay mast'],
   D:['crate','sack','pallet'],E:['blanket','cot','sign'],F:['bed','table','chair'],H:['stove','flour bin','loaf'],
   I:['fuel bin','workbench','crate'],J:['cabinet','sack','flour bin'],K:['reeds','hose','grate'],L:['table','guest chair','bell'],
   M:['timetable','bench token','signal lever'],N:['cart','cart wheel','sack'],O:['handset','bell','warning pin']
  }
  sets[id].forEach((item,i)=>{
   const o=furnish(item);o.position.set(l+1.5+i*1.65,0,south-1.5);g.add(o)
  })
  for(let i=0;i<3;i++)b(g,[0x735d42,0x774839,0x576054][id.charCodeAt(0)%3],l+1.4+i*1.56,.011,south-1.54,1.5,.02,1.42)
  if(id==='I'){
   const canopy=furnish('canopy');canopy.position.set(12.5,0,5.1);g.add(canopy)
  }
 }
 for(const [name,[x,z]] of Object.entries(m.objects)){
  const obj=furnish(name==='pass map'?'call sheet':name)
  obj.position.set(x+.5,({clock:1.36,lamp:1.32,'porch lamp':1.12,'key hook':.58})[name]||0,z+.5+(['bed','cot'].includes(name)?.5:0))
  if(name==='clock'||name==='lamp')obj.position.z-=.65
  if(name==='key hook'||name==='porch lamp')b(g,0x614a32,x+.5,obj.position.y/2,z+.43,.1,obj.position.y+.15,.1)
  if(name==='chair')obj.rotation.y=Math.PI
  if(name==='stool')obj.position.set(3.5,0,6.5)
  g.add(obj)
 }
 if(stage>=4){
  const sign=furnish('sign');sign.position.set(5.5,0,9.5);g.add(sign)
 }
 if(stage>=5){
  const letter=furnish('call sheet');letter.position.set(8.5,.08,5.5);g.add(letter)
 }
 if(raw)return g
 const mesh=batch(g);mesh.position.set(ox,0,oz)
 return mesh
}
