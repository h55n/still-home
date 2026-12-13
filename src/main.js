import {roomAt} from './valley.js'
import {guard} from './guard.js'
import './style.css'
import * as T from 'three'
import {view} from './view.js'
import {fresh,tick,save,discover} from './sim.js'
import {interfaceGame} from './ui.js'
import {sound,listen,mix} from './audio.js'
import {furnishing} from './garden.js'
let s=fresh(),playing=false,build=null,saveTimer=0,stamp='',cinema=false
const sites=[],walls=[],keys=new Set(),decor=new T.Group()
function block(x,z,w,d){walls.push({x,z,w,d})}
for(let side of [-1,1]){
 block(side*6,0,.18,9)
 block(side*3.5,4.5,5,.18)
}
block(0,-4.5,12,.18)
function blocked(x,z,r=.24){
 if(s.capacity>12&&Math.hypot(x-3.37,z-5.5)<.54+r)return true
 return Math.max(Math.abs(x),Math.abs(z))>48||walls.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)
}
const safety=guard(document.querySelector("canvas"),()=>keys.clear())
const game=safety.start(()=>view((id,name,x,z)=>sites.push({id,name,x,z}),block))
game.scene.add(decor)
safety.ready(()=>!playing||save(s))
const indoors=()=>Math.abs(s.x)<6&&Math.abs(s.z)<4.5
function nearest(){
 let min=2.16,best=null
 for(let p of sites){
  if(roomAt(s.x,s.z)!==roomAt(p.x,p.z))continue
  if(indoors()!==(Math.abs(p.x)<6&&Math.abs(p.z)<4.5))continue
  const dist=Math.hypot(s.x-p.x,s.z-p.z)
  if(p.id==="radio"&&s.day<=2&&dist<3.05&&!best)best=p
  if(dist<min){best=p;min=dist}
 }
 return best
}
const root=document.querySelector('#ui')
const ui=interfaceGame({state:()=>s,sites,nearest,reset(state){s=state;playing=true;saveTimer=0;keys.clear()},sound:()=>sound(s),placing:()=>!!build,cancel:()=>finish(false),place})
function place(kind){
 if(!indoors())return ui.toast('Step inside the cottage first.')
 if(kind==='Remove'&&!s.placed.length)return ui.toast('There are no new pieces here yet.')
 const ghost=kind==='Remove'?new T.Group():furnishing(kind)
 const marker=new T.Mesh(new T.RingGeometry(.44,.5,36),new T.MeshBasicMaterial({color:0xffdd99,side:T.DoubleSide}))
 marker.rotation.x=-Math.PI/2;marker.position.y=.035;ghost.add(marker)
 build={kind,x:Math.round(s.x*2)/2,z:Math.round(s.z*2)/2,rotation:0,ghost,marker}
 game.scene.add(ghost);preview()
}
function preview(){
 const {x,z,rotation,kind,marker,ghost}=build
 ghost.position.set(x,.16,z);ghost.rotation.y=rotation
 build.index=s.placed.findIndex(p=>Math.hypot(x-p.x,z-p.z)<.49)
 build.valid=kind==='Remove'?build.index>=0:build.index<0&&!blocked(x,z,.34)&&s.placed.length<48
 marker.material.color.set(build.valid?0xc6ff94:0xff6143)
}
function finish(ok){
 if(ok){
  if(!build.valid)return ui.toast('Choose a clear spot, or centre the ring over a piece to remove it.')
  let {x,z,rotation,kind,index}=build
  if(kind==='Remove')s.placed.splice(index,1)
  else s.placed.push({x,z,rotation,kind})
  sound(s)
 }
 game.scene.remove(build.ghost);build=null
}
function axis(k){
 return [Number(k==='d'||k==='arrowright')-Number(k==='a'||k==='arrowleft'),Number(k==='s'||k==='arrowdown')-Number(k==='w'||k==='arrowup')]
}
window.addEventListener('keydown',e=>{
 let k=e.key.toLowerCase()
 if(e.altKey||e.ctrlKey)return
 if(build){
  let [u,v]=axis(k)
  if(k==='escape'||k==='enter')return finish(k==='enter')
  if(k==='r')build.rotation+=Math.PI/2
  build.x=T.MathUtils.clamp(build.x+(u+v)*.5,-5.5,5.5)
  build.z=T.MathUtils.clamp(build.z+(v-u)*.5,-4,4)
  preview();return
 }
 if(ui.paused()){cinema=false;root.hidden=false;keys.clear();return}
 if(k==='c'&&!e.repeat)root.hidden=cinema=!cinema
 keys.add(k)
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>keys.clear())
window.addEventListener('pagehide',()=>{if(playing&&!document.querySelector("#overlay").classList.contains("title"))save(s)})
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.16)
window.addEventListener('mousemove',e=>{
 if(!build)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},game.cam)
 let p=ray.ray.intersectPlane(plane,new T.Vector3())
 if(!p)return
 build.x=T.MathUtils.clamp(Math.round(p.x*2)/2,-5.5,5.5)
 build.z=T.MathUtils.clamp(Math.round(p.z*2)/2,-4,4);preview()
})
document.querySelector('canvas').onclick=()=>{if(build)finish(true)}
let prev=performance.now(),vx=0,vz=0
function simulate(dt,paused){
 vx=vz=0
 if(!paused){
  for(let key of keys){let [u,v]=axis(key);vx+=.7071*(u+v);vz+=.7071*(v-u)}
  const speed=(keys.has('shift')?5.6:3.4)/Math.max(1,Math.hypot(vx,vz));vx*=speed;vz*=speed
  for(let i=0;i<4;i++){
   if(!blocked(s.x+vx*dt/4,s.z))s.x+=vx*dt/4;else vx=0
   if(!blocked(s.x,s.z+vz*dt/4))s.z+=vz*dt/4;else vz=0
  }
  discover(s)
  tick(s,dt*24/s.settings.length)
  if((saveTimer+=dt)>30){saveTimer=0;if(!save(s))ui.toast('Save unavailable. Check browser storage.')}
 }else keys.clear()
}
function draw(dt,title){
 let next=JSON.stringify(s.placed)
 if(next!==stamp){
  decor.clear()
  for(let p of s.placed){
   let o=furnishing(p.kind);o.position.set(p.x,.16,p.z);o.rotation.y=p.rotation||0;decor.add(o)
  }
  stamp=next
 }
 decor.visible=indoors()
 game.render(s,dt,vx,vz,title)
}
function frame(now){
 requestAnimationFrame(frame)
 const recovering=safety.down
 const dt=recovering?0:Math.min(.1,Math.max(0,(now-prev)/1000));prev=now
 const title=document.querySelector('#overlay').classList.contains('title')
 if(title)playing=false
 const paused=ui.paused()||!!build||document.hidden||recovering
 if(!safety.draw(game.renderer,()=>{draw(dt,title);ui.update()},game.invalidate))return
 simulate(dt,paused)
 try{listen(s,dt,!!(vx||vz),paused)}catch(error){console.error('Audio unavailable',error)}
}
requestAnimationFrame(frame)
if(location.hash==='#review')window.review={mix,state:()=>s,sites,walls,blocked,game,ui,nearest,place}
