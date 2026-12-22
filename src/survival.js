import {fresh,tick,actions,watcher} from './sim.js'
import {roomAt} from './valley.js'

const dawn=420, dusk=1080, impact=1200
const duration={pickup:1.3,interact:1.5,sit:5,sleep:10,eat:2,drink:2,attack:.85,stagger:.65,death:2}
const contact={pickup:.715,interact:.9,eat:1.6,drink:1.6,attack:.4}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

export function portions(r){
 return r.canister?(Number.isInteger(r.portions)&&r.portions>=1&&r.portions<=3?r.portions:3):0
}
export function fillCan(s){
 const r=s.run
 r.fetched=r.canister=true;r.carry='water';r.portions=3
 s.energy=Math.max(0,s.energy-6)
}
export function pourCan(s){
 const r=s.run,n=Math.max(0,Math.min(portions(r),s.capacity-s.water))
 if(!n)return 0
 s.water+=n;r.portions=portions(r)-n;r.delivered=true
 if(!r.portions){r.canister=false;r.carry=''}
 return n
}
export function newRun(){
  const s=fresh()
  s.minute=dawn
  s.water=s.bag.parts=0
  s.thirst=62
  return begin(s)
}

// Add the watch to older slots on entry, preserving old supplies and damage.
export function begin(s){
  if(s.run)return s
  s.settings.length=Math.max(120,s.settings.length)
  s.nextNight=s.day+(s.minute>=impact?1:0)
  s.event=s.minute>=900&&s.minute<impact?'hollow':null
  s.warning=s.event?'The Hollow approaches · 20:00':''
  s.run={yaw:0,lamp:true,carry:'',canister:false,action:null,foe:watcher(),
    dead:false,beat:0,broadcast:0,fixed:!!s.ward,failed:false,delivered:false,fetched:false,traded:false}
  if(!s.health)die(s)
  return s
}

function gardenWork(s,id){
  const p=s.plots[Number(id.at(-1))]
  if(!p)return
  const choices=actions(s,id).filter(a=>!a.disabled)
  const seeds=choices.filter(a=>a.label.startsWith('Plant '))
  return seeds[(s.seedChoice||0)%seeds.length]||choices.find(a=>/^(Restore|Harvest)/.test(a.label)) ||
    choices.find(a=>a.label==='Water soil'&&p.moisture<60) ||
    choices.find(a=>a.label==='Enrich soil')
}

const loot={station:'part',store:'food',neighbor:'food'}
function option(s,id){
  const r=s.run,c=r.carry
  if(r.dead||r.action)return
  switch(id){
    case 'lamp':return ['Lamp']
    case 'attack':return ['Strike','attack']
    case 'radio':return ['Listen','interact']
    case 'trade':
      if(!r.traded&&(c==='food'||(!c&&s.bag.veg>0)))return ['Trade food for a fitting','pickup']
      break
    case 'pump':
      if(!c&&!r.fetched)return ['Fill canister','pickup']
      break
    case 'tank':
      if(r.canister&&s.water<s.capacity)return ['Pour '+Math.min(portions(r),s.capacity-s.water)+' into cistern','interact']
      break
    case 'sink':
      if(!c&&s.water>0)return ['Fill bottle','pickup']
      break
    case 'pantry':
      if(!c&&s.bag.veg>0)return ['Take food','pickup']
      break
    case 'stove':
      if(c==='food'&&s.water>0)return ['Cook supper','eat']
      break
    case 'bench':
      if(s.minute>=dawn&&s.minute<impact&&!r.fixed&&(c==='part'||(!c&&s.bag.parts>0)))
        return ['Brace roof','interact']
      break
    case 'power':return [s.lights?'Switch off':'Restore light','interact']
    case 'bed':
      if(s.minute>=dusk||s.minute<dawn)return ['Sleep until dawn','sleep']
      break
    case 'sofa':
      if(s.minute>=dawn&&s.minute<1260)return [s.minute<1140?'Sit until dusk':'Sit until night','sit']
      break
    case 'use':
      if(c==='water')return [r.canister?'Drink one portion':'Drink','drink']
      if(c==='food')return ['Eat','eat']
      if(c==='part')return ['Stow fitting','interact']
      break
    default:
      if(Object.hasOwn(loot,id)&&!c&&s.searched[id]!==s.day)
        return [loot[id]==='food'?'Take food':'Take fitting','pickup']
      if(/^plot[0-4]$/.test(id)){
        const work=gardenWork(s,id)
        if(work)return [work.label,'interact']
      }
  }
}

export function hint(s,id){return option(s,id)?.[0]||''}

// The controller supplies the nearest physical site. Animation and contact
// share a saved elapsed time so resuming cannot duplicate a pickup.
export function command(s,id){
  const opt=option(s,id)
  if(!opt)return false
  const r=s.run, f=r.foe, kind=opt[1]
  if(id==='lamp'){r.lamp=!r.lamp;return true}
  const a=r.action={id,kind,t:0,duration:duration[kind]}
  if(kind==='attack'&&!s.world&&f.hp>0&&distance(s,f)<3)r.yaw=Math.atan2(f.x-s.x,f.z-s.z)
  if(kind==='sleep'||kind==='sit'){
    a.start=(s.day-1)*1440+s.minute
    a.until=kind==='sleep'?(dawn-s.minute+1440)%1440:(s.minute<1140?1140:1260)-s.minute
  }
  return true
}

function apply(s,id){
  const r=s.run
  switch(id){
    case 'radio':s.radio=true;r.broadcast++;break
    case 'trade':
      if(!r.carry){
        if(!s.bag.veg)return
        s.bag.veg--
      }
      r.traded=true;r.carry='part'
      break
    case 'tank':
      pourCan(s)
      break
    case 'pump':
      fillCan(s)
      break
    case 'sink':
      if(!s.water)return
      s.water--;r.carry='water'
      break
    case 'pantry':
      if(!s.bag.veg)return
      s.bag.veg--;r.carry='food'
      break
    case 'stove':
      if(!s.water)return
      s.water--;r.carry=''
      s.hunger=Math.min(100,s.hunger+75)
      s.thirst=Math.min(100,s.thirst+30)
      tick(s,25)
      break
    case 'use':
      if(r.carry==='water')s.thirst=Math.min(100,s.thirst+50)
      if(r.canister&&portions(r)>1){r.portions=portions(r)-1;break}
      if(r.carry==='food')s.hunger=Math.min(100,s.hunger+40)
      if(r.carry==='part')s.bag.parts++
      r.canister=false;r.carry=''
      break
    case 'bench':
      if(s.minute>=impact)return
      if(r.carry==='part')r.carry=''
      else s.bag.parts--
      r.fixed=s.ward=true;s.breach=false
      s.roof=Math.min(100,s.roof+40)
      s.energy=Math.max(0,s.energy-8)
      break
    case 'power':
      if(!s.grid)s.grid=80
      if(!s.power){s.power=25;s.lights=true}
      else s.lights=!s.lights
      break
    default:
      if(Object.hasOwn(loot,id)){
        s.searched[id]=s.day
        if(!s.found.includes(id))s.found.push(id)
        r.carry=loot[id]
      }else if(/^plot[0-4]$/.test(id))gardenWork(s,id)?.run()
      else return
  }
  r.beat++
}

function die(s){
  const r=s.run
  r.dead=true;r.lamp=false
  r.action={id:'death',kind:'death',t:0,duration:duration.death}
  r.foe.speed=0;r.foe.attack=-1
}

function clear(s,f,blocked){
  const steps=Math.ceil(distance(s,f)/.15)
  for(let i=1;i<steps;i++){
    if(blocked(f.x+(s.x-f.x)*i/steps,f.z+(s.z-f.z)*i/steps,.05))return false
  }
  return true
}

function strike(s,blocked){
  const r=s.run,f=r.foe
  if(!f.active||f.hp<=0||distance(s,f)>1.8||!clear(s,f,blocked))return
  if(s.world&&((f.x-s.x)*s.face[0]+(f.z-s.z)*s.face[1])<=0)return
  f.hp--;f.hit=.5;f.speed=0;f.attack=-1;f.active=f.hp>0
}

function pursue(s,dt,blocked){
  const r=s.run,f=r.foe
  f.speed=0
  f.hit=Math.max(0,f.hit-dt)
  if(f.hp<=0){f.down=Math.min(2,f.down+dt);return}
  const d=distance(s,f)
  // The porch and occupied rooms give refuge. Keep the watcher where
  // it lost sight of the player so a return trip is still dangerous.
  const hunted=s.convoy?.[s.day]===1
  const refuge=s.x>=18&&s.x<=26&&s.z>=16&&s.z<=22
  if((hunted?refuge:s.world?s.x<48||s.x<58&&s.z<22&&s.z>15:s.z<7||roomAt(s.x,s.z))||d>24){
    f.active=false;f.attack=-1
    return
  }
  // A slow approach with the hand lamp off buys time. The heavy can
  // rattles on the way out, so the player still has to plan an exit.
  const quiet=s.world&&!r.lamp&&!s.walk?.run&&!r.canister
  if(!f.active){
    const nearPump=Math.hypot(s.x-(s.world?60:10),s.z-(s.world?20:21))<9
    if(hunted?d<8:quiet ? d<2.25 : nearPump||d<6)f.active=true
  }
  if(!f.active||f.hit>0)return
  if(f.attack>=0){
    const prev=f.attack
    f.attack+=dt
    if(prev<.4&&f.attack>=.4&&d<1.6&&clear(s,f,blocked)){
      if(s.task?.id==='block'&&s.task.t>=.1&&s.task.t<=.45){f.attack=-1;f.hit=.5;return}
      if(s.world){
       s.task=s.work=s.walk=null
       s.hits=(s.hits||0)+1
       if(!(s.hits%2)&&!s.wound)s.wound=['arm','leg','torso'][(s.hits/2-1)%3]
      }
      s.health=Math.max(0,s.health-22)
      r.action={kind:'stagger',id:'hurt',t:0,duration:duration.stagger}
    }
    if(f.attack>=1.7)f.attack=-1
    return
  }
  f.yaw=Math.atan2(s.x-f.x,s.z-f.z)
  if(d<1.35&&clear(s,f,blocked)){f.attack=0;return}
  const step=Math.min(3.2*dt,d)
  // Hold the side of an obstacle until the direct path opens. Rechoosing
  // the shortest side each step makes the watcher pace behind the pump.
  const side=f.turn||1
  for(const angle of [0,.4,.85,1.25,1.57,1.98,2.32,-.4,-.85,-1.25,-1.57,-1.98,-2.32]){
    const offset=angle*side
    const x=f.x+Math.sin(f.yaw+offset)*step,z=f.z+Math.cos(f.yaw+offset)*step
    if(blocked(x,z,.24))continue
    f.turn=Math.sign(offset)
    f.x=x;f.z=z;f.yaw+=offset;f.speed=step/dt
    break
  }
}

function frame(s,dt,blocked){
  const r=s.run,a=r.action
  if(r.dead){a.t=Math.min(a.duration,a.t+dt);return}
  if(a){
    const prev=a.t
    a.t=a.duration-a.t<=dt+1e-10?a.duration:a.t+dt
    if(a.kind==='sleep'||a.kind==='sit'){
      const start=a.kind==='sleep'?2:1, span=a.duration-2*start
      const progress=Math.min(1,Math.max(0,(a.t-start)/span))
      const target=Math.round((a.start+a.until*progress)*1e6)/1e6
      tick(s,target-(s.day-1)*1440-s.minute,a.kind==='sleep')
    }else{
      tick(s,dt*24/(s.dayRate||s.settings.length))
      const when=contact[a.kind]
      if(prev+1e-10<when&&a.t+1e-10>=when){
        if(a.kind==='attack')strike(s,blocked)
        else apply(s,a.id)
      }
    }
    if(a.t>=a.duration)r.action=null
  }else tick(s,dt*24/(s.dayRate||s.settings.length))
  if(s.health>0&&!s.pickup?.inside&&!['drive','arrived'].includes(s.haul?.phase))pursue(s,dt,blocked)
  if(s.health<=0)die(s)
}

export function advance(s,dt,blocked=()=>false){
  if(!Number.isFinite(dt)||dt<=0)return
  const steps=Math.ceil(dt*30)
  for(let i=0;i<steps;i++)frame(s,dt/steps,blocked)
}
