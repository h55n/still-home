import {stories} from './stories.js'
import {tuning as t} from './config/tuning.ts'
import {cells,names,areas} from './grid.js'
const sites=[...cells.values()]
const find=(area,name)=>sites.find(c=>c.id===area&&c.name===name)
const home=name=>find('G',name)
export const jobs=t.missions.map((m,i)=>{
 const at=find(m.area,m.anchor)
 const returns={2:'cistern',8:'cot',9:'stove',10:'workbench',12:'chair',13:'sink',15:'workbench',16:'pantry',17:'cistern',18:'shortwave',19:'pantry',20:'cabinet',21:'cot',22:'shortwave',23:'clock',24:'porch lamp'}
 const detours={19:find('A','drying rack'),20:find('J','filter case'),21:find('F','linen chest'),24:find('O','line key'),28:home('workbench')}
 const stops=[at,detours[i+1]||at,returns[i+1]?home(returns[i+1]):at]
 if(stops.some(s=>!s))throw Error(m.id)
 return {...m,...stories[i],stops}
})
export const nextAt=(s,m)=>m.stops[s.progress[m.id]||0]
export function eligible(s,m){
 const n=s.progress[m.id]||0
 return n>=0&&n<3&&s.day>=m.days[0]&&s.day<=m.days[1]&&(!m.after||s.progress[m.after]===3)&&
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
  if(s.day>m.days[1]||s.day===m.days[1]&&s.minute>=1200&&m.id!=='M28'){
   if(s.cart===m.id)s.cartHome=true
   if(s.progress[m.id]){note(s,m,m.failure);if(['M08','M25'].includes(m.id))s.missed??=m.id==='M08'?'Ira':'Nell'}
   s.progress[m.id]=-1
  }
 }
}
export function prompt(s,c){
 const list=nearby(s,c),m=list[(s.selection||0)%list.length]
 if(!m)return ''
 const n=s.progress[m.id]||0
 return (list.length>1?'Tab · ':'')+m.title+' · '+m.steps[n]+((m.id==='M27'&&n===1||m.id==='M28'&&!n)?' · Tab '+(s.alternate?'pass / outside':'local / inside'):'')
}
export function startJob(s,c){
 const list=nearby(s,c),m=list[(s.selection||0)%list.length]
 if(!m||s.work||s.walk||s.run.action||s.run.dead)return false
 const n=s.progress[m.id]||0,r=s.run
 const reject=reason=>{message(s,reason);return true}
 if(m.id==='M02'&&!n&&(r.carry||r.fetched))return reject('Free your hands or wait for tomorrow’s water')
 if(m.id==='M03'&&!n&&!s.bag.veg)return reject('The tray needs one ration')
 if(m.id==='M04'&&!n&&(!s.bag.parts||s.minute>=1200))return reject('Bring a fitting before 20:00')
 if(m.id==='M06'&&!n&&!s.bag.seeds)return reject('Find seeds first')
 if(m.id==='M06'&&n===1&&s.plots[2].growth<100)return reject('The shoots need water and daylight')
 if(m.id==='M09'&&!n&&r.carry!=='water')return reject('Fill a bottle at the sink')
 if(m.id==='M18'&&!n&&!s.bag.parts)return reject('Bring a fitting')
 if(m.id==='M26'&&!n&&s.wood<2)return reject('Bring two planks')
 if(m.id==='M28'&&n===1&&!r.fixed)return false
 s.work={id:m.id,t:0,duration:t.actionSeconds.use,clip:n===1?'take':n===2?'place':'work',alternate:!!s.alternate}
 s.selection=0;s.alternate=false
 return true
}
export function processJob(s,dt){
 if(s.messageTime>0)s.messageTime-=dt
 const w=s.work
 if(!w)return
 w.t+=dt
 if(w.t<w.duration)return
 s.work=null
 const m=jobs.find(m=>m.id===w.id)
 if(!eligible(s,m))return
 const n=(s.progress[w.id]||0)+1,r=s.run
 s.progress[w.id]=n
 if(n===1){
  if(t.story.exclusive.includes(w.id)){s.cart=w.id;s.cartHome=false}
  switch(w.id){
   case 'M01':s.radio=true;r.broadcast++;break
   case 'M02':r.carry='water';r.canister=r.fetched=true;s.energy=Math.max(0,s.energy-6);break
   case 'M03':s.bag.veg--;r.traded=true;break
   case 'M04':case 'M18':s.bag.parts--;break
   case 'M06':s.bag.seeds--;s.plots[2].crop='Carrot';break
   case 'M07':s.grid=80;s.power=Math.max(s.power,25);break
   case 'M09':r.carry='';r.canister=false;break
   case 'M26':s.wood-=2;break
   case 'M28':s.outsideKey=w.alternate;break
  }
 }
 if(n===2&&w.id==='M27')s.socket=w.alternate?'pass':'local'
 if(n===2&&w.id==='M07')s.lights=true
 if(n===3&&s.cart===w.id)s.cartHome=true
 if(n===3)switch(w.id){
  case 'M02':if(!r.canister){s.progress.M02=-1;note(s,m,m.failure);return}
   s.water=Math.min(s.capacity,s.water+3);r.carry='';r.canister=false;r.delivered=true;break
  case 'M03':case 'M10':s.bag.parts++;break
  case 'M04':r.fixed=s.ward=true;s.breach=false;s.roof=Math.min(100,s.roof+40);s.energy=Math.max(0,s.energy-8);break
  case 'M05':s.fuel=2;break
  case 'M06':s.plots[2].crop=null;s.plots[2].growth=0;s.bag.veg+=3;s.bag.seeds+=2;break
  case 'M08':case 'M21':s.ira=true;break
  case 'M09':s.recipe=true;break
  case 'M11':s.drain=true;break
  case 'M12':s.guestChair=true;break
  case 'M13':s.filter=true;break
  case 'M14':s.cartOpen=true;break
  case 'M15':s.wood+=3;break
  case 'M16':s.bag.seeds+=2;break
  case 'M17':s.gauge=true;break
  case 'M18':s.passReports=true;break
  case 'M19':s.bag.flour++;break
  case 'M20':s.bandages++;break
  case 'M25':s.nell=true;break
  case 'M26':s.made=true;break
  case 'M27':s.call=s.socket;break
 }
 const next=m.stops[n]
 note(s,m,next?m.steps[n]+' · '+names[areas.indexOf(next.id)]+' / '+next.name:m.reward)
}
