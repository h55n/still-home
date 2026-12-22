import {broadleaf,sapling} from './render/foliage.js'
import {district,support} from './render/districts.js'
import * as T from 'three'
import {block as b,batch,randomStream} from './blocks.js'
import {tuning as t} from './config/tuning.ts'
import {furnish} from './furnish.js'
import {cottage,exterior} from './cottage.js'

const trunk=new T.CylinderGeometry(.27,.53,1,7)
// Small clusters of folded leaves interrupt the outlines of the main masses.
function leafCluster(){
 const pos=[],r=randomStream(435)
 for(let i=0;i<13;i++){
  const a=r()*6.28,x=r()-.5,y=r()*.68-.34,z=r()-.5
  const dx=Math.cos(a)*.14,dz=Math.sin(a)*.14
  pos.push(x-dx,y,z-dz,x-dz*.53,y+.07,z+dx*.53,x+dx,y+.04,z+dz,
   x-dx,y,z-dz,x+dx,y+.04,z+dz,x+dz*.53,y-.015,z-dx*.53)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shape.computeVertexNormals()
 return shape
}
const spray=leafCluster()
const crown=new T.IcosahedronGeometry(.5,1),leaf=new T.OctahedronGeometry(.5)
// A whole tussock is a single piece of geometry. Tapered blades bend
// outwards and face up, without relying on billboard rotation or alpha.
function tussock(seed){
 const p=[],r=randomStream(seed)
 for(let i=0;i<16;i++){
  const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),width=.016+r()*.014
  const dist=.38*r(),x=dx*dist,z=dz*dist,h=.25+r()*.63,reach=.12+r()*.29
  const u=dz*width,v=-dx*width
  p.push(x-u,0,z-v,x+u,0,z+v,x+dx*reach,h,z+dz*reach)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.computeVertexNormals()
 return geo
}
const tufts=[tussock(17),tussock(183),tussock(495)]
function meadow(g,x,z,r,lush){
 const size= .22+r()*.41,h= .09+(lush?.45:.17)*r()
 const tuft=b(g,[0x536134,0x839045,0xa2a255,0x64733d][Math.floor(r()*4)],x,-.011,z,size,h,size,r()*6.28)
 tuft.geometry=tufts[Math.floor(r()*3)]
}
export function tree(g,x,z,r,distant=false){
 const h=2.25+r()*1.43,spread=.78+r()*.37,angle=r()*6.28
 const greens=r()<.22?[0x584c27,0x726634,0x8e7a39,0xa38b44,0xb79f57]:[0x2e4334,0x3b5238,0x50633e,0x637744,0x7d894d]
 const base=new T.Vector3(x,-.055,z),fork=new T.Vector3(x+.16*Math.cos(angle),h*.43,z+.16*Math.sin(angle))
 const top=fork.clone().add(new T.Vector3(Math.cos(angle+1)*.16,h*.53,Math.sin(angle+1)*.16))
 const up=new T.Vector3(0,1,0)
 function limb(a,tip,width){
  const delta=tip.clone().sub(a),mid=a.clone().lerp(tip,.5)
  const o=b(g,width>.13?0x594633:0x423429,mid.x,mid.y,mid.z,width,delta.length(),width)
  o.geometry=trunk;o.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 limb(base,fork,.34);limb(fork,top,.205)
 if(!distant)for(let j=0;j<5;j++){
  const a=j*2.4+angle,dx=Math.sin(a),dz=Math.cos(a)
  limb(base.clone().lerp(fork,.2),new T.Vector3(x+.44*dx,-.038,z+.44*dz),.15)
  meadow(g,x+.29*dx,z+.29*dz,r,true)
 }
 const tiers=distant?8:13
 for(let j=0;j<tiers;j++){
  const f=j/(tiers-1),a=j*2.4+angle+r()*.41,d=(1.08-.82*f)*spread*(.71+.52*r())
  const tip=top.clone().add(new T.Vector3(d*Math.cos(a),h*(f*.41-.19)+r()*.28,d*Math.sin(a)))
  const elbow=fork.clone().lerp(top,f).lerp(tip,.57)
  elbow.y-=.14
  limb(fork.clone().lerp(top,f),elbow,.12)
  limb(elbow,tip,.079)
  for(let k=0;k<(distant?2:3);k++){
   const theta=a+k*2.39,rad=k?.37:0,sz=spread*(.54+.28*r())*(1-.26*f)
   const pos=tip.clone().add(new T.Vector3(rad*Math.sin(theta),k?.13+r()*.28:0,rad*Math.cos(theta)))
   const shade=Math.min(4,Math.floor(f*2.8+r()*.9)+(k===1?1:0))
   const o=b(g,greens[shade],pos.x,pos.y,pos.z,sz,sz*.96,sz*.91,theta)
   o.geometry=distant||k===2?sapling:broadleaf[(j+k)%3]
   o.rotateX(.5*r()-.25)
  }
 }
}
// The same road continues beyond the walkable map so traffic enters in view naturally.
export function highway(){
 const g=new T.Group(),r=randomStream(2706)
 for(let i=-2;i<=6;i++){
  if(i===3)continue // Vale Oil has its own asphalt and planar reflections.
  const strip=new T.Group()
  verge(strip,r)
  strip.position.set(i*16,0,14)
  g.add(strip)
 }
 for(const x of [1.5,17.5,33.5,65.5]){
  const mast=b(g,0x51402e,x,2.12,24.08,.195,4.24,.195)
  mast.geometry=trunk
  for(const y of [.12,.34,3.76])b(g,0x36383a,x,y,24.08,.23,.068,.23).geometry=new T.CylinderGeometry(.5,.5,1,8)
  for(const y of [4.06]){
   b(g,0x68533e,x,y,24.08,.105,.095,1.24)
   for(const dz of [-.51,.51]){
    const z=24.08+dz
    b(g,0x423b34,x,y+.078,z,.078,.115,.078)
    for(const off of [.083,.119])b(g,0xb8c7bf,x,y+off,z,.127,.023,.121)
    if(x>33)continue
    for(let k=0;k<16;k++){
     const sag=u=>y+.13-.62*Math.sin(u*Math.PI/16)
     const dy=sag(k+1)-sag(k)
     b(g,0x24221d,x+k+.5,(sag(k)+sag(k+1))/2,z,Math.hypot(1,dy)+.005,.015,.015).rotation.z=Math.atan(dy)
    }
   }
  }
 }
 const mesh=batch(g)
 mesh.name='Alder highway'
 return mesh
}
function verge(g,r){
 b(g,0x454b52,8,.008,12.565,16,.045,4.23)
 // Broken gravel shoulders, drain slots and weeds along the verges.
 for(const side of [-1,1]){
  const z=12.565+side*2.195
  b(g,0x605a4b,8,.007,z,16,.038,.17)
  for(let i=0;i<32;i++){
   const x=.25+i*.5
   if(Math.abs(x-6.5)<.7||r()<.09)continue
   const h=.065+r()*.044
   b(g,r()<.5?0x8f8874:0x777461,x,h/2,z,.491,h,.14,(r()-.5)*.04)
   if(r()<.45)meadow(g,x,z+side*.116,r,true)
  }
  const drain=side===1?3.2:12.79
  b(g,0x242827,drain,.033,z-side*.166,.67,.004,.16)
  for(let i=-6;i<=6;i++)b(g,0x545a56,drain+.05*i,.036,z-side*.166,.024,.005,.163)
 }
 for(const z of [10.59,14.54])b(g,0xbfb59f,8,.032,z,16,.003,.044)
 for(const z of [12.505,12.625]){
  for(let i=0;i<16;i++)b(g,0xc6a366,i+.5,.032,z,.979,.003,.043)
 }
 for(const z of [11.05,12.02,13.12,14.08]){
  for(let i=0;i<16;i++)b(g,0x3c4248,i+.5,.031,z+.03*Math.sin(i*.42),1,.001,.091+r()*.075)
 }
 for(let j=0;j<8;j++){
  const z=10.88+j*.48
  b(g,0xb8b6a7,6.5,.034,z,1.21,.003,.207)
  for(let k=0;k<6;k++)b(g,0x5c5b54,5.9+r()*1.19,.036,z+r()*.15-.08,.02+r()*.12,.002,.04,r()*6)
 }
 for(const x of [4.88,8.12]){
  b(g,0xbbb39d,x,.033,x<6?11.54:13.6,.104,.004,1.62)
 }
 for(let i=0;i<165;i++){
  const x=r()*16,z=12.565+(r()>.5?1:-1)*(1.47+r()*.76)
  b(g,[0x383733,0x81704a,0xa08a57,0x655743][i%4],x,.038,z,.035+r()*.13,.01,.065,r()*6).geometry=leaf
  if(i%10)continue
  let a=r()*6,u=x,v=z
  for(let j=0;j<6;j++){
   a+=r()*1.9-.95
   const dx=.14*Math.sin(a),dz=.14*Math.cos(a)
   b(g,0x333337,u+dx/2,.034,v+dz/2,.013,.002,.15,a)
   u+=dx;v+=dz
  }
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
 const [l,n,right,south]=m.bounds, sides=Array.from({length:4},()=>new T.Group())
 const edge=randomStream(513+ox*11+oz)
 const detailed=id!=='G'&&id!=='I'
 if(detailed)district(g,sides,id,m)
 for(let j=0;j<14;j++)for(let i=0;i<16;i++){
  let z=j+.5
  const ch=m.rows[j][i],x=i+.5,indoor='v#_d'.includes(ch)
  if(indoor){
   if(detailed)continue
   if(id!=='G')for(let k=0;k<5;k++)b(g,[0xa7845d,0x98714d,0x996f4c,0xac8766][Math.floor(r()*4)],x-.4+k*.2,-.04,z,.194,.08,.997)
   // Reserve the repairable pane for the live assembly. The catalogue needs the intact wall.
   if((ch==='#'||ch==='v')&&(raw||id!=='G'||i!==8||j!==8))wall(sides[j===n?0:i===right?1:j===south?2:3],x,z,i===l||i===right,false,ch==='v'||(j===n&&i===5))
   continue
  }
  const path='+=r'.includes(ch)
  if(oz===14&&j>=11)continue

  b(g,ch==='w'?0x496669:ch==='p'?0x6f5137:path?0x928774:0x636546,x,-.078,z,1,.14,1)
  if(oz===28&&j===0)z+=.44
  for(let k=0;k<(path?5:2);k++){
   const size=.036+r()*.145
   b(g,path?[0x877c6b,0xada085,0x796958][k%3]:ch==='w'?0x738d89:ch==='p'?0x583922:[0x62683b,0x86844c,0x6f753e,0x989251][k%4],x+r()-.5,.003,z+r()-.5,size,.019,size*.47,r()*6).geometry=leaf
  }
  // The worn trail frays into the grass in overlapping tongues of
  // gravel. This stream is isolated from the tree and shrub layout.
  if(path&&ch!=='r')for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(!['g','t'].includes(m.rows[j+v]?.[i+u]))continue
   for(let k=0;k<5;k++){
    const a=k*.21-.43,depth=.37+edge()*.32
    const dx=x+u*depth+v*a,dz=z+v*depth+u*a
    b(g,[0x817b5a,0x726e49,0x938564][k%3],dx,-.002,dz,.28+edge()*.35,.018,.18+edge()*.28,edge()*3).geometry=leaf
    if(edge()<.42)meadow(g,dx,dz,edge,false)
   }
  }
  if(ch==='t'&&(i+j)%3===0)tree(g,x,z,r)
  if(ch==='f'){
   if(oz===14)z-=.32
   fence(g,x,z)
   for(let j=0;j<8;j++){
    const stem=b(g,[0x586134,0x465936,0x78804d][j%3],x+r()-.5,r()*.41,z+.09+r()*.15,.56,.69,.42,r()*6)
    stem.geometry=spray
   }
  }
  if(ch==='g'||ch==='t'){
   const count=ch==='t'?5:1+Math.floor(3*r())
   for(let k=0;k<count;k++)meadow(g,x+r()-.5,z+r()-.5,r,ch==='t')
   // Low undergrowth where the woodland meets the open verge.
   if(ch==='t'&&r()<.55)for(let k=0;k<7;k++){
    b(g,[0x617134,0x4d5c2d,0x717947][k%3],x+r()-.5,.11+r()*.19,z+r()-.5,.79,.46,.72,r()*6).geometry=spray
   }
  }
  if(ch==='s')b(g,0x827b6a,x,.21,z,.86,.54,.77,r()).geometry=crown
  if(ch==='r')for(const dx of [-.32,.32])b(g,0x514d45,x+dx,.045,z,.071,.1,1)
  if(ch==='b')for(let k=0;k<5;k++)b(g,0x95683f,x-.4+k*.2,.03,z,.18,.1,1)
 }

 if(id==='G'){
  cottage(g,sides)
  b(g,0x673d2c,5.65,.012,5.91,2.72,.023,2.21)
  b(g,0xa16a43,5.65,.027,5.91,2.54,.01,2.02)
  b(g,0x7d4334,5.65,.035,5.91,2.44,.01,1.92)
  for(let i=0;i<10;i++)for(let z of [5.09,6.73])b(g,0xbd8758,4.53+.25*i,.045,z,.12,.012,.12,.78)
 }
 if(id!=='G'){
  const sets={
   A:['seed packet','sack','seed jar'],B:['hose','bucket','filter'],C:['workbench','tool rack','relay mast'],
   D:['crate','sack','pallet'],E:['blanket','cot','sign'],F:['bed','table','chair'],H:['stove','flour bin','loaf'],
   I:['fuel bin','workbench','crate'],J:['cabinet','sack','flour bin'],K:['reeds','hose','grate'],L:['table','guest chair','bell'],
   M:['timetable','bench token','signal lever'],N:['cart','cart wheel','sack'],O:['handset','bell','warning pin']
  }
  sets[id].forEach((item,i)=>{
   const x=Math.round(l+1+i*1.65)+.5,z=south-1.5
   const o=furnish(item)
   o.position.set(x,detailed?support(g,item,x,z):0,z)
   g.add(o)
  })
  if(!detailed)for(let i=0;i<3;i++)b(g,[0x735d42,0x774839,0x576054][id.charCodeAt(0)%3],l+1.4+i*1.56,.011,south-1.54,1.5,.02,1.42)
  if(id==='I'){
   const canopy=furnish('canopy');canopy.position.set(12.5,0,5.1);g.add(canopy)
  }
 }
 for(const [name,[x,z]] of Object.entries(m.objects)){
  const obj=furnish(name==='pass map'?'call sheet':name)
  obj.position.set(x+.5,({clock:1.36,lamp:1.32,'porch lamp':1.12,'key hook':.58})[name]||0,z+.5+(['bed','cot'].includes(name)?.5:0))
  if(detailed)obj.position.y+=support(g,name,x+.5,z+.5)
  if(name==='clock'||name==='lamp'){
   obj.position.z-=.65
   if(id==='G'){
    b(sides[0],0x604736,x+.5,obj.position.y-.022,2.75,.36,.056,.38)
    if(name==='clock')obj.position.z=2.691
    sides[0].add(obj)
    continue
   }
   b(g,0x493c34,x+.5,.666,obj.position.z,.073,1.33,.074)
   b(g,0x705134,x+.5,.056,obj.position.z,.28,.114,.274)
  }
  if(name==='key hook'||name==='porch lamp')b(g,0x614a32,x+.5,obj.position.y/2,z+.43,.1,obj.position.y+.15,.1)
  if(name==='chair')obj.rotation.y=Math.PI
  if(name==='stool')obj.position.set(3.5,0,6.5)
  g.add(obj)
 }
 if(stage>=4){
  const [x,z]=m.incident,sign=furnish('sign');sign.position.set(x+.5,0,z+.5);g.add(sign)
 }
 if(stage>=5){
  const [x,z]=m.story,letter=furnish('call sheet')
  letter.position.set(x+.5,.014,z+.5);letter.rotation.y=-.3;g.add(letter)
 }
 if(raw){g.add(...sides);return g}
 const mesh=batch(g);mesh.position.set(ox,0,oz)
 if(id==='G'){mesh.userData.shell=exterior();mesh.add(mesh.userData.shell)}
 mesh.userData.walls=sides.map(side=>batch(side));mesh.add(...mesh.userData.walls)
 return mesh
}
