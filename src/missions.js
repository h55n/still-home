import {stories} from './stories.js'
import {fillCan,pourCan,portions} from './survival.js'
import {tuning as t} from './config/tuning.ts'
import {cells,names,areas} from './grid.js'
const sites=[...cells.values()]
const find=(area,name)=>sites.find(c=>c.id===area&&c.name===name)
const home=name=>find('G',name)
export const jobs=t.missions.map((m,i)=>{
 const at=find(m.area,m.anchor)
 const returns={2:'cistern',8:'cot',9:'stove',10:'workbench',12:'chair',13:'sink',15:'workbench',16:'pantry',17:'cistern',18:'shortwave',19:'pantry',20:'cabinet',21:'cot',22:'shortwave',23:'clock',24:'porch lamp'}
 const detours={19:find('A','drying rack'),20:find('J','filter case'),21:find('F','linen chest'),24:find('O','line key'),28:home('workbench')}
 const stops=[at,i===1?home('cistern'):detours[i+1]||at,returns[i+1]?home(returns[i+1]):at]
 if(stops.some(s=>!s))throw Error(m.id)
 return {...m,...stories[i],stops}
})
// Drinking the last portion must send the route back to the pump. A dropped
// can stays recoverable on its tile and remains the player's first option.
export function nextAt(s,m){
 const n=s.progress[m.id]||0
 if(m.id==='M02'&&n>0&&n<3&&!s.run.canister){
  const drop=s.drops.find(d=>d.canister)
  if(drop)return cells.get(drop.x+','+drop.z)
  return m.stops[0]
 }
 return m.stops[n]
}
function closed(s,m){
 return s.day>m.days[1]||s.day===m.days[1]&&s.minute>=t.story.defaultCloseHour*60&&m.id!=='M28'
}
const loadJobs=new Set(['M08','M09','M10','M12','M13','M15','M16','M17','M18','M19','M20','M21','M22','M23','M24'])
export function eligible(s,m){
 const n=s.progress[m.id]||0
 return n>=0&&n<3&&s.day>=m.days[0]&&!closed(s,m)&&(!m.after||s.progress[m.after]===3)&&
 (!t.story.exclusive.includes(m.id)||!s.cart||s.cart===m.id)&&
 (n>0||Object.values(s.progress).filter(v=>v===1||v===2).length<t.story.maxLive)
}
export function nearby(s,c){
 if(!c)return []
 return jobs.filter(m=>eligible(s,m)&&nextAt(s,m)===c)
}
export function message(s,line){
 s.message=line;s.messageTime=t.actionSeconds.chip
}
function note(s,m,line){
 message(s,line);s.log.unshift('D'+s.day+' · '+m.title+' — '+line);s.log.length=Math.min(48,s.log.length)
}
export function deadlines(s){
 for(const m of jobs){
  if(s.progress[m.id]===3||s.progress[m.id]===-1)continue
  if(closed(s,m)){
   if(s.work?.id===m.id)s.work=null
   if(m.id==='M28'&&s.progress.M28>0){delete s.pendingKey;s.outsideKey=false}
   if(s.cart===m.id)s.cartHome=true
   if(s.progress[m.id]){
    note(s,m,m.failure)
    if(['M08','M25'].includes(m.id))s.missed??=m.id==='M08'?'Ira':'Nell'
    s.morale=Math.max(0,s.morale-3)
   }
   s.progress[m.id]=-1
  }
 }
}
export function prompt(s,c){
 const list=nearby(s,c),m=list[(s.selection||0)%list.length]
 if(!m)return ''
 const n=s.progress[m.id]||0
 if(m.id==='M02'&&n&&!s.run.canister){
  if(s.drops.some(d=>d.canister))return s.run.carry?'Free your hands to recover the can':'Q · Recover water can'
  return s.run.fetched?'Pump refills at dawn':'E · Refill the can'
 }
 if(m.id==='M06'&&n===1&&s.plots[2].growth<100){
  const plot=s.plots[2]
  return plot.moisture<60?'E · Water bed · 1 water':'Growing · '+Math.floor(plot.growth)+'%'
 }
 if(m.id==='M27'&&n===1)return 'E · Broadcast '+(s.alternate?'upper road':'local refuge')+' · Tab to switch'
 if(m.id==='M28'&&!n)return 'E · Hang key '+(s.alternate?'outside':'inside')+' · Tab to switch'
 if(m.id==='M28'&&n===1&&!s.run.fixed)return 'E · Brace roof first · 1 fitting'
 if(!n){
  const verb={M01:'Tune the radio',M02:'Fill the can',M03:'Trade 1 ration for a fitting',M04:'Brace roof · 1 fitting'}[m.id]
  if(verb)return 'E · '+verb
 }
 return 'E · '+m.steps[n]+(list.length>1?' · Tab to switch':'')
}
export function startJob(s,c){
 const list=nearby(s,c),m=list[(s.selection||0)%list.length]
 if(!m||s.task||s.work||s.walk||s.run.action||s.run.dead)return false
 const n=s.progress[m.id]||0,r=s.run
 const reject=reason=>{message(s,reason);return true}
 if(m.id==='M02'&&!n&&(r.carry||r.fetched))return reject('Free your hands or wait for tomorrow’s water')
 if(m.id==='M02'&&n&&!r.canister){
  if(s.drops.some(d=>d.canister))return reject('Q · Recover water can')
  if(r.fetched||r.carry)return reject(r.fetched?'Pump refills at dawn':'Free your hands')
  s.work={id:m.id,t:0,duration:t.actionSeconds.use,clip:'take',refill:true}
  return true
 }
 if(m.id==='M02'&&n&&s.water>=s.capacity)return reject('Cistern full · Use the sink first')
 if(m.id==='M03'&&!n&&r.traded)return reject('The tray opens again tomorrow')
 if(m.id==='M03'&&!n&&!s.bag.veg&&r.carry!=='food')return reject('The tray needs one ration')
 if(m.id==='M04'&&s.minute>=1200)return reject('Too late tonight · Try again tomorrow')
 if(m.id==='M04'&&!n&&r.fixed)return reject('The brace is sound tonight')
 if(m.id==='M04'&&!n&&!s.bag.parts&&r.carry!=='part')return reject('Bring a fitting before 20:00')
 if(m.id==='M06'&&!n&&!s.plots[2].crop&&!s.bag.seeds)return reject('Find seeds first')
 if(m.id==='M06'&&n===1&&s.plots[2].growth<100){
  if(s.plots[2].moisture>=60)return reject('Leave the shoots in daylight')
  if(!s.water)return reject('Bring water to Wren’s cistern')
  s.work={id:m.id,t:0,duration:t.actionSeconds.use,clip:'pour',irrigate:true}
  return true
 }
 if(m.id==='M09'&&!n&&(r.carry!=='water'||r.canister))return reject('Fill a bottle at the sink')
 if(m.id==='M18'&&!n&&!s.bag.parts)return reject('Bring a fitting')
 if(m.id==='M26'&&!n&&s.wood<2)return reject('Bring two planks')
 if(m.id==='M28'&&n===1&&!r.fixed)return false
 s.work={id:m.id,t:0,duration:t.actionSeconds.use,clip:n===1?'take':n===2?'place':'work',alternate:!!s.alternate}
 s.selection=0;s.alternate=false
 return true
}
export function processJob(s,dt){
 if(s.messageTime>0)s.messageTime-=dt
 if(s.progress.M02===1&&!s.work&&s.run.canister&&Math.hypot(s.x-jobs[1].stops[0].x,s.z-jobs[1].stops[0].z)>9){
  s.progress.M02=2
  note(s,jobs[1],'Clear of the pumps · Take the can to Wren’s cistern')
 }
 const w=s.work
 if(!w)return
 w.t+=dt
 if(w.t<w.duration)return
 s.work=null
 const m=jobs.find(m=>m.id===w.id)
 if(!eligible(s,m))return
 const n=(s.progress[w.id]||0)+1,r=s.run
 if(w.refill){fillCan(s);s.progress.M02=1;return note(s,m,'Can refilled · Return to Wren')}
 if(w.irrigate){
  if(!s.water)return message(s,'The cistern is empty')
  s.water--;s.plots[2].moisture=100
  return note(s,m,'Watered · Return when the crop is ready')
 }
 if(w.id==='M04'&&s.minute>=1200)return message(s,'The watch has started · Finish tomorrow')
 if(w.id==='M28'&&n===2&&!r.fixed)return message(s,'Repair the brace first')
 s.progress[w.id]=n
 if(n===2&&loadJobs.has(w.id))s.energy=Math.max(0,s.energy-(s.cart===w.id?8:4))
 if(n===1){
  if(t.story.exclusive.includes(w.id)){s.cart=w.id;s.cartHome=false}
  switch(w.id){
   case 'M01':s.radio=true;r.broadcast++;break
   case 'M02':fillCan(s);break
   case 'M03':if(r.carry==='food')r.carry='';else s.bag.veg--;r.traded=true;break
   case 'M04':if(r.carry==='part')r.carry='';else s.bag.parts--;break
   case 'M18':s.bag.parts--;break
   case 'M06':
    if(!s.plots[2].crop){
     s.bag.seeds--
     Object.assign(s.plots[2],{crop:'Carrot',growth:0,health:100})
    }
    break
   case 'M07':s.grid=Math.max(s.grid,80);s.power=Math.max(s.power,25);break
   case 'M09':r.carry='';r.canister=false;break
   case 'M26':s.wood-=2;break
   case 'M28':s.pendingKey=w.alternate;break
  }
 }
 if(n===2&&w.id==='M27')s.socket=w.alternate?'pass':'local'
 if(n===2&&w.id==='M07')s.lights=true
 if(n===3&&s.cart===w.id)s.cartHome=true
 if(n===3)switch(w.id){
  case 'M02':{
   const delivered=pourCan(s)
   if(!delivered){s.progress.M02=2;return message(s,'No room in the cistern')}
   return note(s,m,delivered+' stored at Wren · '+portions(r)+' left in the can')
  }
  case 'M03':case 'M10':s.bag.parts++;break
  case 'M04':r.fixed=s.ward=true;s.breach=false;s.roof=Math.min(100,s.roof+40);s.energy=Math.max(0,s.energy-8);break
  case 'M05':s.fuel+=2;s.wet=Math.max(0,s.wet-35);break
  case 'M06':{
   const p=s.plots[2]
   const amount=Math.max(1,Math.round((p.crop==='Tomato'?5:3)*p.health/100))
   p.crop=null;p.growth=0;p.soil=Math.max(0,p.soil-10)
   s.bag.veg+=amount;s.bag.seeds+=2
   return note(s,m,amount+' produce · 2 seeds')
  }
  case 'M07':s.hook='porch';s.linen=true;break
  case 'M08':case 'M21':s.ira=true;break
  case 'M09':s.recipe=true;break
  case 'M11':s.drain=true;s.wet=0;s.clean=Math.min(100,s.clean+20);break
  case 'M12':s.guestChair=true;s.morale=Math.min(100,s.morale+15);break
  case 'M13':s.filter=true;break
  case 'M14':s.cartOpen=true;break
  case 'M15':s.wood+=3;break
  case 'M16':s.bag.seeds+=2;break
  case 'M17':s.gauge=true;s.capacity=Math.max(s.capacity,24);break
  case 'M18':s.passReports=s.radio=true;s.power=Math.min(100,s.power+20);r.broadcast++;break
  case 'M19':s.bag.flour++;break
  case 'M20':s.bandages++;break
  case 'M25':s.nell=true;break
  case 'M26':s.made=true;break
  case 'M27':s.call=s.socket;r.broadcast++;break
  case 'M28':s.outsideKey=s.pendingKey??s.outsideKey??false;delete s.pendingKey;break
 }
 if(n===3){
  if(['M22','M23','M25'].includes(m.id)){
   const count=['M22','M23','M25'].filter(id=>s.progress[id]===3).length
   return note(s,m,m.reward+' · Evidence '+count+'/'+t.story.passEvidence)
  }
  if(m.id==='M27')return note(s,m,s.call==='pass'?'Upper road sent · Hang the key outside':'Local refuge sent · Hang the key outside')
  if(m.id==='M28')return note(s,m,s.outsideKey?'Key outside · Sleep until dawn':'Key inside · Sleep until dawn')
 }
 const next=m.stops[n]
 note(s,m,next?m.steps[n]+' · '+names[areas.indexOf(next.id)]+' / '+next.name:m.reward)
}
