import {trafficGap} from './roam.js'
import {board,driving,loading,updateDelivery} from './freight.js'
import * as T from 'three'
import {vehicle} from './render/trucks.js'

// The endpoints lie beyond the widest ground footprint at either map edge.
// Traffic runs on view time, independent of the saved weather and event seed.
const west=-22,east=102,loop=east-west
const lanes=[
 {z:25.52,dir:1,starts:[-8,12.4,35,53,74,95]},
 {z:27.58,dir:-1,starts:[-17,3,31,47,68,89]}
]
const kinds=['pickup','box','flatbed','tank','pickup','box','tank','flatbed','pickup','box','tank','flatbed']
const speeds=[4.58,4.18,3.85,3.72,4.73,4.1,3.78,4.06,4.69,3.95,4.15,4.32]
const clamp=T.MathUtils.clamp

// A road-space footprint gives every pair of lamps a soft-edged throw without
// adding two forward lights per vehicle to every material in the village.
const footprint=new T.PlaneGeometry(5,14).rotateX(-Math.PI/2).translate(0,.018,2.55)
function roadLight(half){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{halfLength:{value:half},night:{value:0},brake:{value:0}},
  vertexShader:`
   varying vec2 ground;
   void main(){
    ground=position.xz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 ground;
   uniform float halfLength,night,brake;
   void main(){
    float side=abs(ground.x);
    float nose=ground.y-halfLength;
    float tail=-ground.y-halfLength;
    float shadow=(1.-smoothstep(.64,1.25,side))*
                 (1.-smoothstep(-.37,.36,abs(ground.y)-halfLength));
    float x=side-.58;
    float cone=smoothstep(-.2,.8,nose)*(1.-smoothstep(.85,6.45,nose))*
               (1.-smoothstep(.08,.42+max(0.,nose)*.255,abs(x)));
    float rear=smoothstep(-.08,.23,tail)*(1.-smoothstep(.1,1.45,tail))*
               (1.-smoothstep(.03,.52,abs(x)));
    float lit=night*cone;
    float stop=rear*(.12*night+.43*brake);
    float opacity=.57*shadow+.43*lit+stop;
    vec3 glow=vec3(.89,.75,.45)*lit*.43+vec3(.69,.034,.016)*stop;
    gl_FragColor=vec4(glow/max(.001,opacity),min(.84,opacity));
   }`
 })
 return new T.Mesh(footprint,material)
}

// Keep pedestrians on the outer kerb of the two shoulder tiles.
export function roadZ(z){
 const weight=centre=>Math.max(0,1-Math.abs(z-centre))
 return z-.29*weight(24.5)+.4*weight(28.5)
}
export function traffic(scene){
 const vehicles=[],fleet=[]
 for(const lane of lanes)for(const start of lane.starts){
  const i=fleet.length,kind=kinds[i],body=vehicle(kind,i)
  const half=kind==='pickup'?2.4:2.75
  const lamp=roadLight(half)
  body.add(lamp)
  body.position.set(start,.033,lane.z)
  body.rotation.y=lane.dir*Math.PI/2
  body.userData.speed=speeds[i]
  body.userData.kind=kind
  vehicles.push(body)
  fleet.push({body,half,uniforms:lamp.material.uniforms,dir:lane.dir,cruise:speeds[i],
   x:start,z:lane.z,speed:speeds[i],travel:0,brake:0,step:0})
  scene.add(body)
 }
 // A single bounded spill light lets the passing lamps pick up the player's
 // clothes and roadside objects. Cross-fade before changing the source.
 const spill=new T.SpotLight(0xffde9e,0,6.7,.48,.82,1.48)
 scene.add(spill,spill.target)
 let source

 function canStep(tileX,tileZ){
  const x=tileX+.5,z=roadZ(tileZ+.5)
  return !fleet.some(car=>Math.abs(car.z-z)<1.19&&Math.abs(car.x-x)<car.half+.32)
 }

 let reserved,ride,lastPickup
 function advance(dt,x,z,s,pedal){
  const step=s.walk
  if(!loading(s))reserved=null
  else reserved??=fleet.filter(car=>car.dir===1&&car.x<22.5).sort((a,b)=>b.x-a.x)[0]
  const driver=driving(s)?fleet[s.haul.car]:null
  // Measure all gaps on the same snapshot. The nearest leader can be on
  // the other side of the wrap, so a queue cannot overlap at the boundary.
  for(const car of fleet){
   let clearance=trafficGap(s,car)
   for(const other of fleet){
    if(car===other||car.dir!==other.dir)continue
    const ahead=((other.x-car.x)*car.dir+loop)%loop
    clearance=Math.min(clearance,ahead-car.half-other.half-1.65)
   }
   // Ease back into a regular headway after a queue clears. Otherwise
   // every faster vehicle will eventually bunch behind the slowest truck.
   const pace=4+.4*(car.cruise-4)+clamp((clearance-14)*.12,-1,.78)
   // Reserve a crossing through the entire step. If a truck is already
   // alongside the waiting pedestrian it finishes passing to clear the tile.
   const hold=(px,pz)=>{
    const ahead=(px-car.x)*car.dir-car.half
    if(ahead>0&&Math.abs(car.z-pz)<1.23)clearance=Math.min(clearance,ahead-1.25)
   }
   if(!driver&&!s.pickup?.inside){
    hold(x,z)
    if(step)hold(step.x+.5,roadZ(step.z+.5))
   }
   if(car===reserved)clearance=Math.min(clearance,22.5-car.x)
   const target=Math.min(pace,Math.sqrt(2*2.6*Math.max(0,clearance-.03)))
   const speed=car.speed+clamp(target-car.speed,-4.8*dt,1.22*dt)
   let next=clamp(clearance/dt,0,speed)
   if(car===driver){
    const acceleration=pedal>0?2.7:pedal<0?-5.6:-1.12
    const desired=s.haul.remaining>0?clamp(car.speed+acceleration*dt,0,8):2
    next=s.haul.phase==='arrived'?0:Math.min(desired,Math.sqrt(9*Math.max(0,clearance-.05)))
    updateDelivery(s,dt,car.x+next*dt,next)
   }
   if(next<car.speed-.65*dt||next<.2)car.brake=1
   else car.brake=Math.max(0,car.brake-dt*3.2)
   car.speed=next
   car.step=next*dt
  }
  for(const car of fleet){
   car.x+=car.step*car.dir
   if(car===driver){car.x=s.haul.x;car.speed=s.haul.speed}
   if(car===reserved&&car.x>=22.46&&board(s,fleet.indexOf(car))){
    ride=s.haul;reserved=null;car.x=22.5;car.speed=0
   }
   car.travel+=car.step
   if(car.x>east)car.x-=loop
   if(car.x<west)car.x+=loop
  }
 }

 function update(dt,x,z,day,s,pedal=0){
  if(s.pickup!==lastPickup){
   lastPickup=s.pickup
   if(s.pickup&&Math.abs(s.pickup.z-26.5)<4.7&&!driving(s)){
    for(const dir of [-1,1])fleet.filter(c=>c.dir===dir).forEach((car,i)=>{
     car.x=west+((s.pickup.x-west+(i-2.5)*loop/6+loop)%loop)
    })
   }
  }
  if(driving(s)&&ride!==s.haul){
   // Restore the reserved cab in a clear section of its lane on reload.
   ride=s.haul
   const lane=fleet.filter(car=>car.dir===1)
   lane.forEach((car,i)=>{
    car.x=west+((ride.x-west+(i-ride.car)*loop/lane.length+loop)%loop)
    if(i===ride.car)car.speed=ride.speed
   })
  }
  if(!driving(s))ride=null
  const elapsed=s.screen||s.run?.dead?0:Math.max(0,Math.min(dt,.25))
  const segments=Math.ceil(elapsed*30)
  for(let i=0;i<segments;i++)advance(elapsed/segments,x,z,s,pedal)
  const night=1-T.MathUtils.smoothstep(day,.1,.72)
  let nearest,range=16*16
  for(const car of fleet){
   const {body}=car
   body.position.x=car.x
   body.userData.speed=car.speed
   body.visible=Math.abs(car.x-x)<25&&Math.abs(car.z-z)<24
   if(!body.visible)continue
   body.userData.drive(car.travel,night>.1,car.brake>.18)
   car.uniforms.night.value=night
   car.uniforms.brake.value=car.brake
   const dx=car.x+car.dir*(car.half+2)-x
   const d=dx*dx+(car.z-z)**2
   if(d<range){nearest=car;range=d}
  }
  if(source!==nearest){
   spill.intensity=Math.max(0,spill.intensity-elapsed*124)
   if(!spill.intensity)source=nearest
  }
  if(source){
   const front=source.x+source.dir*source.half
   spill.position.set(front,.8,source.z)
   spill.target.position.set(front+source.dir*4,.02,source.z)
   if(source===nearest)spill.intensity=Math.min(12*night,spill.intensity+elapsed*83)
  }
 }
 return {update,vehicles,canStep}
}
