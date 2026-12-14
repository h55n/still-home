import * as T from 'three'
import {box,ball,batch,group,halo} from './kit.js'

function moving(o){
 o.traverse(part=>{part.layers.set(1);part.castShadow=false})
}
function spring(hinge,open,dt){
 let v=hinge.userData.velocity||0
 // Integrate a damped hinge in short steps, including slow frames.
 for(let left=dt;left>0;left-=.01){
  const h=Math.min(.01,left)
  v+=((open-hinge.rotation.y)*86-v*14)*h
  hinge.rotation.y+=v*h
 }
 hinge.userData.velocity=v
}
export function domestic(scene,inside,{door,curtains}){
 door.name='Porch hinge'
 for(const o of [door,...curtains]){
  o.userData.dynamic=false;batch(o);moving(o)
 }
 curtains[0].name='Curtain'
 const range=group(inside)
 const dial=box(range,-1.55,1.192,3.535,.57,.075,.022,'#feb959')
 dial.material=new T.MeshBasicMaterial({color:0xffba61})
 const fire=group(range)
 box(fire,-4.3,.774,-3.33,.64,.29,.035,'#251d1b')
 const flames=Array.from({length:9},(_,i)=>{
  const m=ball(fire,-4.54+i*.06,.69,-3.296,.056,.1,.028,'#efa338')
  m.material=new T.MeshBasicMaterial({color:i%2?0xff8321:0xffce63})
  m.material.color.multiplyScalar(2.6)
  return m
 })
 flames[0].name='Flame'
 const steam=Array.from({length:8},()=> {
  const m=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xfff6e8,depthWrite:false,transparent:true}))
  range.add(m);return m
 })
 steam[0].name='Steam'
 // Trails on actual panes, only between the timber rails.
 const glass=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
  color:0xb4d6f3,transparent:true,depthWrite:false,opacity:.13,side:T.DoubleSide
 }),128)
 glass.name='Runnels';glass.frustumCulled=false
 range.add(glass)
 const pose=new T.Object3D()
 moving(range)
 const beams=group(scene)
 for(const [x,z] of [[-7,10],[21,15.35]])for(const side of [-1,1])
  box(beams,x+2.195,.74,z+.68*side,.025,.19,.31,'#ffdb98')
 batch(beams)
 const glassBulb=new T.MeshBasicMaterial({color:0xffdc99})
 beams.children[0].material=glassBulb
 moving(beams)
 return (s,t,dt,cut,day)=>{
  glassBulb.color.set(0xffdc99).multiplyScalar((1-day)*3)
  beams.visible=day<.94
  const near=Math.hypot(s.x,s.z-4.5)
  spring(door,near<(s.z>4.5?4.65:2.85)&&Math.abs(s.x)<1.45?-1.53:0,dt)
  door.visible=true

  const storm=s.weather==='Storm'
  curtains.forEach((g,i)=>{
   g.rotation.x=-(storm?.062:.025)*(1+.56*Math.sin(t*1.8+i*.31)+.4*Math.sin(t*3.1+i))
  })
  dial.visible=s.radio
  fire.visible=s.heater
  flames.forEach((f,i)=>{
   f.scale.y=.091+.036*Math.sin(t*10+i*1.7)+.026*Math.sin(t*6.7+i)
   f.position.y=.655+f.scale.y*.86
   f.rotation.z=.19*Math.sin(t*8+i)
  })
  steam.forEach((m,i)=>{
   m.visible=s.heater
   const a=(t*.55+i/8)%1
   m.position.set(-4.53+.12*a*Math.sin(t*3+a*4),1.54+.86*a**.78,-3.66+.08*Math.sin(i+t*2))
   m.scale.setScalar(.16+.6*a)
   m.material.opacity=.38*Math.sin(a*Math.PI)
  })
  glass.visible=storm||s.weather==='Rain'
  if(glass.visible){
   for(let i=0;i<glass.count;i++){
    const wall=i>=64,side=i%64>=32
    const u=(i*.618034%1-.5)*1.4
    const a=(i*.436+t*(.22+(i%9)*.046)*(storm?1.8:1))%1
    const y=2.54-1.26*a**1.45
    if(wall)pose.position.set(-5.727,y,(side?-1.6:2.45)-u)
    else pose.position.set((side?3.05:-3.23)+u,y,-4.227)
    pose.rotation.y=wall?Math.PI/2:0
    pose.scale.set(.014,.02+.14*Math.sin(Math.PI*a),1)
    pose.updateMatrix();glass.setMatrixAt(i,pose.matrix)
   }
   glass.instanceMatrix.needsUpdate=true
  }
 }
}
