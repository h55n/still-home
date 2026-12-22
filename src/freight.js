// Freight is optional. Starting a route never commits supplies until boarding.
export const freight=[
 {id:'F01',title:'The bread run',town:'Flour Row',goal:38.5,item:'veg',cost:'1 ration',reward:'2 flour and 1 bandage',limit:21},
 {id:'F02',title:'Spare coupling',town:'Vale Oil',goal:54.5,item:'parts',cost:'1 fitting',reward:'3 planks and 2 bandages',limit:25}
]
export const driving=s=>s.haul?.phase==='drive'||s.haul?.phase==='arrived'
export const loading=s=>s.haul?.phase==='wait'
export const atGate=s=>s.x===22&&s.z===23&&!s.walk
export const contract=s=>freight.find(job=>s.haul?.id===job.id)
export function choose(s,id){
 const job=freight.find(o=>o.id===id)
 if(!job||s.dispatch?.[id]?.day===s.day)return 'Dispatch closed for today'
 if(s.run.carry||s.cart&&!s.cartHome)return 'Put down your load before boarding'
 if(!s.bag[job.item])return 'Bring '+job.cost+' to the Wren gate'
 s.haul={id,phase:'walk'}
 return ''
}
export function callTruck(s){
 const job=contract(s)
 if(!job||!atGate(s)||s.haul.phase!=='walk')return false
 if(s.bag[job.item]<1||s.run.carry||s.cart&&!s.cartHome)return false
 s.haul.phase='wait'
 return true
}
export function board(s,car){
 const job=contract(s)
 if(!job||!loading(s)||!s.bag[job.item])return false
 s.bag[job.item]--
 Object.assign(s.haul,{phase:'drive',remaining:job.limit,x:22.5,speed:0,car})
 s.x=22;s.z=25;s.face=[1,0];s.run.yaw=Math.PI/2
 return true
}
export function updateDelivery(s,dt,x,speed){
 const job=contract(s),h=s.haul
 if(!job||h.phase!=='drive')return
 h.remaining=Math.max(0,h.remaining-dt)
 h.x=Math.min(job.goal,x);h.speed=speed;s.x=Math.floor(h.x)
 if(x>=job.goal-.04){
  h.phase='arrived';h.x=job.goal;h.damaged=speed>3.6;h.speed=0
 }
}
export function unload(s){
 const job=contract(s),h=s.haul
 if(!job||h.phase!=='arrived')return
 const ok=!h.damaged&&h.remaining>0
 if(ok){
  s.bandages+=job.id==='F01'?1:2
  if(job.id==='F01')s.bag.flour+=2
  else s.wood+=3
 }
 s.dispatch??={}
 s.dispatch[job.id]={day:s.day,ok,delivered:(s.dispatch[job.id]?.delivered||0)+Number(ok)}
 const text=ok?'Delivered · '+job.reward:(h.damaged?'Cargo damaged · Brake before the stop':'Too late · Cargo lost')
 s.log.unshift('D'+s.day+' · '+job.title+' — '+text)
 s.log.length=Math.min(48,s.log.length)
 s.x=Math.floor(job.goal);s.z=23;s.face=[0,-1];s.run.yaw=Math.PI
 delete s.haul
 return text
}
export function freightHud(act){
 const panel=document.createElement('div')
 panel.id='dispatch'
 panel.innerHTML='<strong></strong><span></span><div><button>W · Accelerate</button><button>S · Brake</button></div>'
 document.body.append(panel)
 const [gas,brake]=panel.querySelectorAll('button')
 let pedal=0
 for(const [button,value] of [[gas,1],[brake,-1]]){
  button.onpointerdown=e=>{
   if(button.dataset.exit){act('e');return}
   button.setPointerCapture(e.pointerId);pedal=value
  }
  button.onlostpointercapture=button.onpointercancel=button.onpointerup=()=>{pedal=0}
 }
 return {pedal:()=>pedal,show(s,canvas){
  const h=s.haul,job=contract(s),active=driving(s)&&!s.screen
  panel.hidden=!active
  document.body.classList.toggle('hauling',active)
  if(!active){pedal=0;return}
  panel.style.bottom=(canvas.offsetTop+canvas.clientHeight*.032)+'px'
  const done=h.phase==='arrived',left=job.goal-h.x
  panel.firstChild.textContent=job.town+' · '+Math.ceil(left)+' m  /  '+Math.round(h.speed*3.6)+' km/h  /  '+Math.ceil(h.remaining)+' s'
  panel.children[1].textContent=done?(h.damaged?'Cargo damaged':h.remaining?'At the crossing':'Late delivery'):left<Math.max(3,h.speed*h.speed/10+1.2)&&h.speed>3.5?'Brake now':'Arrive below 13 km/h · Lane assist'
  gas.dataset.exit=done?'1':'';gas.textContent=done?'E · Unload':'W · Accelerate'
  brake.hidden=done
 }}
}
