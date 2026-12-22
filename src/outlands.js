/** Northern survey. Coordinates are local to a 16 × 14 metre district. */
const plans=[
 ['P','Pine Cut',[2,2,7,7],{'logging winch':[10,9],'saw carriage':[12,4],'sorting bench':[3,3]}],
 ['Q','Gannet Weir',[8,2,13,7],{'sluice wheel':[4,9],'sand filter':[6,4],'delivery pipe':[12,3]}],
 ['R','Beacon Hill',[2,2,7,7],{'relay cabinet':[3,3],'wind generator':[12,4],'line breaker':[10,9]}],
 ['S','Frost Gardens',[8,2,13,7],{'seed chest':[12,3],'orchard pump':[5,9],'nursery beds':[3,5]}],
 ['T','Slate Pit',[2,3,7,8],{'tram brake':[11,9],'quarry hoist':[12,4],'ore crusher':[3,4]}]
]
function landscape(id,bounds,objects){
 const [l,n,r,b]=bounds,door=l+3
 const grid=Array.from({length:14},()=>Array(16).fill('g'))
 const put=(x,z,s)=>grid[z][x]=s
 const line=(a,end,z,t)=>{for(let x=a;x<=end;x++)put(x,z,t)}
 for(let z=0;z<14;z++){
  put(14,z,'=')
  if(z<10&&id==='Q')line(2,4,z,'w')
  if(z<7&&id==='P')line(9,10,z,'w')
  if(z<8&&id==='T')line(9,10,z,'s')
  if(z>=b&&z<=11)put(door,z,'+')
 }
 for(let i=0;i<13;i++){
  if(i%3!==2&&grid[0][i]==='g')put(i,0,'t')
  if(i%4===1&&grid[1][i]==='g')put(i,1,'s')
 }
 for(const z of [2,4,7,9,12])put(0,z,id==='T'?'s':'t')
 for(const x of [2,7,10,12])put(x,13,'t')
 if(id==='Q'){
  line(2,4,6,'b');line(2,3,9,'w')
  for(const z of [10,12,13])line(2,3,z,'w')
 }else if(id==='S'){
  for(const z of [3,5,7]){
   line(2,4,z,'f')
  }
 }else if(id==='P'){
  for(const x of [2,3,4])put(x,9,'f')
 }else if(id==='T'){
  for(let z=2;z<=9;z++)put(13,z,'r')
 }else{
  for(const x of [3,4,8,9,10])put(x,9,'s')
  for(let z=3;z<=6;z++)put(9,z,'f')
 }
 line(0,15,11,'=')
 if(id==='Q')line(2,3,11,'b')
 for(let z=n;z<=b;z++)for(let x=l;x<=r;x++){
  const window=(x===l+2&&z===n)||(z===n+2&&(x===l||x===r))
  put(x,z,z===b&&x===door?'d':window?'v':x===l||x===r||z===n||z===b?'#':'_')
 }
 for(const [x,z] of Object.values(objects))if(grid[z][x]!=='_')put(x,z,'+')
 return grid.map(row=>row.join(''))
}
export const regions=Object.fromEntries(plans.map(([id,label,bounds,objects],i)=>[
 id,{label,bounds,origin:[16*i,-14],stage:1,objects,rows:landscape(id,bounds,objects)}
]))

// Physical work consumes energy. Pressure-sensitive machinery also has a short
// game-clock window. A failed attempt keeps its cost and reopens next day.
const routes=[
 ['Timber drift','Pay 8 energy to cut a load before the log jam returns.','3 planks',30,
  ['Haul the jam clear','Saw the timber','Bundle the boards']],
 ['First draw','Use 1 plank to brace the sluice. Leave room in the cistern.','Up to 5 water',25,
  ['Brace the sluice','Flush the filter','Open the gravity feed']],
 ['Windfall','Fit 1 spare part. Connect the turbine before the relay trips.','35 battery charge',25,
  ['Install a fuse','Release the rotor','Connect Wren']],
 ['Late harvest','Sow 1 seed. Irrigate the hot beds with 1 water.','3 produce and 2 compost',0,
  ['Sort seed stock','Prime the pump','Bring in the ripe plants']],
 ['Steel in the shale','Spend 1 ration and 6 energy. Rain doubles the effort.','2 fittings',30,
  ['Release the tram','Lift the scrap cage','Recover the couplings']]
]
export const expeditions=routes.map(([title,problem,reward,window,steps],i)=>{
 const [id,,,objects]=plans[i]
 const stops=Object.entries(objects).map(([name,[x,z]])=>({id,name,x:x+i*16,z:z-14}))
 return {id:'N0'+(i+1),title,problem,reward,window,steps,stops}
})
const rain=s=>s.weather==='Rain'||s.weather==='Storm'
const district=c=>c&&expeditions.find(m=>m.stops[0].id===c.id)
const same=(a,b)=>!!a&&!!b&&a.x===b.x&&a.z===b.z
const record=(s,m)=>s.north?.[m.id]?.day===s.day?s.north[m.id]:null
export function expeditionStage(s,m){return record(s,m)?.stage??0}
export function nextStop(s,m){
 const r=record(s,m)
 return s.minute>=1200||s.minute>=(r?.deadline??1200)?null:m.stops[r?.stage??0]??null
}
function tell(s,text,log=false){
 s.message=text;s.messageTime=4
 if(log){s.log.unshift('D'+s.day+' · '+text);s.log.length=Math.min(48,s.log.length)}
 return true
}
export function expireExpeditions(s){
 if(!s.north)return
 for(const m of expeditions){
  const r=s.north[m.id]
  if(!r||r.stage<1||r.stage>=3)continue
  if(s.day!==r.day||s.minute>=r.deadline){
   r.stage=-1
   if(s.task?.expedition===m.id)s.task=null
   tell(s,m.title+' expired · '+(r.day===s.day?'Retry tomorrow':'Crew reset'),true)
  }
 }
}
function cost(s,m,n){
 if(!n)switch(m.id){
  case 'N01':return [s,'energy',8,'energy']
  case 'N02':return [s,'wood',1,'plank']
  case 'N03':return [s.bag,'parts',1,'fitting']
  case 'N04':return [s.bag,'seeds',1,'seed']
  case 'N05':return [s.bag,'veg',1,'ration']
 }
 if(n===1&&m.id==='N04')return [s,'water',1,'water']
 if(n===1&&m.id==='N05')return [s,'energy',rain(s)?12:6,'energy']
}
function check(s,m,n){
 const payment=cost(s,m,n)
 if(payment&&payment[0][payment[1]]<payment[2])return 'Need '+payment[2]+' '+payment[3]
 if(m.id==='N02'&&s.water>=s.capacity)return 'Cistern full · Use water first'
 if(m.id==='N03'&&s.power>=100)return 'Battery already full'
 return ''
}
export function expeditionPrompt(s,c){
 const m=district(c)
 if(!m||!m.stops.some(site=>same(site,c)))return ''
 const n=expeditionStage(s,m),site=nextStop(s,m)
 if(!site)return n===3?'Complete · Return tomorrow':'Closed · Return tomorrow'
 if(!same(site,c))return m.title+' · Find the '+site.name
 const payment=cost(s,m,n),left=record(s,m)?.deadline-s.minute
 const detail=payment?' · '+payment[2]+' '+payment[3]:''
 const timer=left>0?' · '+Math.ceil(left)+' min left':''
 return 'E · '+m.steps[n]+detail+timer
}
export function beginExpedition(s,c){
 const m=district(c)
 if(!m||!m.stops.some(site=>same(site,c)))return false
 if(s.task||s.work||s.walk||s.run.action||s.run.dead)return true
 if(!same(nextStop(s,m),c))return tell(s,expeditionPrompt(s,c))
 const n=expeditionStage(s,m),problem=check(s,m,n)
 if(problem)return tell(s,problem)
 s.task={id:'expedition',expedition:m.id,day:s.day,stage:n,clip:n===2?'take':m.id==='N04'&&n===1?'pour':'work',duration:n===1?2.2:1.65,t:0}
 return true
}
// Called once by the household animation contact handler. Stored day and stage
// guard against resumed work advancing twice or paying for an expired contract.
export function finishExpedition(s,a){
 const m=expeditions.find(m=>m.id===a.expedition)
 if(!m||s.day!==a.day||expeditionStage(s,m)!==a.stage||!nextStop(s,m)||s.run.dead)return
 const problem=check(s,m,a.stage)
 if(problem)return tell(s,problem)
 const payment=cost(s,m,a.stage)
 if(payment)payment[0][payment[1]]-=payment[2]
 s.north??={}
 if(a.stage===0){
  s.north[m.id]={day:s.day,stage:0,deadline:Math.min(1200,s.minute+(m.window||1200)),wins:s.north[m.id]?.wins||0}
 }
 const r=s.north[m.id]
 r.stage++
 s.run.beat++
 if(r.stage<3){
  const next=m.stops[r.stage],left=Math.ceil(r.deadline-s.minute)
  return tell(s,m.title+' · '+next.name+' · '+left+' min left',true)
 }
 r.wins++
 let summary=m.reward
 switch(m.id){
  case 'N01':s.wood+=3;break
  case 'N02':{const add=Math.min(5,s.capacity-s.water);s.water+=add;summary=add+' water in cistern';break}
  case 'N03':{const add=Math.min(35,100-s.power);s.power+=add;summary=Math.round(add)+' charge';break}
  case 'N04':s.bag.veg+=3;s.bag.compost+=2;break
  case 'N05':s.bag.parts+=2;break
 }
 tell(s,m.title+' complete · '+summary,true)
}
