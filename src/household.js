import {finishCall} from './convoy.js'
import {finishExpedition} from './outlands.js'
import {tuning as t} from './config/tuning.ts'
import {command,hint,advance,portions} from './survival.js'
import {tick} from './sim.js'
import {loadRatio,blocked,facing,key,cell,placement} from './grid.js'
import {message} from './missions.js'

const fixtures={shortwave:'radio','exchange tray':'trade',workbench:'bench',bed:'bed',sofa:'sofa',pantry:'pantry',sink:'sink',cistern:'tank','water pump':'pump','parts crate':'station','bread tin':'store','linen chest':'neighbor','porch lamp':'power',cabinet:'power',chair:'use',table:'use',stool:'use'}
const recipe=s=>Object.keys(t.recipes)[(s.recipeIndex||0)%Object.keys(t.recipes).length]
export function site(c){
 if(c?.id==='G'&&c.tile==='p')return 'plot'+(c.z-17)
 return fixtures[c?.name]
}
export function caption(s,c){
 if(s.run.action||s.task||s.work||s.walk)return ''
 if(s.preview){
  const p=placement(s)
  return s.preview.kind+' · '+t.pieces[s.preview.kind][0]+' wood, '+t.pieces[s.preview.kind][1]+' fittings · '+(!p.supporting?'wrong surface':!p.clear?'occupied':'Enter to place')+' · Tab to change'
 }
 if(!c)return ''
 if(c.tile==='p'&&c.id==='G'){
  const id=site(c),plot=s.plots[c.z-17],verb=hint(s,id)
  if(id==='plot4'&&!s.greenhouse)return (verb?'E · ':'')+'Restore greenhouse · 3 fittings'
  if(verb?.startsWith('Plant'))return 'E · '+verb+' · Tab changes seed'
  const plant=plot.crop?plot.crop+' '+Math.floor(plot.growth)+'% · Soil moisture '+Math.round(plot.moisture)+'%':'No seeds · Search the orchard'
  return verb?'E · '+verb+' · '+plant:plant
 }
 if(c.name==='workbench'&&s.shards&&s.run.fixed)return 'E · Sweep up broken glass'
 if(c.name==='water pump'&&s.run.canister)return 'Take the can to the cistern at Wren'
 if(s.drops.some(d=>d.x===c.x&&d.z===c.z))return 'Q · Pick up'
 if(c.name==='cistern'&&s.water>=s.capacity)return 'Cistern full · Use the sink first'
 if(c.name==='shelf')return s.searched[key(c.x,c.z)]===s.day?'Searched · Check tomorrow':'E · Search shelf'
 if(c.tile==='t'||c.name==='pallet')return 'E · Gather wood'
 if(s.run.carry&&!c.name&&!blocked(s,c.x,c.z))return 'Q · Set down'
 if(c.name==='stove')return 'E · Cook '+recipe(s)+' / Tab · Recipe'
 if(c.name==='cabinet')return 'E · Circuit / Q · Store or retrieve'
 if(c.name==='notice'||c.name==='letter')return 'E · Read'
 const id=site(c)
 return id?'E · '+(hint(s,id)||c.name||'soil'):s.run.carry?'Q · '+(hint(s,'use')||s.run.carry):''
}
function task(s,id,clip,duration,extra={}){
 s.task={id,clip,duration,t:0,...extra}
}
function combat(s,verb){
 const [start,active,end,cost,range,damage]=t.fight.verbs[verb]
 if(loadRatio(s)>1||s.stamina<cost||s.run.canister||s.wound==='arm'&&verb==='throw'||s.wound==='torso'&&verb==='shove')return message(s,'Free your hands or rest')
 s.stamina-=cost;s.rest=0
 if(verb==='swing')command(s,'attack')
 else task(s,verb,verb,start+active+end,{start,range,damage})
}
export function interact(s,k,c=facing(s)){
 const r=s.run
 if(r.action||s.task||s.walk||s.work||r.dead)return
 if(k==='tab'&&c?.id==='G'&&c.tile==='p'){s.seedChoice=(s.seedChoice||0)+1;return}
 if(k==='l')return command(s,'lamp')
 if(k==='tab'&&c?.name==='stove'){s.recipeIndex=(s.recipeIndex||0)+1;return}
 const verb=({' ':'swing',f:'block',v:'shove',t:'throw'})[k]
 if(verb)return combat(s,verb)
 if(k!=='e'&&k!=='q')return
 if(!c)return
 if(k==='q'){
  const loose=s.drops.findIndex(d=>d.x===c.x&&d.z===c.z)
  if(loose>=0&&!r.carry)return task(s,'recover','take',1.3,{loose})
  if(r.carry&&!c.name&&!blocked(s,c.x,c.z)&&loose<0)return task(s,'drop','place',1.5,{x:c.x,z:c.z})
  if(c.name==='cabinet')return task(s,'storage','place',1.5)
  if(s.wound&&!s.treated&&c.name==='workbench'){
   if(s.wound==='leg'?!s.wood:!s.bandages)return message(s,s.wound==='leg'?'Find a plank':'Find a bandage')
   return task(s,'treat','bandage',t.fight.wounds[s.wound][1])
  }
  if(c.name==='stove'&&s.wood)return task(s,'fire','work',1.5)
  if(!r.carry&&c.name==='sink'&&s.water)return task(s,'wash','work',1.5)
  if(r.carry&&c.name!=='cistern')return command(s,'use')
 }
 if(c.name==='notice'||c.name==='letter')return task(s,'read','read',2)
 if(c.name==='cistern'&&s.water>=s.capacity)return message(s,'Cistern full · Use the sink first')
 if(c.name==='stove'){
  const name=recipe(s),[veg,water,flour,jars,tea,power,minutes]=t.recipes[name]
  if(name==='loaf'&&!s.recipe)return message(s,'Find the recipe at Flour Row')
  if(s.bag.veg<veg||s.water<water||s.bag.flour<flour||s.bag.jars<jars||s.bag.tea<tea||s.power<power)return message(s,'Need '+[veg+' produce',water+' water',flour+' flour',jars+' jar',tea+' tea',power+' power'].filter(n=>!n.startsWith('0')).join(', '))
  if(!s.fuel&&!s.power&&name!=='salad')return message(s,'No heat · Q with a plank')
  if(s.plate)return message(s,'Eat the serving at the table')
  return task(s,'cook','work',6,{name,minutes})
 }
 if(['chair','table','stool'].includes(c.name)&&s.plate)return task(s,'meal','eat',2,{name:s.plate})
 if(c.name==='pallet'||c.tile==='t')return task(s,'wood','work',2)
 if(c.name==='shelf'&&s.searched[key(c.x,c.z)]!==s.day)return task(s,'search','take',1.3,{site:key(c.x,c.z)})
 if(c.name==='water gauge'&&s.filter)return task(s,'pond','pour',2)
 if(c.name==='bed'&&s.wound==='leg'&&!s.treated)return message(s,'Splint at the workbench first')
 if(c.name==='workbench'&&s.shards&&r.fixed)return task(s,'clear','work',1.5)
 const id=site(c)
 if(id&&command(s,id))return
 message(s,({bench:r.fixed?'The brace is sound':'One fitting before 20:00',bed:'Sleep after 18:00',sofa:'It’s time for bed',sink:'Bring water from Vale Oil',tank:'Bring a full can',trade:'One trade each day',pantry:'No produce or hands full',pump:'Pump refills at dawn'})[id]||'Nothing to use here')
}
function finish(s,a){
 if(a.id==='rescue')return finishCall(s,a)
 if(a.id==='expedition')return finishExpedition(s,a)
 const r=s.run
 switch(a.id){
  case 'drop':
   s.drops.push({x:a.x,z:a.z,item:r.carry,canister:r.canister,portions:portions(r)})
   r.carry='';r.canister=false;break
  case 'recover':{
   const d=s.drops.splice(a.loose,1)[0]
   if(d.item==='wood')s.wood++
   else {r.carry=d.item;r.canister=!!d.canister;r.portions=portions(d)}
   break
  }
  case 'build':
   s.builds.push(a.piece)
   if(a.piece.kind==='brace'){s.roof=Math.min(100,s.roof+40);r.fixed=s.ward=true;s.breach=false}
   break
  case 'wood':s.wood++;if(loadRatio(s)>1){s.wood--;s.drops.push({x:s.x,z:s.z,item:'wood'});message(s,'Too heavy · plank dropped')}break
  case 'search':s.searched[a.site]=s.day;s.bag.veg++;if(s.bandages<2)s.bandages++;break
  case 'storage':
   if(r.carry==='food'){s.storage.veg++;r.carry=''}
   else if(!r.carry&&s.storage.veg){s.storage.veg--;r.carry='food'}
   else if(!r.carry&&s.bag.veg){s.storage.veg++;s.bag.veg--}
   break
  case 'pond':s.water=Math.min(s.capacity,s.water+1);break
  case 'read':message(s,t.calendar[Math.min(29,s.day-1)].cue);break
  case 'cook':{
   const [veg,water,flour,jars,tea,power]=t.recipes[a.name]
   s.bag.veg=Math.max(0,s.bag.veg-veg);s.water=Math.max(0,s.water-water);s.bag.flour-=flour;s.bag.jars-=jars;s.bag.tea-=tea;s.power=Math.max(0,s.power-power)
   s.plate=a.name;message(s,'At the table · '+a.name);break
  }
  case 'meal':s.plate='';break
  case 'wash':s.water--;s.clean=Math.min(100,s.clean+10);tick(s,5);break
  case 'fire':s.wood--;s.fuel+=2;break
  case 'clear':s.shards=false;break
  case 'treat':if(s.wound==='leg')s.wood--;else s.bandages--
   s.treated=true;s.healing=t.fight.wounds[s.wound][2];break
 }
 r.beat++
}
export function life(s,dt){
 const r=s.run
 const solid=(x,z)=>blocked(s,Math.round(x),Math.round(z))&&!(Math.round(x)===s.x&&Math.round(z)===s.z)
 advance(s,dt,solid)
 if(r.dead){s.work=s.task=s.walk=null;return}
 s.rest=(s.rest||0)+dt
 if(s.rest>=1)s.stamina=Math.min(100,s.stamina+dt*12)
 const a=s.task
 if(!a)return
 const prev=a.t;a.t=Math.min(a.duration,prev+dt)
 if(a.id==='cook')tick(s,(a.t-prev)*(a.minutes/a.duration-24/s.dayRate))
 if(a.id==='meal'){
  const fraction=x=>Math.max(0,Math.min(1,(x-.4)/1.2))
  const [h,w]=t.food[a.name],d=fraction(a.t)-fraction(prev)
  s.hunger=Math.min(100,s.hunger+h*d);s.thirst=Math.min(100,s.thirst+w*d)
 }
 if(a.start&&prev<a.start&&a.t>=a.start&&a.id!=='block'){
  const f=r.foe,[u,v]=s.face
  for(let i=1;i<=a.range;i++){
   const x=s.x+i*u,z=s.z+i*v
   if(solid(x,z))break
   if(f.hp>0&&Math.hypot(f.x-x,f.z-z)<.96){
    f.hp-=a.damage;f.hit=.5;f.attack=-1
    if(a.id==='shove'&&!solid(f.x+u,f.z+v)){f.x+=u;f.z+=v}
    break
   }
  }
 }
 if(a.t>=a.duration){finish(s,a);s.task=null}
}
