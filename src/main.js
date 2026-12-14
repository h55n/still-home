import './style.css'
import {roomAt} from './valley.js'
import {guard} from './guard.js'
import {view} from './view.js'
import {save,load,discover} from './sim.js'
import {begin,newRun,advance,command,hint} from './survival.js'
import {display} from './ui.js'
import {sound,listen,cue,stopVoice} from './audio.js'
import {furnishing} from './garden.js'

let s=begin(load()||newRun()),elapsed=0,paused=false,vx=0,vz=0
const keys=new Set(),sites=[],walls=[]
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
const canvas=document.querySelector('canvas'),safety=guard(canvas,()=>keys.clear())
const game=safety.start(()=>view((id,name,x,z)=>sites.push({id,name,x,z}),block,walls))
game.scene.userData.sites=sites
safety.ready(()=>save(s))
const decor=[]
function furnish(){
 for(const o of decor)o.removeFromParent()
 decor.length=0
 for(const p of s.placed){
  const o=furnishing(p.kind);o.position.set(p.x,.16,p.z);o.rotation.y=p.rotation||0;game.scene.add(o);decor.push(o)
 }
}
furnish()
const indoors=p=>Math.abs(p.x)<6&&Math.abs(p.z)<4.5
function nearest(){
 let min=Infinity,best=null
 for(const p of sites){
  if(roomAt(s.x,s.z)!==roomAt(p.x,p.z)||indoors(s)!==indoors(p))continue
  const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz)
  if(d>(p.id==='radio'?2.7:1.85))continue
  const face=(dx*Math.sin(s.run.yaw)+dz*Math.cos(s.run.yaw))/(d||1)
  const cost=d-.45*face+(hint(s,p.id)?0:.35)
  if(cost<min){best=p;min=cost}
 }
 return best
}
const ui=display()
function checkpoint(){
 if(!save(s))ui.notice('Browser storage unavailable')
 elapsed=0
}
function act(id){
 const target=nearest()
 if(id==='trade'&&target?.id!=='radio')return
 if(!id||!command(s,id))return
 if(target&&(target.id===id||id==='trade'))s.run.yaw=Math.atan2(target.x-s.x,target.z-s.z)
}
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 const k=e.key.toLowerCase()
 sound(s)
 if(k==='escape'){paused=!paused;keys.clear();checkpoint();return}
 if(s.run.dead&&s.run.action.t>=2&&k==='enter'){stopVoice();s=newRun();paused=false;keys.clear();furnish();checkpoint();return}
 if(paused||s.run.dead)return
 if(k==='e')act(nearest()?.id)
 else if(k==='r')act('trade')
 else if(k==='q')act('use')
 else if(k===' ')act('attack')
 else if(k==='l')act('lamp')
 else keys.add(k)
})
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>keys.clear())
window.addEventListener('pagehide',checkpoint)
canvas.addEventListener('pointerdown',e=>{sound(s);canvas.setPointerCapture(e.pointerId)})
canvas.addEventListener('pointermove',e=>{
 if(e.buttons&&!paused&&!s.run.action)s.run.yaw-=e.movementX*.005
})
const down=k=>Number(keys.has(k))
function simulate(dt){
 const r=s.run
 vx=vz=0
 if(!r.action&&!r.dead){
  r.yaw+=dt*2.15*(down('arrowleft')-down('arrowright'))
  const f=down('w')+down('arrowup')-down('s')-down('arrowdown'),l=down('a')-down('d')
  const speed=(down('shift')?5.3:down('v')?1.6:3.3)/Math.max(1,Math.hypot(f,l))
  const x=s.x,z=s.z,dx=speed*(f*Math.sin(r.yaw)+l*Math.cos(r.yaw))*dt/5,dz=speed*(f*Math.cos(r.yaw)-l*Math.sin(r.yaw))*dt/5
  for(let i=0;i<5;i++){
   if(!blocked(s.x+dx,s.z))s.x+=dx
   if(!blocked(s.x,s.z+dz))s.z+=dz
  }
  if(dt){vx=(s.x-x)/dt;vz=(s.z-z)/dt}
  discover(s)
 }
 const beat=r.beat,attack=r.foe.hit,prior=r.action,active=r.foe.active
 advance(s,dt,blocked)
 if(r.beat!==beat||r.foe.hit>attack||prior!==r.action||active!==r.foe.active){
  cue(s,ui.notice,prior,attack,active,beat)
  checkpoint()
 }
 if((elapsed+=dt)>20)checkpoint()
}
let prev=performance.now(),manual=false
function step(dt){
 if(paused)dt=0
 if(dt)simulate(dt)
 safety.draw(game.renderer,()=>{game.render(s,dt,vx,vz);ui.update(s,nearest(),paused)},game.invalidate)
 listen(s,dt,Math.hypot(vx,vz),paused)
}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.1,Math.max(0,(now-prev)/1000));prev=now
 if(!manual&&!document.hidden)step(safety.down?0:dt)
}
requestAnimationFrame(frame)
if(location.hash==='#review')window.review={state:()=>s,sites,walls,blocked,game,nearest,act,step,simulate,freeze(){manual=true},reset(){ui.notice('');stopVoice();s=newRun();keys.clear();paused=false;furnish()}}
