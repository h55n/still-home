import {validPickup} from './pickupState.js'
export {validPickup}
import * as T from 'three'
import {cell,blocked} from './grid.js'
import {vehicle} from './render/trucks.js'

// The maintenance pickup is a short wheelbase version of the road fleet.
// Pose coordinates are metres, wheels point down local +Z at zero yaw.
const scale=.89,halfWidth=.94*scale,halfLength=2.42*scale
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const towards=(a,b,d)=>a+clamp(b-a,-d,d)
const spawn=()=>({x:49,z:19.5,yaw:0,speed:0,steer:0,travel:0,fuel:100,hp:100,inside:false})

export function initRoam(s){
 if(!s.pickup||!validPickup(s.pickup)||!cell(Math.floor(s.pickup.x),Math.floor(s.pickup.z))){
  s.pickup=spawn()
  // A returning player may be standing on the new parking spot.
  if(s.world&&occupies(s,s.x,s.z))s.pickup.x=46
 }
 return s.pickup
}
function frame(p){
 const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw),ss=Math.abs(sin),cc=Math.abs(cos)
 return {...p,sin,cos,ss,cc,rx:ss*halfLength+cc*halfWidth,rz:cc*halfLength+ss*halfWidth}
}
// Separating axes for the truck and an axis-aligned obstacle.
function intersects(f,x,z,w,d){
 const dx=x-f.x,dz=z-f.z
 return Math.abs(dx)<f.rx+w&&Math.abs(dz)<f.rz+d&&
  Math.abs(dx*f.cos-dz*f.sin)<halfWidth+w*f.cc+d*f.ss&&
  Math.abs(dx*f.sin+dz*f.cos)<halfLength+w*f.ss+d*f.cc
}
export function occupies(s,x,z){
 const p=s.pickup
 return !!p&&!p.inside&&Math.abs(x+.5-p.x)<3&&Math.abs(z+.5-p.z)<3&&
  intersects(frame(p),x+.5,z+.5,.22,.22)
}
function nearby(s){
 const p=s.pickup
 return !!p&&!s.walk&&!s.run.dead&&!s.run.action&&!s.work&&!s.task&&!s.preview&&
  intersects(frame(p),s.x+.5,s.z+.5,1.06,1.06)
}
function laneOverlap(f){
 return f.z+f.rz>24.48&&f.z-f.rz<28.61
}
export function trafficGap(s,car){
 const p=s.pickup
 if(!p||Math.abs(p.z-car.z)>4)return Infinity
 const f=frame(p),ahead=(p.x-car.x)*car.dir
 if(ahead<=0||Math.abs(car.z-p.z)>=f.rz+1.08)return Infinity
 return Math.max(0,ahead-car.half-f.rx-.72)
}
function contact(s,f,cars){
 for(const car of cars){
  const {x,z}=car.position
  if(intersects(f,x,z,car.userData.kind==='pickup'?2.42:2.76,.95))return 'traffic'
 }
 for(let z=Math.floor(f.z-f.rz);z<=Math.floor(f.z+f.rz);z++){
  for(let x=Math.floor(f.x-f.rx);x<=Math.floor(f.x+f.rx);x++){
   if(!intersects(f,x+.5,z+.5,.5,.5))continue
   const c=cell(x,z)
   if(!c||blocked(s,x,z)||c.tile==='d'||c.tile==='_')return 'obstacle'
  }
 }
 // Thin fixtures occupy only a fraction of a walkable tile.
 for(const [x,z] of [[1.5,24.08],[17.5,24.08],[33.5,24.08],[65.5,24.08],
                     [51.3,24.22],[63.51,15.6],[63.24,23.59],[64.03,23.59],
                     [60.5,17.6],[60.5,20.5]]){
  if(intersects(f,x,z,.14,.14))return 'obstacle'
 }
 return ''
}
function findExit(s,cars){
 const p=s.pickup,f=frame(p),candidates=[]
 // Centre of the door first. Allow the opposite door or tailgate if blocked.
 for(let x=s.x-3;x<=s.x+3;x++)for(let z=s.z-3;z<=s.z+3;z++){
  if(blocked(s,x,z)||intersects(f,x+.5,z+.5,.23,.23)||!intersects(f,x+.5,z+.5,1.06,1.06))continue
  const c=cell(x,z)
  if(c.tile==='d'||c.tile==='_'||c.name)continue
  if(cars.some(o=>Math.abs(o.position.x-x-.5)<3&&Math.abs(o.position.z-z-.5)<1.2))continue
  const dx=x+.5-p.x,dz=z+.5-p.z
  candidates.push({x,z,cost:Math.hypot(dx,dz)+.5*Math.abs(dx*f.sin+dz*f.cos-.4)})
 }
 return candidates.sort((a,b)=>a.cost-b.cost)[0]
}
export function roamPrompt(s){
 const p=s.pickup
 if(!p)return ''
 if(!p.inside)return nearby(s)?'E · Drive maintenance pickup':''
 return 'E · Park and exit'
}
export function roamAction(s,key,cars=[]){
 const p=s.pickup
 if(!p||s.screen||s.run.dead)return ''
 if(!p.inside){
  if(key!=='e'||!nearby(s))return ''
  if(s.haul||s.cart&&!s.cartHome)return 'Finish your delivery first'
  if(s.convoy?.[s.day]===1)return 'Finish the convoy run on foot first'
  p.inside=true
  s.x=Math.floor(p.x);s.z=Math.floor(p.z);s.run.yaw=p.yaw
  return 'W / S drive or reverse · A / D steer · Space brakes'
 }
 if(!['e','r','l'].includes(key))return ''
 if(Math.abs(p.speed)>.16)return 'Hold Space to stop first'
 p.speed=0
 if(key==='r'){
  if(p.hp>=100)return 'Pickup in good condition'
  if(!s.bag.parts)return 'Repairs need one fitting'
  s.bag.parts--;p.hp=Math.min(100,p.hp+50)
  return 'Pickup repaired · 1 fitting used'
 }
 if(key==='l'){
  if(p.fuel>=99.9)return 'Tank full'
  if(!s.bag.veg)return 'Fuel trade needs one ration'
  s.bag.veg--;p.fuel=Math.min(100,p.fuel+50)
  return 'Fuel delivered · 1 ration traded'
 }
 if(laneOverlap(frame(p)))return 'Pull off both lanes before parking'
 const spot=findExit(s,cars)
 if(!spot)return 'No clear door · Move to an open verge'
 p.inside=false;p.steer=0
 s.x=spot.x;s.z=spot.z
 s.face=[Math.sign(Math.floor(p.x)-s.x),Math.sign(Math.floor(p.z)-s.z)]
 s.run.yaw=Math.atan2(...s.face)
 return 'Parked · E to drive'
}

export function stepRoam(s,dt,keys,cars=[]){
 const p=s.pickup
 if(!p?.inside||s.screen||s.run.dead||!Number.isFinite(dt)||dt<=0)return ''
 const down=(k,a)=>Number(keys.has(k)||keys.has(a))
 const throttle=down('w','arrowup')-down('s','arrowdown')
 const turn=down('a','arrowleft')-down('d','arrowright')
 const brake=keys.has(' ')
 const steps=Math.ceil(dt*60),h=dt/steps
 let notice=''
 for(let i=0;i<steps;i++){
  const unpowered=p.fuel<=0||p.hp<=0
  // A disabled pickup can be pushed clear of traffic at walking pace.
  const fast=p.z>24.4&&p.z<28.65
  const cap=unpowered?.76:throttle<0?3.25:(fast?8:4.75)*(.6+p.hp*.004)
  const acceleration=brake?10:!throttle?1.8:throttle*p.speed<0?7:unpowered?1:3
  p.speed=towards(p.speed,brake?0:throttle*cap,h*acceleration)
  p.steer=towards(p.steer,turn,h*(turn?3.6:5.4))
  if(!p.speed)continue
  const ds=p.speed*h,dy=ds*p.steer*.416/(1+.015*p.speed*p.speed)
  let yaw=p.yaw+dy
  // Straighten the wheels as steering is released along the highway.
  if(fast&&!turn&&Math.abs(Math.cos(yaw))<.19){
   const lane=Math.PI/2+Math.round((yaw-Math.PI/2)/Math.PI)*Math.PI
   yaw=towards(yaw,lane,Math.abs(ds)*.14)
  }
  const x=p.x+ds*Math.sin(p.yaw+dy*.5),z=p.z+ds*Math.cos(p.yaw+dy*.5)
  const hit=contact(s,frame({x,z,yaw}),cars)
  if(hit){
   const damage=Math.max(0,Math.round((Math.abs(p.speed)-1.45)*3.8))
   p.hp=Math.max(0,p.hp-damage)
   p.speed=0
   notice=damage?'Impact · −'+damage+' condition':hit==='traffic'?'Wait for a gap':'Blocked · Reverse to clear'
   break
  }
  p.travel+=ds;p.yaw=yaw;p.x=x;p.z=z
  p.fuel=Math.max(0,p.fuel-Math.abs(ds)*(fast?.37:.51))
  if(unpowered)notice=p.hp<=0?'Pushing · R to repair':'Pushing · L to trade for fuel'
 }
 s.x=Math.floor(p.x);s.z=Math.floor(p.z);s.run.yaw=p.yaw
 s.face=[Math.round(Math.sin(p.yaw)),Math.round(Math.cos(p.yaw))]
 return notice
}

export function renderPickup(scene){
 const cab=vehicle('pickup',3)
 cab.scale.setScalar(scale)
 cab.name='Vale maintenance pickup'
 const headlights=new T.SpotLight(0xffdea9,0,10,.47,.61,1.45)
 headlights.position.set(0,.8,2.56);headlights.target.position.set(0,.05,8.6)
 cab.add(headlights,headlights.target)
 scene.add(cab)
 let previous=0
 return (s,day)=>{
  const p=s.pickup
  cab.visible=!!p&&Math.hypot(s.x+.5-p.x,s.z+.5-p.z)<23
  if(!cab.visible)return
  cab.position.set(p.x,.033,p.z)
  cab.rotation.y=p.yaw
  const night=p.inside&&day<.65
  headlights.intensity=night?25*(.65-day):0
  cab.userData.drive(p.travel/scale,night,p.inside&&(Math.abs(p.speed)<.2||Math.abs(p.speed)<previous-.01))
  previous=Math.abs(p.speed)
 }
}
