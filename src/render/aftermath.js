import * as T from 'three'
import {block as b,batch,randomStream} from '../blocks.js'
import {actor} from '../actor.js'
import {objective,score,calls} from '../convoy.js'

function lettering(group,word,x,y,z,w,h,bg='#402724',color='#f5dbad'){
 const paper=document.createElement('canvas');paper.width=512;paper.height=128
 const ctx=paper.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,512,128)
 ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=6;ctx.strokeRect(8,8,496,112)
 ctx.textAlign='center';ctx.font='900 76px sans-serif';ctx.fillText(word,256,93,466)
 const r=randomStream(62)
 for(let i=0;i<800;i++){ctx.fillStyle='rgba(30,18,10,.32)';ctx.fillRect(r()*512,r()*128,r()*11,1+r()*3)}
 const map=new T.CanvasTexture(paper);map.colorSpace=T.SRGBColorSpace
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,side:T.DoubleSide}))
 group.add(o);o.position.set(x,y,z);return o
}
export function aftermath(scene){
 const r=randomStream(985),g=new T.Group(),signs=new T.Group(),rust=0x873e29,iron=0x383735,wood=0x775538
 // Reinforce the existing unwalkable fence line, leaving the gate free.
 for(const [x,label] of [[4,'ROAD LOST'],[19,'EVAC  30'],[36,'NO ENTRY'],[68,'FLOODED']]){
  const z=24.06
  for(const side of [-1,1]){
   b(g,iron,x+side*.98,.73,z,.079,1.48,.085)
   for(let j=0;j<3;j++)b(g,j%2?0xc19357:iron,x+side*.98,.38+j*.27,z+.05,.093,.134,.023)
  }
  b(g,rust,x,1.17,z,2.25,.62,.074)
  lettering(signs,label,x,1.17,z+.041,2.2,.56)
  for(let i=0;i<18;i++){
   const j=i%6
   const o=b(g,[0x9c875c,0x857650,0xb29b6a][i%3],x-1.28+j*.49+r()*.08,.095+Math.floor(i/6)*.156,z+.15,.61,.22,.4,r()*.15)
   o.geometry=sack
  }
 }
 // Scorched wreckage in the blocked treeline.
 for(const x of [7.7,24.8,41.5,70.2]){
  const z=14.54
  b(g,iron,x,.36,z,3.65,.43,.92)
  b(g,rust,x,.68,z,3.48,.23,.93)
  for(const a of [-1,1]){
   b(g,iron,x+a*.93,1,z,.075,.8,.92).rotation.z=a*.34
   for(const side of [-1,1]){
    const wheel=b(g,0x211f1d,x+a*1.18,.31,z+side*.42,.65,.65,.17)
    wheel.geometry=tyre;wheel.rotation.x=Math.PI/2
   }
  }
  b(g,0x4b4841,x,1.34,z,1.84,.079,.95).rotation.z=.085
  b(g,rust,x+1.56,.98,z,.94,.069,.9).rotation.z=.72
 }
 for(let i=0;i<145;i++){
  const x=r()*78,z=24.55+r()*3.94
  if(x>48&&x<64)continue
  b(g,i%6?0x282524:0xb5a682,x,.036,z,.047+r()*.22,.004,.04+r()*.15,r()*6)
 }
 const staticParts=batch(g)
 scene.add(staticParts,signs)
 const person=actor('ira'),light=new T.Mesh(new T.TorusGeometry(.63,.034,6,36),new T.MeshStandardMaterial({color:0xffbe5c,emissive:0xfd9731}))
 light.rotation.x=Math.PI/2
 const caseGroup=new T.Group()
 b(caseGroup,0x606238,0,.14,0,.51,.28,.33)
 for(const d of [-1,1])b(caseGroup,0x302b28,d*.15,.144,0,.042,.3,.36)
 b(caseGroup,0xd2ad6d,0,.3,0,.15,.025,.16)
 const box=batch(caseGroup)
 scene.add(person,light,box)
 const lamps=[]
 for(let i=0;i<7;i++){
  const lamp=new T.Mesh(new T.BoxGeometry(.108,.17,.1),new T.MeshStandardMaterial({color:0xffb25e,emissive:0xfc8c2f,emissiveIntensity:1.6}))
  lamp.position.set(19+i*.37,.88,23.86);scene.add(lamp);lamps.push(lamp)
 }
 const flare=new T.Mesh(new T.CylinderGeometry(.05,.09,2.1,8),new T.MeshStandardMaterial({emissive:0xf74228,emissiveIntensity:4}))
 const pass=calls[29].stops[1]
 flare.position.set(pass.x+.5,1.13,pass.z+.5);scene.add(flare)
 const fire=new T.PointLight(0xff5028,18,5)
 fire.position.y=.64;flare.add(fire)
 const sparks=Array.from({length:34},()=>{
  const ember=new T.Mesh(new T.SphereGeometry(.018+r()*.025,5,4),flare.material)
  flare.add(ember)
  return {ember,offset:r(),wind:r()-.5}
 })
 let prev,crew=0,phase=0
 return (s,time,dt,x,z)=>{
  const o=objective(s)
  if(prev!==s.day+':'+s.convoy?.[s.day]){crew=score(s).crew;prev=s.day+':'+s.convoy?.[s.day]}
  lamps.forEach((lamp,i)=>lamp.visible=i<crew)
  flare.visible=s.convoy?.[30]===2
  if(flare.visible){
   fire.intensity=27+6*Math.sin(time*19)
   for(const {ember,offset,wind} of sparks){
    const t=(time*.65+offset)%1
    ember.position.set((wind+.55)*t,1+t*2,wind*t)
    ember.scale.setScalar(1-t)
   }
  }
  person.visible=light.visible=box.visible=false
  if(!o||s.screen==='opening')return
  const px=o.c.x+.5,pz=o.c.z+.5
  light.visible=true;light.position.set(px,.164,pz);light.scale.setScalar(1+Math.sin(time*3)*.085)
  const escort=o.m.kind==='escort'
  if(escort){
   person.visible=true
   if(!o.n)person.position.set(px,.02,pz+.63)
   const dx=x-person.position.x,dz=z-person.position.z,d=Math.hypot(dx,dz)
   const move=o.n?Math.min(dt*5.9,Math.max(0,d-.99)):0
   if(o.n&&d>5)person.position.set(x-1,0,z)
   else if(move){person.position.x+=move*dx/d;person.position.z+=move*dz/d}
   phase+=move/1.61
   if(d>.1)person.rotation.y=Math.atan2(dx,dz)
   person.userData.pose(move?'walk':'idle',time,move?phase%1:undefined)
  }else if(o.n&&!s.pickup?.inside){
   box.visible=true;box.position.set(x-.24*Math.sin(s.run.yaw),1.04,z-.24*Math.cos(s.run.yaw));box.rotation.y=s.run.yaw
  }
 }
}
const sack=new T.SphereGeometry(.5,8,5),tyre=new T.CylinderGeometry(.5,.5,1,12)
