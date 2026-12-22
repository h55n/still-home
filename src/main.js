import {objective,act,district,startCall,expireCall} from './convoy.js'
import {beginExpedition,expireExpeditions,expeditionPrompt,nextStop} from './outlands.js'
import {roamAction,roamPrompt,stepRoam,occupies} from './roam.js'
import {freightHud,choose,callTruck,atGate,driving,loading,contract,unload} from './freight.js'
import {overlays,daylight,ending} from './days.js'
import {voices} from './voices.js'
import {createMap} from './map.js'
import {hud,belt} from './ui.js'
import {life,interact,caption} from './household.js'
import {sound,listen,cue} from './audio.js'
import {jobs,eligible,processJob,startJob,prompt,deadlines,nextAt,nearby,message} from './missions.js'
import {view} from './view.js'
import {restore,blocked,walk,move,facing,aim,placement,routeTo,stepTo,cell,cells} from './grid.js'
import {load,save} from './sim.js'
import {tuning as t} from './config/tuning.ts'
import './style.css'
const update=hud(key=>{sound(s);action(key)},(key,down)=>{if(down)keys.add(key);else keys.delete(key)}),game=view(),keys=new Set(),canvas=game.renderer.domElement
game.rig.setZoom(t.projection.zoomDefault)
const pedals=freightHud(action)
const chip=document.querySelector('#ui')
chip.onclick=()=>{sound(s);action(chip.dataset.key)}
let pending,voice,waiting=0
const priorSave=load(),present=overlays(action,guide,snapshot=>{
 voice?.pause();stopRoute();pending=null;keys.clear();waiting=elapsed=0
 s=restore(snapshot)
 s.screen=null
 message(s,'Checkpoint restored · Day '+s.day)
 save(s)
})
let target,auto=false,trail=[],routeStamp=''
function stopRoute(){
 target=null;auto=false;trail=[];routeStamp=''
}
function guide(m){
 if(m.id==='evac'){action('c');return}
 if(s.task||s.work||s.run.action||s.preview)return message(s,'Finish your action first')
 stopRoute()
 if(m.id.startsWith('N')){
  const stop=nextStop(s,m)
  if(!stop)return message(s,'Return tomorrow')
  target={cell:cell(stop.x,stop.z),beside:true};auto=true;refreshRoute();return
 }
 if(m.item&&m.id.startsWith('F')){
  const fail=choose(s,m.id)
  if(fail)return message(s,fail)
  target={cell:cell(22,23),beside:false};auto=true;refreshRoute()
  save(s);return
 }
 delete s.haul
 target={mission:m,beside:true}
 auto=true
 refreshRoute()
 if(m.id==='M02'&&!s.progress.M02)message(s,'Walk quietly · L turns off the lamp')
}
function refreshRoute(){
 if(!target||s.walk)return
 const m=target.mission
 const goal=m?nextAt(s,m):target.cell
 if(!goal||m&&!eligible(s,m)){stopRoute();return}
 const stamp=[s.x,s.z,goal.x,goal.z,s.builds.length].join('/')
 if(stamp===routeStamp)return
 routeStamp=stamp
 const path=routeTo(s,goal,target.beside)
 if(!path){message(s,'No clear path');stopRoute();return}
 trail=path
 if(!trail.length){
  if(target.beside)aim(s,goal.x,goal.z)
  if(m)s.selection=Math.max(0,nearby(s,goal).indexOf(m))
  s.messageTime=0
  stopRoute()
 }
}
let s=restore(priorSave),manual=false,last=performance.now(),elapsed=0
s.screen=priorSave?(s.outcome?'ending':s.run.dead?'death':s.recovered?'recovered':'back'):'opening'
const atlas=createMap(canvas,(x,z)=>{
 const c=cell(x,z)
 if(s.pickup?.inside)return message(s,'Park and exit before walking')
 if(!c||s.screen||s.run.dead||driving(s)||loading(s))return
 if(s.task||s.work||s.preview||s.run.action){message(s,'Finish your action first');return}
 pending=null;keys.clear();stopRoute()
 target={cell:c,beside:!!c.name||c.tile==='p'||blocked(s,x,z)};auto=true
 refreshRoute()
})
const zoom=step=>game.rig.zoomBy(step)
function travel(buffer=false){
 if(s.screen||s.pickup?.inside||driving(s)||loading(s))return
 refreshRoute()
 const held=(a,b)=>Number(keys.has(a)||keys.has(b))
 const dx=held('d','arrowright')-held('a','arrowleft'),dz=held('w','arrowup')-held('s','arrowdown')
 if(buffer){if(dx||dz){if(auto)stopRoute();pending=[dx,dz,keys.has('shift'),performance.now()+t.movement.inputBufferSeconds*1000]}return}
 if(pending&&performance.now()>pending[3])pending=null
 if(pending&&!s.walk){move(s,...pending);pending=null}
 else if(dx||dz)move(s,dx,dz,keys.has('shift'))
 else if(auto&&!s.walk){
  const f=s.run.foe
  if(target?.rescue&&s.run.action?.kind==='stagger')return
  if(s.run.action||s.task||s.work||f.active&&f.hp>0&&!target?.rescue&&Math.hypot(f.x-s.x,f.z-s.z)<4){
   stopRoute();return
  }
  stepTo(s,trail[0].x,trail[0].z,keys.has('shift')||!!(target?.rescue&&f.active))
  if(!s.walk)stopRoute()
 }
}
function action(k,c=facing(s)){
 if(!s.screen&&!s.pickup?.inside&&/^[1-5]$/.test(k))k=belt[Number(k)-1][0]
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
 if(loading(s)){
  if(k==='escape'||k==='e'){delete s.haul;save(s)}
  return
 }
 if(driving(s)){
  if(k==='e'&&s.haul.phase==='arrived'){message(s,unload(s));save(s)}
  if(k==='escape'){keys.clear();s.screen='pause';save(s)}
  if(k==='k')save(s)
  return
 }
 if(k==='c'&&!s.pickup?.inside&&!s.haul&&!s.preview){
  if(s.task||s.work||s.walk||s.run.action)return
  const o=objective(s)
  if(o&&s.day===1&&!s.progress.M01){
   if(nearby(s,c).some(m=>m.id==='M01'))action('e')
   else guide(jobs[0])
   return
  }
  if(!o){
   const fixture=!s.run.fixed&&s.minute<1200?'workbench':s.minute<1080?'sofa':'bed'
   const dest=[...cells.values()].find(v=>v.id==='G'&&v.name===fixture)
   if(c===dest){action('e');return}
   stopRoute();target={cell:dest,beside:true};auto=true;refreshRoute();return
  }
  stopRoute()
  if(o.near){aim(s,o.c.x,o.c.z);startCall(s,o);save(s)}
  else {target={cell:o.c,beside:true,rescue:true};auto=true;refreshRoute()}
  return
 }
 if(!s.pickup?.inside&&k==='e'&&!s.preview&&beginExpedition(s,c)){save(s);return}
 if(s.pickup?.inside||k==='e'&&!prompt(s,c)&&(!c?.name||occupies(s,c.x,c.z))){
  const notice=roamAction(s,k,game.traffic.vehicles)
  if(notice){stopRoute();pending=null;keys.clear();message(s,notice);save(s);return}
  if(s.pickup?.inside&&!['escape','[',']','k'].includes(k))return
 }
 if(k==='e'&&atGate(s)&&s.haul?.phase==='walk'){
  if(!callTruck(s)){message(s,'Check cargo and free your hands');delete s.haul}
  else {stopRoute();keys.clear();pending=null}
  save(s);return
 }
 if(auto&&!['shift','[',']','l'].includes(k))stopRoute()
 if(k==='escape'||k==='b')stopRoute()
 if(k==='['||k===']'){game.rig.turn(k==='['?-1:1);return}
 if(k==='j'||k==='h'||k==='escape'&&!s.work&&!s.preview){
  s.screen=k==='j'?'journal':k==='h'?'stock':'pause';keys.clear();save(s);return
 }
 if(k==='l'&&['porch lamp','lamp'].includes(c?.name))s.hook=c.name==='lamp'?'kitchen':'porch'
 if(!s.preview&&k==='tab'){s.selection=(s.selection||0)+1;s.alternate=!s.alternate}
 const delivering=k==='q'&&c?.name==='cistern'&&s.progress.M02===2&&s.run.canister
 if((k==='e'||delivering)&&!s.preview&&!s.task&&startJob(s,c)){
  if(!manual&&s.work&&!s.progress[s.work.id]){
   voice?.pause();voice=new Audio(voices[Number(s.work.id.slice(1))-1]);voice.volume=.65;voice.play().catch(()=>{})
  }
  return
 }
 if(!s.preview){
  const lamp=s.run.lamp
  interact(s,k,c)
  if(lamp!==s.run.lamp)message(s,s.run.lamp?'Lamp on':'Lamp off · Walk quietly')
 }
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
 if(atlas.isOpen()&&e.target?.tagName==='INPUT'&&k!=='escape')return
 if(!s.screen&&(k==='m'||atlas.isOpen())){
  if(!e.repeat&&(k==='m'||k==='escape')){e.preventDefault();keys.clear();pending=null;atlas.toggle()}
  return
 }
 if(s.screen&&e.target?.tagName==='BUTTON'&&['enter',' '].includes(k))return
 if(['tab',' ','arrowup','arrowdown'].includes(k))e.preventDefault()
 if(e.repeat)return
 sound(s);keys.add(k);action(k);travel(true)
}
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
window.onblur=()=>{keys.clear();pending=null;if(auto)stopRoute()}
const mission=document.createElement('button'),lens=document.createElement('div')
mission.id='evac';mission.onclick=()=>action('c')
lens.id='optics'
document.querySelector('#hud').append(mission,lens)
for(const [text,label,dir] of [['−','Zoom out',-1],['1×','Reset lens',0],['+','Zoom in',1]]){
 const b=document.createElement('button')
 b.textContent=text;b.title=label;b.setAttribute('aria-label',label)
 b.onclick=()=>{if(dir)zoom(dir);else game.rig.setZoom(1);b.blur()}
 lens.append(b)
}
function fieldHud(){
 const hidden=!!s.screen||atlas.isOpen()
 lens.hidden=hidden
 if(!hidden){
  const value=game.rig.zoom()+'×'
  if(lens.children[1].textContent!==value)lens.children[1].textContent=value
 }
 mission.hidden=hidden||!!s.pickup?.inside||!!s.haul||!!s.run.dead||!!s.preview
 if(mission.hidden)return
 const o=objective(s),day=s.day,status=s.convoy?.[day]
 const done=status===2,after=done?'Call answered':'Call lost'
 const intro=day===1&&!s.progress.M01
 let title=o?o.m.title:after
 let line=o?o.verb+' · '+district(o.c):!s.run.fixed&&s.minute<1200?'Brace Wren before 20:00':s.minute<1080?'Rest on the sofa until dusk':'Sleep at Wren'
 if(intro&&o)line='Tune the shortwave at Wren'
 const left=o?Math.max(0,Math.ceil((o.deadline-s.minute)*s.dayRate/24)):0
 const timer=o?(Math.floor(left/60)+':'+String(left%60).padStart(2,'0')):''
 const dist=o&&!intro&&!o.near?' · '+Math.round(Math.hypot(s.x-o.c.x,s.z-o.c.z))+' m':''
 const action=auto?'En route':o?.near||intro&&nearby(s,facing(s)).some(m=>m.id==='M01')?'Act':'Guide'
 const html='<small>DAY '+day+'/30　 '+act(day)+'　 '+timer+'</small><strong>'+title+'</strong><span>'+line+dist+(o?.cost?' · '+o.cost:'')+'</span><kbd>C　'+action+'</kbd>'
 if(mission.dataset.text!==html){mission.innerHTML=html;mission.dataset.text=html}
 mission.classList.toggle('urgent',!!o&&left<30)
}
let wheelAt=-Infinity
canvas.onwheel=e=>{
 if(s.screen||atlas.isOpen())return
 e.preventDefault()
 if(e.timeStamp-wheelAt>=65){zoom(-e.deltaY);wheelAt=e.timeStamp}
}
canvas.onclick=e=>{
 if(s.pickup?.inside||driving(s)||loading(s)||s.screen||s.preview||s.run.dead||s.task||s.work||s.run.action)return
 sound(s)
 const [x,z]=game.rig.pick(e.offsetX/canvas.clientWidth,e.offsetY/canvas.clientHeight)
 const c=cell(x,z)
 if(!c)return
 pending=null;stopRoute()
 const beside=occupies(s,x,z)||!!c.name||c.tile==='t'||c.tile==='p'||s.drops.some(d=>d.x===x&&d.z===z)
 if(!s.walk&&beside&&Math.max(Math.abs(x-s.x),Math.abs(z-s.z))===1){aim(s,x,z);action('e');return}
 if(!beside&&blocked(s,x,z)){message(s,'That way is blocked');return}
 target={cell:c,beside};auto=true;refreshRoute()
}
function simulate(dt){
 if(atlas.isOpen())return
 if(s.screen){
  if(s.screen==='ending')s.endTime=Math.min(12,s.endTime+dt)
  return
 }
 const day=s.day,minute=s.minute
 travel()
 if(s.walk&&s.walk.t===0&&!game.traffic.canStep(s.walk.x,s.walk.z)){
  s.walk=null
  waiting+=dt
  if(waiting>1.25){
   message(s,auto?'Waiting for traffic':'Truck ahead · step aside')
   waiting=0
  }
 }else waiting=0
 const oldPhase=s.haul?.phase
 const pedal=pedals.pedal()||(keys.has('s')||keys.has('arrowdown')?-1:keys.has('w')||keys.has('arrowup')?1:0)
 const warning=stepRoam(s,dt,keys,game.traffic.vehicles)
 if(warning)message(s,warning)
 game.trafficTick(s,dt,pedal)
 if(oldPhase!==s.haul?.phase)save(s)
 const stride=s.walk
 walk(s,dt)
 // Keep continuous input in the walking clip at a tile boundary. Reserve
 // the next crossing before consuming the remaining fraction of this frame.
 if(stride&&!s.walk){
  travel()
  if(s.walk){
   if(!game.traffic.canStep(s.walk.x,s.walk.z))s.walk=null
   else{
    if(stride.u*s.walk.u+stride.v*s.walk.v>=0){
     s.walk.duration-=s.walk.turn;s.walk.turn=0
    }
    walk(s,Math.max(0,stride.t-stride.duration))
   }
  }
 }
 const prior=s.work,task=s.task,a=s.run.action,beat=s.run.beat,hit=s.run.foe.hit,active=s.run.foe.active
 life(s,dt)
 if(!active&&s.run.foe.active)message(s,s.convoy?.[s.day]===1?'Hollow close · Shift to outrun it':'The watcher heard you · Run for Flour Row')
 if(!manual)cue(s,line=>{s.message=line;s.messageTime=3},a,hit,active,beat)
 expireCall(s);expireExpeditions(s);deadlines(s);processJob(s,dt);daylight(s,dt,day,minute,a)
 // These three jobs each have one decision at one fixture. Carry the
 // animation through its remaining beats without repeating the payment.
 if(prior&&!s.work&&!s.screen&&!s.run.dead&&single.has(prior.id)){
  const stage=s.progress[prior.id]
  if(stage===1||stage===2){
   const index=nearby(s,facing(s)).findIndex(m=>m.id===prior.id)
   if(index>=0){s.selection=index;startJob(s,facing(s))}
  }
 }
 if(prior!==s.work||task&&!s.task||a!==s.run.action||beat!==s.run.beat)save(s)
 elapsed+=dt
 if(elapsed>=t.clock.autosaveSeconds){save(s);elapsed=0}
}
const single=new Set(['M01','M03','M04'])
function step(dt,advanced=false){
 if(dt&&!advanced)simulate(dt)
 if(s.screen||s.run.dead){pending=null;stopRoute()}
 if(atlas.isOpen()){keys.clear();pending=null}
 game.render(s,atlas.isOpen()?0:dt,trail);update(s,canvas);present(s,canvas)
 fieldHud();atlas.update(s,game.traffic.vehicles,trail);pedals.show(s,canvas)
 if(!manual)listen(s,dt,!!s.walk,atlas.isOpen()||!!s.screen,game.traffic.vehicles,game.rig.yaw())
 const c=facing(s),a=s.work||s.task||s.run.action
 const doing=s.work?jobs.find(m=>m.id===a.id)?.steps[s.progress[a.id]||0]:a?.clip||a?.kind
 const near=expeditionPrompt(s,c)||prompt(s,c)||(!c?.name&&roamPrompt(s))||caption(s,c)
 const car=s.pickup
 const dashboard=car?.inside?(s.messageTime>0?s.message:'E · Exit   '+Math.round(Math.abs(car.speed)*3.6)+' km/h   L Fuel '+Math.ceil(car.fuel)+'%   R Repair '+car.hp+'%'):''
 const freightLine=loading(s)?'E · Waiting for truck · Cancel':s.haul?.phase==='walk'&&atGate(s)?'E · Board for '+contract(s).town+' · '+contract(s).cost:''
 const line=driving(s)?'':dashboard||freightLine|| (doing?doing.replaceAll('_',' '):s.messageTime>0?s.message:s.walk?'':near||'Click to walk')
 const ui=document.querySelector('#ui')
 ui.classList.toggle('busy',!!a)
 if(a){
  const progress=a.t/a.duration
  const fraction=s.work&&single.has(a.id)?((s.progress[a.id]||0)+progress)/3:progress
  ui.style.setProperty('--done',Math.min(100,100*fraction)+'%')
 }
 const text=s.screen?'':line
 if(ui.dataset.line!==text){
  ui.dataset.line=text
  ui.textContent=text
  if(/^[EQJ] ·/.test(text)){
   const key=document.createElement('kbd')
   key.textContent=text[0]
   ui.replaceChildren(key,' '+text.slice(4))
  }
 }
 ui.dataset.key=line.startsWith('Q ·')?'q':line.startsWith('J ·')?'j':'e'
 ui.classList.toggle('usable',!a&&!s.screen&&!s.walk&&/^[EQJ] ·/.test(line))
 {
  const anchor=!car?.inside&&!a&&c&&/^[EQ] ·/.test(line)
  const [px,py]=anchor?game.project(c.x+.5,1.42,c.z+.5):[canvas.width*.5,canvas.height*.854]
  const half=ui.offsetWidth/2+8
  ui.style.left=canvas.offsetLeft+Math.max(half,Math.min(canvas.clientWidth-half,canvas.clientWidth*px/canvas.width))+'px'
  ui.style.top=canvas.offsetTop+Math.max(ui.offsetHeight+8,canvas.clientHeight*py/canvas.height-(anchor?26:0))+'px'
 }
}
function frame(now){
 if(!manual&&!document.hidden){
  const dt=Math.max(0,Math.min(.2,(now-last)/1000))
  // Input and collision run at most 1/60 s apart, rendering once per refresh.
  if(!s.screen&&!atlas.isOpen())game.post.sample(dt)
  const steps=Math.max(1,Math.ceil(dt*60))
  for(let i=0;i<steps;i++)simulate(dt/steps)
  step(dt,true)
 }
 last=now;requestAnimationFrame(frame)
}
step(0);document.querySelector('#drawing').remove()
requestAnimationFrame(frame)
if(location.hash==='#review')window.review={game,atlas,routeTo,ending,daylight,move,aim,save,life,interact,blocked,jobs,deadlines,nextAt,startJob,processJob,state:()=>s,step,simulate,action,freeze(){manual=true;keys.clear()},reset(){s=restore()}}
