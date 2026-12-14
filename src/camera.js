import * as T from 'three'
const {smoothstep:ease,damp}=T.MathUtils
const V=T.Vector3
const delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export function rig(cam,walls){
 let fall=0,yaw=0,still=0,arc=0,side=0,tracking=0,lastBeat,beat=9,previous,rest=0,door=0,reach=2.25
 const focus=new V(),eye=new V(),look=new V(),ray=new T.Ray(),hit=new V()
 // Furniture below shoulder level can pass beneath the lens.
 const boxes=walls.filter(({w,d,x,z})=>w<=.22&&d>=2||d<=.22&&w>2&&z!==8.37||w===.48||w===4.4||w===.32||w===.771||w===1.32||w===1.18)
 .map(({x,z,w,d})=>new T.Box3(new V(x-w/2-.12,0,z-d/2-.12),new V(x+w/2+.12,4,z+d/2+.12)))
 return (s,dt,vx,vz,floor)=>{
  const r=s.run,a=r.action,foe=r.foe,move=Math.hypot(vx,vz),combat=foe.active&&foe.hp>0
  const chase=combat&&move>2.6&&!a&&s.z>9&&s.z<21
  if(previous!==s){previous=s;yaw=r.yaw;lastBeat=r.beat;still=arc=side=rest=fall=door=0;beat=9;reach=2.42}
  if(lastBeat!==r.beat){lastBeat=r.beat;beat=0}
  beat+=dt
  const push=.72*ease(beat,0,.8)*(1-ease(beat,1.65,2.55))
  still=move||combat||Math.abs(delta(yaw,r.yaw))>.14?0:still+dt
  arc=T.MathUtils.clamp(arc+dt*(still>1.3&&s.settings.motion?.5:-1.45),0,1)
  const orbit=.55*ease(arc,0,1)
  if(chase){
   const target=Math.atan2(vx,vz)+Math.PI/2
   if(side<.01)tracking=target
   else tracking+=delta(tracking,target)*(1-Math.exp(-dt*7))
  }
  side=damp(side,chase?1:0,4,dt)
  if(a?.kind!=='attack')yaw+=delta(yaw,r.yaw)*(1-Math.exp(-dt*9))
  const fight=a?.kind==='attack'&&Math.hypot(s.x-foe.x,s.z-foe.z)<3?ease(a.t,0,.35)*(1-ease(a.t,.5,.85)):0
  const horizontal=yaw+orbit+delta(yaw+orbit,tracking)*side
  const forward=new V(Math.sin(horizontal),0,Math.cos(horizontal)),right=new V(-forward.z,0,forward.x)
  const near=Math.abs(s.x)<1.05&&Math.abs(s.z-4.5)<3.2
  door=damp(door,near?1:0,5,dt)
  const fallen=r.dead||a?.kind==='death'
  fall=damp(fall,fallen?1:0,3,dt)
  const height=1.06-.59*fall
  focus.set(s.x,height+floor,s.z)
  eye.copy(focus).addScaledVector(right,.53*(1-side)*(1-.87*door)).addScaledVector(forward,-(2.29-push-.31*door)*(1-side)-9.7*side)
  eye.y=floor+1.64+side*1.25+.24*door
  look.copy(focus).addScaledVector(right,.48*(1-side)*(1-.9*door)).addScaledVector(forward,.38*(1-side))
  const sleep=a?.kind==='sleep',sit=a?.kind==='sit'
  if(sleep||sit){
   const u=Math.min(a.t,a.duration-a.t)
   rest=ease(u,0,sleep?1.85:.8)
   focus.lerp(sleep?new V(3.24,1.26,-3.05):new V(-4.39,1.17,2.43),rest)
   look.lerp(focus,rest)
   eye.lerp(sleep?new V(5.34,2.38,-1.16):new V(-2.1,1.83,1.1),rest)
  }else rest=0
  ray.origin.copy(focus);ray.direction.subVectors(eye,focus).normalize()
  let length=eye.distanceTo(focus)
  for(const box of boxes)if(ray.intersectBox(box,hit))length=Math.min(length,hit.distanceTo(focus)-.08)
  reach=Math.max(.16,Math.min(length,damp(reach,length,9,dt)))
  ray.at(reach,cam.position)
  if(fight)look.lerp(new V((s.x+foe.x)/2,1.18,(s.z+foe.z)/2),fight)
  look.lerp(focus,1-ease(reach,.4,1.55))
  cam.lookAt(look)
  cam.fov=93-28*fight-43*side-39*rest-11*push+10*(1-ease(reach,.4,1.4))
  cam.updateProjectionMatrix()
  cam.userData={side,orbit,push,reach}
  return focus
 }
}
