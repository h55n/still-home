import {tuning as t} from './config/tuning.ts'
import {direction} from './render/isoCamera.ts'
import {begin,newRun} from './survival.js'
export const areas='ABCDEFGHIJKLMNO'
export const names=['Orchard End','Alder Pool','North Works','Freight Cut','Mile Nine','Yellow House','Wren','Flour Row','Vale Oil','Lime Street','Wet Meadow','Bell Yard','Down Line','Stone Loop','Last Span']
export const cells=new Map(),key=(x,z)=>Math.round(x)+','+Math.round(z)
for(const [id,m] of Object.entries(t.regions)){
 const [x,z]=m.origin
 m.rows.forEach((row,j)=>[...row].forEach((tile,i)=>cells.set(key(x+i,z+j),{id,tile,x:x+i,z:z+j})))
 for(const [name,[u,v]] of Object.entries(m.objects))cells.get(key(x+u,z+v)).name=name
 for(const [pin,name] of [['incident','notice'],['story','letter']])cells.get(key(x+m[pin][0],z+m[pin][1])).name??=name
}
for(const [id,m] of Object.entries(t.regions))if(id!=='G'){
 const [l,,,bottom]=m.bounds
 for(let i=0;i<3;i++){
  const c=cells.get(key(m.origin[0]+l+1+i*1.65,m.origin[1]+bottom-2))
  if(!c.name)c.solid=true
 }
}
// Keep the aisle between the stove and exchange tray open.
delete cells.get('20,19').name
cells.get('19,20').name='stool'
export const cell=(x,z)=>cells.get(key(x,z))
export function blocked(s,x,z){
 const c=cell(x,z)
 return !c||c.solid||t.regions[c.id].stage>s.stage||'#vwtsf'.includes(c.tile)||!!(c.name&&!['notice','letter','lamp','clock','seed bed'].includes(c.name))||s.builds.some(b=>b.x===x&&b.z===z)
}
export function restore(previous){
 const s=previous?begin(previous):newRun()
 if(!s.world){
  s.legacy={x:s.x,z:s.z,version:s.version}
  s.x=22+Math.round(s.x);s.z=20+Math.round(s.z)
  s.world=2;s.face=[-1,0];s.run.yaw=-Math.PI/2;s.builds=[];s.stage=5
  s.run.foe.x=60;s.run.foe.z=23
  if(blocked(s,s.x,s.z)){
   const dist=c=>Math.hypot(c.x-s.x,c.z-s.z)
   const c=[...cells.values()].filter(c=>!blocked(s,c.x,c.z)).sort((a,b)=>dist(a)-dist(b))[0]
   s.x=c.x;s.z=c.z
  }
 }
 s.progress??={};s.wood??=0;s.bandages??=1;s.stage=5;s.walk=null;s.preview=null
 return s
}
export function aim(s,x,z){
 s.face=[Math.sign(x-s.x),Math.sign(z-s.z)];s.run.yaw=Math.atan2(...s.face)
}
export function facing(s){return cell(s.x+s.face[0],s.z+s.face[1])}
export function move(s,dx,dz,run){
 if(s.work||s.walk||s.run.action||s.run.dead)return
 const [u,v]=direction(dx,dz),x=s.x+u,z=s.z+v
 aim(s,x,z)
 if(blocked(s,x,z)||u&&v&&(blocked(s,x,s.z)||blocked(s,s.x,z)))return
 const speed=run?t.movement.runTilesPerSec:t.movement.walkTilesPerSec
 s.walk={x,z,u,v,run,t:0,duration:Math.hypot(u,v)/speed}
}
export function walk(s,dt){
 const w=s.walk
 if(!w)return
 w.t+=dt
 if(w.t>=w.duration){s.x=w.x;s.z=w.z;s.walk=null}
}
export function placement(s){
 const c=facing(s),kind=s.preview.kind
 if(!c)return {}
 const supporting=kind==='board'?'#v'.includes(c.tile):kind==='fence'?c.tile==='g':c.tile==='_'
 const clear=kind==='board'?!s.builds.some(b=>b.x===c.x&&b.z===c.z):!blocked(s,c.x,c.z)&&c.tile!=='d'
 return {...c,supporting,clear}
}
