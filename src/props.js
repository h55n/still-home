import * as T from 'three'
import {group,box,ball,cyl,glow,texture,batch} from './kit.js'

function plate(parent,x,y,z,w,h,text,angle=0){
 const map=texture(512,c=>{
  c.fillStyle='#1e312f';c.fillRect(0,0,512,512)
  c.strokeStyle=c.fillStyle='#f4d6a1';c.lineWidth=9;c.strokeRect(9,21,494,470)
  c.textAlign='center';c.font='bold 302px Arial';c.fillText(text,256,365,440)
 })
 map.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x464746}))
 m.position.set(x,y,z);m.rotation.y=angle;parent.add(m)
 return m
}
function clock(parent,x,y,z,angle,scale){
 const base=group(parent);base.position.set(x,y,z);base.rotation.y=angle;base.scale.setScalar(scale)
 const map=texture(512,c=>{
  c.translate(256,256);c.fillStyle='#d8c6a0';c.fillRect(-256,-256,512,512)
  c.fillStyle='#2a201c';c.textAlign='center';c.font='bold 46px Georgia'
  for(let i=0;i<60;i++){
   c.fillRect(-3,-241,6,i%5?10:24);c.rotate(Math.PI/30)
  }
  for(let i=1;i<=12;i++)c.fillText(i,184*Math.sin(i*Math.PI/6),15-184*Math.cos(i*Math.PI/6))
 })
 map.colorSpace=T.SRGBColorSpace
 cyl(base,0,0,-.055,.55,.55,.09,'#472e24',48).rotation.x=1.571
 base.add(new T.Mesh(new T.CircleGeometry(.5,48),new T.MeshBasicMaterial({map})))
 const hands=[group(base),group(base)]
 box(hands[0],0,.127,.016,.041,.304,.02,'#181e22')
 box(hands[1],0,.19,.033,.019,.44,.02,'#802922')
 return minute=>{hands[0].rotation.z=-minute*Math.PI/360;hands[1].rotation.z=-minute*Math.PI/30}
}
export function props(scene,site,block){
 const iron='#2e3638',steel='#82928c',wood='#664836',body=group(scene)
 box(body,-1.18,2.84,3.08,.035,.57,.035,iron)
 cyl(body,-1.18,2.62,3.08,.07,.24,.18,iron)
 glow(body,-1.18,2.51,3.08,.19,.06,.19,'#ffc882')
 const fitting=group(scene)
 for(let i=0;i<5;i++)cyl(fitting,-.56,.94+i*.037,3.66,.088,.088,.032,i%2?iron:'#bd915d')
 const barter=group(scene)
 cyl(barter,-.56,1,3.66,.098,.098,.24,'#a45331')
 cyl(barter,-.56,1.01,3.66,.1,.1,.12,'#decca8')
 const clocks=[clock(scene,3.12,2.25,-4.06,0,.68),clock(scene,-1.49,2.09,4.27,Math.PI,.59)]
 box(body,0,3.23,0,12,.09,9,'#544e43')
 for(let i=-5;i<=5;i+=2)box(body,i,3.1,0,.17,.22,9,wood)
 box(body,1,5.62,16.1,2.1,.13,.15,iron)
 box(body,1,5.48,15.9,.81,.16,.43,iron)
 glow(body,1,5.39,15.9,.7,.06,.35,'#ffbd74')
 for(let x of [8.6,10,11.4])glow(body,x,3.93,22,.11,.09,1.7,'#bdfff5')
 plate(scene,10,4.21,20.9,5,.68,'VALE  /  WATER',Math.PI)
 box(body,1.68,1,8.37,.1,2,.1,wood)
 plate(scene,1.68,1.81,8.28,1.45,.39,'←   VALE OIL',Math.PI)
 site('pump','Filter pump',10,21);block(10,21,1,.65)
 box(body,10,.52,21,1,.98,.63,iron)
 for(let i=0;i<6;i++)box(body,10,.21+i*.102,20.67,.88,.036,.05,steel)
 cyl(body,10.31,1.38,21,.045,.045,.74,steel)
 box(body,10.12,1.73,21,.45,.09,.086,steel)
 const jug=group(scene)
 box(jug,9.87,1.22,21,.31,.42,.21,'#578d9e')
 box(jug,9.87,1.22,21,.315,.137,.22,'#ede6cb')
 cyl(jug,9.87,1.465,21,.065,.065,.07,iron)
 ball(jug,9.87,1.24,20.88,.045,.054,.009,'#234c64')
 const lamp=glow(scene,10,1.02,20.66,.83,.04,.024,'white')
 box(body,4.77,2.37,1.08,.07,.96,.07,iron)
 box(body,4.77,2.76,1.57,.07,.09,1.05,iron)
 box(body,4.77,2.71,2.02,1,.12,.21,iron)
 glow(body,4.77,2.64,2.02,.91,.047,.16,'#ffdda1')
 const fixed=group(scene)
 for(let i=0;i<3;i++)box(fixed,4.77,1.71+i*.124,1.39,1.54,.099,.084,wood,0,.1)
 const led=glow(scene,4.77,1.35,1.52,.36,.068,.033,'white')
 led.material=led.material.clone()
 plate(scene,4.77,1.2,1.57,.87,.19,'SEAL BY 8 PM')
 plate(scene,-1.18,.76,3.39,1.01,.18,'RATION  /  PART',Math.PI)
 plate(scene,4.9,1.36,6.56,.8,.22,'CISTERN')
 box(body,4.9,.76,6.55,.19,.94,.08,iron)
 const level=glow(scene,4.9,.76,6.6,.1,1,.04,'#93d7de')
 const jugHand=scene.getObjectByName('Canister')
 const spout=new T.Vector3()
 const poured=Array.from({length:24},()=>ball(scene,0,0,0,.014,.027,.014,'#84adbd'))
 for(const drop of poured)drop.material=new T.MeshStandardMaterial({color:0x8cb7ca,roughness:.13,emissive:0x213944})
 const reserve=group(scene)
 for(let i=0;i<3;i++){
  const can=group(reserve)
  cyl(can,-4.97,1.21,-1.45-i*.28,.098,.098,.24,'#a45331')
  cyl(can,-4.97,1.22,-1.45-i*.28,.1,.1,.12,'#decca8')
 }
 // Mechanical condition dials on the shortwave, also readable without sound.
 box(body,-1.67,1.61,4.323,1.39,.414,.17,wood)
 const needles=[]
 for(const [i,name] of ['FOOD','WATER','HEALTH'].entries()){
  const x=-2.11+i*.44
  plate(scene,x,1.48,4.23,.41,.13,name,Math.PI)
  const needle=group(scene);needle.position.set(x,1.61,4.21)
  box(body,x,1.66,4.24,.4,.21,.04,'#e3d4af')
  for(let k=-3;k<=3;k++){
   const a=k*.38
   box(body,x+.153*Math.sin(a),1.61+.153*Math.cos(a),4.213,.015,.035,.012,k===3?'#922a15':k===-3?'#38724e':iron,0,-a)
  }
  box(needle,0,.073,0,.022,.16,.02,'#982f21')
  needles.push(needle)
 }
 batch(body)
 return (s,t)=>{
  const r=s.run
  if(r.action?.id==='tank')jugHand.localToWorld(spout.set(0,.285,0))
  for(const [i,drop] of poured.entries()){
   const a=r.action
   drop.visible=a?.id==='tank'&&a.t>.5&&a.t<1.13
   if(!drop.visible)continue
   const u=(i/24+t*3)%1
   drop.position.set(T.MathUtils.lerp(spout.x,4.9,u)+.008*Math.sin(i),T.MathUtils.lerp(spout.y,1.73,u*u),T.MathUtils.lerp(spout.z,5.8,u))
  }
  clocks.forEach(f=>f(s.minute))
  needles.forEach((m,i)=>m.rotation.z=([s.hunger,s.thirst,s.health][i]/100-.5)*2.36)
  reserve.children.forEach((o,i)=>o.visible=s.bag.veg>i)
  fixed.visible=r.fixed
  led.material.color.set(r.fixed?0xa7ffe3:0xff4520).multiplyScalar(r.fixed?3:2+Math.sin(t*6))
  fitting.visible=!r.traded;barter.visible=r.traded
  jug.visible=!r.canister&&!r.delivered&&!r.fetched
  lamp.visible=jug.visible
  level.scale.y=.88*Math.min(1,s.water/3);level.position.y=.31+level.scale.y/2
 }
}
