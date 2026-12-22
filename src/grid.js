import {tuning as t} from './config/tuning.ts'
import {direction} from './render/isoCamera.ts'
import {begin,newRun} from './survival.js'
import {regions as north} from './outlands.js'
import {initRoam,occupies} from './roam.js'
export const regions={...t.regions,...north}
export const areas='ABCDEFGHIJKLMNOPQRST'
export const names=['Orchard End','Alder Pool','North Works','Freight Cut','Mile Nine','Yellow House','Wren','Flour Row','Vale Oil','Lime Street','Wet Meadow','Bell Yard','Down Line','Stone Loop','Last Span',...Object.values(north).map(m=>m.label)]
export const cells=new Map(),key=(x,z)=>Math.round(x)+','+Math.round(z)
for(const [id,m] of Object.entries(regions)){
 const [x,z]=m.origin
 m.rows.forEach((row,j)=>[...row].forEach((tile,i)=>cells.set(key(x+i,z+j),{id,tile,x:x+i,z:z+j})))
 for(const [name,[u,v]] of Object.entries(m.objects))cells.get(key(x+u,z+v)).name=name
 if(north[id]){
  const [,,right,bottom]=m.bounds
  for(const j of [bottom-1,bottom-2])cells.get(key(x+right-1,z+j)).solid=true
  continue
 }
 for(const [pin,name] of [['incident','notice'],['story','letter']])cells.get(key(x+m[pin][0],z+m[pin][1])).name??=name
}
for(const [id,m] of Object.entries(t.regions))if(id!=='G'){
 const [l,,,bottom]=m.bounds
 for(let i=0;i<3;i++){
  const c=cells.get(key(m.origin[0]+l+1+i*1.65,m.origin[1]+bottom-2))
  if(!c.name)c.solid=true
 }
}
for(const x of [24,25]){const head=cells.get(key(x,17));delete head.name;head.solid=true;const c=cells.get(key(x,18));c.name=x===24?'cot':'bed'}
 // Keep the aisle between the stove and exchange tray open.
delete cells.get('20,19').name
cells.get('19,20').name='stool'
export const cell=(x,z)=>cells.get(key(x,z))
export function blocked(s,x,z){
 const c=cell(x,z)
 return !c||c.solid||occupies(s,x,z)||regions[c.id].stage>s.stage||'#vwtsfp'.includes(c.tile)||!!(c.name&&!['notice','letter','lamp','clock','seed bed'].includes(c.name))||s.builds.some(b=>b.hp>0&&b.x===x&&b.z===z)
}
export function restore(previous){
 const s=previous?begin(previous):newRun()
 initRoam(s)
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
 s.version=2;s.drops??=[]
 s.stamina??=100;s.wet??=0;s.fuel??=0;s.dayRate=t.dayRates.findLast(([day])=>day<=s.day)[1]
 s.progress??={};s.wood??=0;s.bandages??=1;s.stage=5;s.walk=null;s.preview=null
 return s
}
export function aim(s,x,z){
 s.face=[Math.sign(x-s.x),Math.sign(z-s.z)];s.run.yaw=Math.atan2(...s.face)
}
export function facing(s){return cell(s.x+s.face[0],s.z+s.face[1])}
export function loadRatio(s){
 const pack=Object.values(s.bag).reduce((a,b)=>a+b,0)
 const weight=(s.run.canister?6:s.run.carry?1:0)+s.wood*4+pack
 return weight/((s.satchel?42:28)*(s.wound==='arm'?.5:1))
}
export function move(s,dx,dz,run){
 if(s.task||s.work||s.walk||s.run.action||s.run.dead)return
 const [u,v]=direction(dx,dz),x=s.x+u,z=s.z+v
 return stepTo(s,x,z,run)
}
export function stepTo(s,x,z,run=false){
 if(s.task||s.work||s.walk||s.run.action||s.run.dead)return
 const u=x-s.x,v=z-s.z
 if(Math.max(Math.abs(u),Math.abs(v))!==1)return
 const turn=s.face[0]!==u||s.face[1]!==v?t.movement.turnSeconds:0
 aim(s,x,z)
 if(blocked(s,x,z)||u&&v&&(blocked(s,x,s.z)||blocked(s,s.x,z)))return
 if(s.wound==='leg'||s.ill||s.cart&&!s.cartHome)run=false
 const ratio=loadRatio(s)
 const speed=(run?t.movement.runTilesPerSec:t.movement.walkTilesPerSec)*(ratio>.75?.6:ratio>.5?.8:1)*(s.wet>=75?.9:1)*(s.wound==='leg'?.75:1)
 s.walk={x,z,u,v,run,t:0,turn,duration:turn+Math.hypot(u,v)/speed}
}
// Follow the same collision rules as a hand-steered step. Stop beside a
// fixture, so reaching it never spends an item or accepts a trade.
export function routeTo(s,target,beside=false){
 if(!target)return null
 // Integer travel costs favour pavements, straight crossings and short diagonals.
 const start=cell(s.x,s.z),queue=[[start]],prev=new Map([[start,null]]),cost=new Map([[start,0]])
 for(let n=0;n<queue.length;n++)for(const c of queue[n]||[]){
  if(cost.get(c)!==n)continue
  if(Math.max(Math.abs(c.x-target.x),Math.abs(c.z-target.z))===(beside?1:0)){
   const path=[]
   for(let p=c;prev.get(p);p=prev.get(p))path.push(p)
   return path.reverse()
  }
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const x=c.x+u,z=c.z+v,next=cell(x,z)
   if(!next||blocked(s,x,z)||u&&v&&(blocked(s,x,c.z)||blocked(s,c.x,z)))continue
   const lane=z>=25&&z<=27
   const value=n+(u&&v?14:10)+(lane&&u?55:0)
   if(value>=(cost.get(next)??Infinity))continue
   ;(queue[value]??=[]).push(next);prev.set(next,c);cost.set(next,value)
  }
 }
 return null
}
export function walk(s,dt){
 const w=s.walk
 if(!w)return
 w.t+=dt
 if(w.t>=w.duration){s.distance=(s.distance||0)+Math.hypot(w.u,w.v);s.x=w.x;s.z=w.z;s.walk=null}
}
export function placement(s){
 const c=facing(s),kind=s.preview.kind
 if(!c)return {}
 if(c.z>=24&&c.z<=28)return {...c,supporting:false,clear:false}
 const supporting=kind==='brace'?c.tile==='#':kind==='board'?'#v'.includes(c.tile):kind==='fence'?c.tile==='g':c.tile==='_'
 const clear=['board','brace'].includes(kind)?!s.builds.some(b=>b.x===c.x&&b.z===c.z):!blocked(s,c.x,c.z)&&c.tile!=='d'
 if(!supporting||!clear||kind==='board'||kind==='brace')return {...c,supporting,clear}
 const reached=new Set(),queue=[[s.x,s.z]]
 for(const [x,z] of queue){
  if(cell(x,z)?.tile==='=')return {...c,supporting,clear}
  for(const [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
   const k=key(a,b)
   if(!reached.has(k)&&!blocked(s,a,b)&&cell(a,b)!==c){reached.add(k);queue.push([a,b])}
  }
 }
 return {...c,supporting,clear:false}
}
