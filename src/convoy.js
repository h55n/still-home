import {areas,cells,names,blocked,cell} from './grid.js'
import {message} from './missions.js'

// Each call has two physical stops. The first starts a short clock, the
// second commits the transfer. Calls never advance while the map is open.
const plan=[
 ['The last bus','I:parts crate','G:workbench','Recover the bus battery','Power the shelter radio','salvage'],
 ['Behind the shutters','F:linen chest','G:cot','Find the stranded nurse','Bring Mae to shelter','escort'],
 ['Black water','J:filter case','B:water gauge','Take the charcoal core','Flush the town supply','water'],
 ['No headlights','D:pallet','G:porch lamp','Salvage blackout cloth','Mask the porch lights','repair'],
 ['Four knocks','L:guest book','G:chair','Find the missing driver','Bring Sol home','escort'],
 ['The toll','H:bread tin','N:dispatch board','Collect the depot list','Supply the road crew','trade'],
 ['Open channel','C:relay','G:shortwave','Tune the repeater','Transmit the pickup grid','signal'],
 ['Cold ward','F:linen chest','L:guest book','Lift a medical kit','Treat the bell keeper','aid'],
 ['Dry wells','Q:sluice wheel','G:cistern','Open the bypass','Connect the gravity feed','water'],
 ['After the crash','D:shelf','G:cot','Free the trapped scout','Bring Ren home','escort'],
 ['The barricade','P:sorting bench','M:signal lever','Haul a timber brace','Reinforce the crossing','repair'],
 ['Last prescription','J:shelf','F:linen chest','Find the antibiotics','Deliver to the sickroom','aid'],
 ['Cut transmission','R:line breaker','C:relay','Trace the broken line','Restore the eastern link','signal'],
 ['The ration line','S:nursery beds','H:bread tin','Collect winter greens','Feed the waiting families','trade'],
 ['No train coming','M:train order','N:dispatch board','Recover the cancellation','Warn the platform crew','signal'],
 ['The quarry whistle','T:quarry hoist','G:chair','Lower the cage','Escort Jo to Wren','escort'],
 ['Rising water','K:drain grate','B:water gauge','Clear the spillway','Start the flood pumps','water'],
 ['Spare axle','I:parts crate','D:pallet','Recover a wheel hub','Repair the rear axle','salvage'],
 ['The empty orchard','A:drying rack','L:ledger','Gather dried fruit','Resupply the infirmary','trade'],
 ['Night crossing','E:pass marker','G:cot','Locate the road warden','Get Noor to Wren','escort'],
 ['Line of sight','R:relay cabinet','E:pass map','Power the hill beacon','Mark a safe approach','signal'],
 ['Thin ice','Q:sand filter','K:drain grate','Pack the filter bed','Seal the frozen outlet','repair'],
 ['Cold engine','T:ore crusher','I:parts crate','Strip the starter motor','Restart the fuel pump','salvage'],
 ['Names in the snow','L:ledger','F:linen chest','Recover the triage list','Dress the last injuries','aid'],
 ['Below the bridge','O:line key','G:chair','Find the engineer','Lead Val back to Wren','escort'],
 ['Last reserve','H:bread tin','G:pantry','Check the bakery stores','Pack the convoy meals','trade'],
 ['Bridge load','P:saw carriage','O:line key','Cut a replacement beam','Brace the eastern span','repair'],
 ['The final frequency','C:call sheet','G:shortwave','Read the convoy code','Call the rescue column','signal'],
 ['One more seat','N:dispatch board','G:cot','Find the last passenger','Bring Ash to Wren','escort'],
 ['The last departure','G:shortwave','E:pass marker','Receive the departure code','Light the convoy flare','depart']
]
const sites=[...cells.values()]
function site(key){
 const [id,name]=key.split(':')
 const c=sites.find(v=>v.id===id&&v.name===name)
 if(!c)throw Error('Missing field site '+key)
 return c
}
export const calls=plan.map(([title,a,b,first,last,kind],i)=>({
 day:i+1,title,kind,stops:[site(a),site(b)],steps:[first,last],minutes:i<7?150:i<14?120:i<22?100:90
}))
export const district=c=>names[areas.indexOf(c.id)]
export const act=d=>d<=7?'Blackout':d<=14?'The displaced':d<=22?'Cut off':'Evacuation'
export const completed=s=>calls.filter(m=>s.convoy?.[m.day]===2)
export function score(s){
 const done=completed(s)
 return {crew:done.filter(m=>m.kind==='escort').length,links:done.filter(m=>m.kind==='signal').length,repairs:done.filter(m=>m.kind==='repair'||m.kind==='salvage').length}
}
export function departure(s){
 const {crew,links,repairs}=score(s)
 if(s.convoy?.[30]!==2)return ''
 if(links<2||repairs<3||!crew)return 'The flare burned out. The convoy could not reach Wren.'
 return s.call==='local'?'The convoy brought supplies. '+crew+' survivors stayed at Wren.':'The convoy crossed the pass with '+crew+' survivors aboard.'
}
const cost={trade:'1 ration',repair:'1 plank',aid:'1 bandage',signal:'5 charge'}
export const benefit={trade:'2 fittings',repair:'roof +20',aid:'health +15',water:'4 water',salvage:'2 fittings',signal:'radio link',escort:'1 survivor',depart:'last crossing'}
export function objective(s){
 const m=calls[s.day-1],n=s.convoy?.[s.day]||0
 if(!m||n===2||n<0||s.minute>=1200||s.minute<420)return null
 const c=m.stops[n]
 return {m,n,c,near:Math.max(Math.abs(s.x-c.x),Math.abs(s.z-c.z))===1,verb:m.steps[n],cost:n?cost[m.kind]:'',deadline:n?s.rescueUntil:1200}
}
function log(s,line){
 message(s,line);s.log.unshift('D'+s.day+' · '+line);s.log.length=Math.min(48,s.log.length)
}
function payment(s,m){
 return ({trade:[s.bag,'veg',1],repair:[s,'wood',1],aid:[s,'bandages',1],signal:[s,'power',5]})[m.kind]
}
export function callWindow(s,m){
 const [a,b]=m.stops
 return Math.max(m.minutes,Math.ceil((18+Math.hypot(a.x-b.x,a.z-b.z)/1.45)*24/s.dayRate))
}
export function startCall(s,o){
 if(!o?.near||s.walk||s.task||s.work||s.run.action||s.run.dead||s.preview||s.pickup?.inside||s.haul)return false
 if(o.n){
  const bill=payment(s,o.m)
  if(bill&&(bill[0][bill[1]]||0)<bill[2]){message(s,'Need '+o.cost+' · '+({trade:'Search a shelf',repair:'Gather wood at a tree',aid:'Try the east cart',signal:'Restore Beacon Hill'})[o.m.kind]);return false}
 }
 s.task={id:'rescue',day:s.day,stage:o.n,t:0,duration:o.n?2.1:1.35,clip:o.n?'work':'take'}
 return true
}
export function finishCall(s,a){
 const o=objective(s)
 if(!o||s.day!==a.day||o.n!==a.stage||!o.near||s.minute>=o.deadline)return
 const {m,n}=o
 s.convoy??={}
 if(!n){
  s.convoy[s.day]=1
  s.rescueUntil=Math.min(1200,s.minute+callWindow(s,m))
  // Noise attracts the local watcher. A downed watcher stays down.
  const f=s.run.foe
  if(f.hp>0&&m.kind!=='depart'){
   const dest=m.stops[1]
   const distance=([x,z])=>Math.hypot(s.x+x-dest.x,s.z+z-dest.z)
   const edges=[[5,0],[0,5],[-5,0],[0,-5],[4,3],[-4,-3],[4,-3],[-4,3]]
   for(const [dx,dz] of edges.sort((a,b)=>distance(b)-distance(a))){
    if(blocked(s,s.x+dx,s.z+dz))continue
    Object.assign(f,{x:s.x+dx,z:s.z+dz,active:true,attack:-1,hit:.45,turn:0})
    break
   }
  }
  log(s,m.title+' · '+m.steps[1]+' at '+district(m.stops[1]))
 }else{
  const bill=payment(s,m)
  if(bill){if(!(bill[0][bill[1]]>=bill[2]))return;bill[0][bill[1]]-=bill[2]}
  s.convoy[s.day]=2
  delete s.rescueUntil
  switch(m.kind){
   case 'trade':case 'salvage':s.bag.parts+=2;break
   case 'repair':s.roof=Math.min(100,s.roof+20);s.run.fixed=s.ward=true;s.breach=false;break
   case 'aid':s.health=Math.min(100,s.health+15);break
   case 'water':s.water=Math.min(s.capacity,s.water+4);break
   case 'escort':s.morale=Math.min(100,s.morale+12);break
  }
  log(s,departure(s)||m.title+' · '+benefit[m.kind])
 }
 s.run.beat++
}
export function expireCall(s){
 if(s.day>30||s.minute<420||s.convoy?.[s.day]===2||s.convoy?.[s.day]===-1)return
 if(s.minute<(s.convoy?.[s.day]===1?s.rescueUntil:1200))return
 const active=s.convoy?.[s.day]===1
 s.convoy??={};s.convoy[s.day]=-1
 if(s.task?.id==='rescue')s.task=null
 delete s.rescueUntil
 if(active)s.morale=Math.max(0,s.morale-8)
 log(s,calls[s.day-1].title+' · Missed the window'+(active?' · Morale −8':''))
}
