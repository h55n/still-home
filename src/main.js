import {overlays,daylight,ending} from './days.js'
import {voices} from './voices.js'
import {hud} from './ui.js'
import {life,interact,caption} from './household.js'
import {sound,listen,cue} from './audio.js'
import {jobs,processJob,startJob,prompt,deadlines,nextAt} from './missions.js'
import {view} from './view.js'
import {restore,blocked,walk,move,facing,aim,placement} from './grid.js'
import {load,save} from './sim.js'
import {tuning as t} from './config/tuning.ts'
import './style.css'
const update=hud(),game=view(),keys=new Set(),canvas=game.renderer.domElement
let pending,voice
const priorSave=load(),present=overlays(action)
let s=restore(priorSave),manual=false,last=performance.now(),elapsed=0
s.screen=priorSave?(s.outcome?'ending':s.run.dead?'death':s.recovered?'recovered':'back'):'opening'
const zoom=step=>game.rig.setZoom(game.rig.zoom()+step*t.projection.zoomStep)
function travel(buffer=false){
 if(s.screen)return
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 const dx=held('d','arrowright')-held('a','arrowleft'),dz=held('w','arrowup')-held('s','arrowdown')
 if(buffer){if(dx||dz)pending=[dx,dz,keys.has('shift'),performance.now()+t.movement.inputBufferSeconds*1000];return}
 if(pending&&performance.now()>pending[3])pending=null
 if(pending&&!s.walk){move(s,...pending);pending=null}
 else if(dx||dz)move(s,dx,dz,keys.has('shift'))
}
function action(k,c=facing(s)){
 if(s.screen){
  keys.clear()
  if(s.screen==='ending'||s.screen==='death'){
   if(k==='enter'&&(s.screen==='death'||s.endTime>=12)){
    s=restore();s.screen='opening'
   }
  }else if(k==='enter'||k==='escape'&&s.screen!=='opening'){
   if(s.screen==='opening')s.opening=0
   s.screen=null;save(s)
  }
  return
 }
 if(s.run.dead)return
 if(k==='j'||k==='h'||k==='escape'&&!s.work&&!s.preview){
  s.screen=k==='j'?'journal':k==='h'?'stock':'pause';keys.clear();save(s);return
 }
 if(k==='l'&&['porch lamp','lamp'].includes(c?.name))s.hook=c.name==='lamp'?'kitchen':'porch'
 if(!s.preview&&k==='tab'){s.selection=(s.selection||0)+1;s.alternate=!s.alternate}
 if(k==='e'&&!s.preview&&!s.task&&startJob(s,c)){
  if(!manual&&s.work&&!s.progress[s.work.id]){
   voice?.pause();voice=new Audio(voices[Number(s.work.id.slice(1))-1]);voice.volume=.65;voice.play().catch(()=>{})
  }
  return
 }
 if(!s.preview)interact(s,k,c)
 if(k==='escape')s.work=null
 if(k==='+'||k==='=')zoom(1)
 if(k==='-')zoom(-1)
 if(k==='k')save(s)
 if(k==='b'&&!s.task&&!s.work&&!s.run.action)s.preview={kind:'fence',rotation:0}
 if(k==='escape')s.preview=null
 if(s.preview){
  if(k==='r')s.preview.rotation+=Math.PI/2
  if(k==='tab'){
   const choices=Object.keys(t.pieces)
   s.preview.kind=choices[(choices.indexOf(s.preview.kind)+1)%choices.length]
  }
  const p=placement(s)
  if(k==='enter'&&p.supporting&&p.clear){
   const [wood,metal,hp]=t.pieces[s.preview.kind]
   if((s.wood||0)>=wood&&s.bag.parts>=metal){
    s.wood=(s.wood||0)-wood;s.bag.parts-=metal
    s.task={id:'build',clip:'place',t:0,duration:1.5,piece:{...s.preview,x:p.x,z:p.z,hp}};s.preview=null;save(s)
   }else{s.message='Not enough wood or fittings';s.messageTime=2}
  }
 }
}
window.onkeydown=e=>{
 const k=e.key.toLowerCase()
 if(['tab',' ','arrowup','arrowdown'].includes(k))e.preventDefault()
 if(e.repeat)return
 sound(s);keys.add(k);action(k);travel(true)
}
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
window.onblur=()=>{keys.clear();pending=null}
canvas.onwheel=e=>!s.screen&&zoom(-Math.sign(e.deltaY))
canvas.onclick=e=>{
 sound(s)
 const [x,z]=game.rig.pick(e.offsetX/canvas.clientWidth,e.offsetY/canvas.clientHeight)
 if(Math.max(Math.abs(x-s.x),Math.abs(z-s.z))===1){aim(s,x,z);action('e')}
}
function simulate(dt){
 if(s.screen){
  if(s.screen==='ending')s.endTime=Math.min(12,s.endTime+dt)
  return
 }
 const day=s.day,minute=s.minute
 travel();walk(s,dt)
 const prior=s.work,task=s.task,a=s.run.action,beat=s.run.beat,hit=s.run.foe.hit,active=s.run.foe.active
 life(s,dt)
 if(!manual)cue(s,line=>{s.message=line;s.messageTime=3},a,hit,active,beat)
 deadlines(s);processJob(s,dt);daylight(s,dt,day,minute,a)
 if(prior&&!s.work||task&&!s.task||a!==s.run.action||beat!==s.run.beat)save(s)
 elapsed+=dt
 if(elapsed>=t.clock.autosaveSeconds){save(s);elapsed=0}
}
function step(dt){
 if(dt)simulate(dt)
 game.render(s,dt);update(s,canvas);present(s,canvas)
 if(!manual)listen(s,dt,!!s.walk,false)
 const c=facing(s),line=s.messageTime>0?s.message:prompt(s,c)||caption(s,c)
 const ui=document.querySelector('#ui')
 ui.textContent=s.screen?'':line||''
 if(c){
  const [x,y]=game.project(c.x+.5,1.8,c.z+.5)
  ui.style.left=canvas.offsetLeft+x+'px';ui.style.top=canvas.offsetTop+y+'px'
 }
}
function frame(now){
 if(!manual&&!document.hidden)step(Math.min(.1,(now-last)/1000))
 last=now;requestAnimationFrame(frame)
}
step(0);document.querySelector('#drawing').remove()
requestAnimationFrame(frame)
if(location.hash==='#review')window.review={game,ending,daylight,move,aim,save,life,interact,blocked,jobs,deadlines,nextAt,startJob,processJob,state:()=>s,step,simulate,action,freeze(){manual=true;keys.clear()},reset(){s=restore()}}
