import {validPickup} from './pickupState.js'
import {tuning} from './config/tuning.ts'
import {buildings,condition,bulletin} from './valley.js'
// One time source for live play, work, sleep and accelerated simulation.
const clamp = (x, max=100) => Math.max(0, Math.min(max,x))
const percent = n => Math.round(n)+'%'
const supplies = {veg:'produce', seeds:'seeds', parts:'parts', flour:'flour',
  tea:'tea', jars:'preserves', compost:'compost', flowers:'flowers'}
const names = Object.keys(supplies)
const empty = () => Object.fromEntries(names.map(k=>[k,0]))
const count = bag => names.reduce((sum,k)=>sum+bag[k],0)
const list = bag => names.filter(k=>bag[k]).map(k=>bag[k]+' '+supplies[k]).join(' · ') || 'Empty'
const plot = () => ({crop:null,growth:0,soil:75,moisture:65,health:100})
const inside = s => s.world ? s.x>18&&s.x<26&&s.z>16&&s.z<22 : Math.abs(s.x)<6 && Math.abs(s.z)<4.5
const pressure = s => ({Gentle:0.6,Standard:1,Hard:1.35})[s.settings.difficulty] || 1
const dayPart = s => s.minute>=360 && s.minute<1080
const powered = s => s.power>0 && s.grid>0
const capacity = s => s.satchel ? 42 : 28
const room = s => capacity(s)-count(s.bag)
const crops = {
  Carrot:[26,3,[0,1,2]], Tomato:[34,5,[1,2]], Kale:[23,2,[0,2,3]]
}
const seasons = ['Spring','Summer','Autumn','Winter']
const sites = {
  store:[{flour:3,tea:2,jars:1},'In the kitchen, a hand-lettered recipe for bread. “Save the heel for Kit.”'],
  farm:[{seeds:5,compost:2,veg:2},'The seed packets are addressed to every house along the road. Mine too.'],
  rail:[{parts:5,tea:1},'A ticket, punched twice. Under destination someone pencilled “where the rain stops”.'],
  neighbor:[{seeds:3,tea:2,parts:2,veg:1},'On the back of a photograph, my old kitchen in blue. I remember that tablecloth.'],
  station:[{parts:4,jars:1,veg:2},'A mechanic’s ledger ends with a drawing of a swallow over the pumps.'],
  pond:[{veg:2,seeds:2},'Someone tied a bell to the alder. When the wind turns it sounds like a bicycle.']
}
export function fresh() {
  return {
    version:1, seen:[], nextNight:2,ward:false,breach:false,held:0,reinforced:0, seed:72341, day:1, minute:1100, x:0, z:1, weather:'Rain',
    hunger:67,thirst:100,energy:74,morale:70,health:100,warmth:80,
    water:9,capacity:12,power:75,lights:true,radio:false,heater:false,
    grid:90,roof:74,clean:64,paint:'#788776',placed:[],plots:Array.from({length:5},plot),
    bag:{...empty(),veg:3,seeds:5,parts:4,flour:1,tea:2,jars:1},storage:empty(),
    age:0,storedAge:0,warning:'',event:null,lastEvent:-5,found:[],searched:{},
    log:['D1   The key still turns. There’s tea in my bag and a little charge in the cells.'],
    settings:{frequency:'Regular',scale:100,contrast:false,difficulty:'Standard',length:45,motion:true,quality:'High',music:0.5,ambient:0.5,effects:0.5,ui:0.5}
  }
}
export function season(s) { return seasons[Math.floor((s.day-1)/7)%4] }
function random(s) {
  s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
  return s.seed/4294967296
}
function note(s,text) {
  s.log.unshift('D'+s.day+'   '+text)
  s.log.length=Math.min(48,s.log.length)
  return text
}
function weather(s) {
  const n=random(s)
  s.weather=n<0.35?'Clear':n<0.49?'Fog':n<0.65?'Overcast':season(s)==='Winter'?'Snow':n<0.91?'Rain':'Storm'
}
export function discover(s){
 for(const b of buildings){
  if(Math.hypot(s.x-b.x,s.z-b.z)<7&&!s.seen.includes(b.id)){
   s.seen.push(b.id)
   note(s,'I found '+b.name+'.')
  }
 }
}
function forecast(s){
 if(s.day!==s.nextNight||s.day>30)return
 s.event='hollow'
 s.warning='The Hollow approaches · 22:00'
 note(s,'Vale Oil picked up the white lights again.')
}
function resolve(s){
 const resistance=condition(s)+(s.ward?38:0)
 const force=55+Math.floor(s.day*1.5)+Math.floor(random(s)*8)
 const hit=Math.max(0,force-resistance)
 s.event=null;s.warning='';s.lastEvent=s.day;s.ward=false
 s.nextNight=s.day+({Rare:6,Regular:4,Frequent:2}[s.settings.frequency]||4)+Math.floor(random(s)*2)
 if(s.nextNight>30)s.nextNight=-1
 if(hit){
  s.roof=clamp(s.roof-Math.min(48,12+hit*.66))
  s.clean=clamp(s.clean-13)
  s.breach=true
  s.grid=clamp(s.grid-18)
  if(!s.grid){s.power=0;s.lights=s.radio=s.heater=false}
  note(s,'The Hollow tore open the roof. Dust settled on the quilt.')
 }else{
  s.held++
  note(s,'The Hollow passed. The house held through the night.')
 }
}
function decay(s,inventory,key,rate) {
  if(!inventory.veg){s[key]=0;return}
  s[key]+=rate
  if(s[key]>=72) {
    if(s.world)s.lost=(s.lost||0)+1
    inventory.veg--;inventory.compost++;s[key]-=36
    note(s,'Soft produce moved to compost.')
  }
}
// Dawn reopens the well and starts another watch.
// Run these from the shared clock so sleeping or working cannot skip impact.
function watch(s) {
  const r=s.run
  if(s.minute===420){
    r.fixed=r.failed=r.delivered=r.traded=s.ward=false
    r.fetched=r.canister
    r.foe=watcher();if(s.world){r.foe.x=60;r.foe.z=23}
    s.nextNight=s.day
  }
  if(s.world){
    if(s.day===8&&s.minute===540)s.visitor=true
    if(s.day===8&&s.minute===720){s.visitor=false;s.linen=true}
    if(s.minute===480)s.warning='White lights beyond the canopy'
    if(s.minute===720)s.warning='The rafters are knocking'
    if(s.minute===1140)s.warning='One hour to brace the roof'
    if(s.minute===420){s.warning='';s.dayRate=tuning.dayRates.findLast(([day])=>day<=s.day)[1]}
  }
  if(s.minute===900){
    s.event='hollow'
    s.warning='The Hollow approaches · 20:00'
    r.beat++
  }
  if(s.minute!==1200)return
  s.event=null;s.warning='';s.lastEvent=s.day;s.ward=false
  r.beat++
  if(r.fixed){
    s.held++
    note(s,'The porch held.')
  }else{
    r.failed=s.breach=true
    if(s.world){
      const hit=['board','gate','brace'].map(kind=>s.builds.find(b=>b.hp>0&&b.kind===kind)).find(Boolean)
      if(hit)hit.hp--
      s.damage=hit?.kind||'window board';s.shards=true
    }
    s.roof=clamp(s.roof-32)
    s.water=Math.max(0,s.water-1)
    s.health=clamp(s.health-35)
    note(s,'The roof split. The window shattered.')
  }
}
export function watcher(){
  return {x:10,z:25.5,yaw:Math.PI,hp:2,hit:0,attack:-1,active:false,speed:0,down:0,turn:0}
}
function hourly(s,sleep) {
  if(s.minute===360 || s.minute===960)weather(s)
  const rain=['Rain','Storm'].includes(s.weather)
  const cold=season(s)==='Winter' || s.weather==='Snow'
  const day=dayPart(s), home=inside(s), drain=pressure(s)*(sleep?0.53:1)
  if(s.minute===0&&s.day===30)note(s,'Thirty days home. The kitchen window still catches the dawn.')
  if(s.run)watch(s)
  else {
    if(s.minute===900)forecast(s)
    if(s.minute===1320 && s.event)resolve(s)
    if(rain)s.water=clamp(s.water+(s.capacity>12?3:2),s.capacity)
  }
  if(s.grid>0){
    const generation=day?(s.solar?12:5)*(rain?0.4:1):0
    s.power=clamp(s.power+generation-(0.45+Number(s.lights)*1.5+Number(s.radio)+Number(s.heater)*2))
  }
  if(!powered(s))s.lights=s.radio=s.heater=false
  s.roof=clamp(s.roof-(rain?0.3:0.02)*pressure(s))
  s.clean=clamp(s.clean-(rain && s.roof<50?1.8:0.22)*pressure(s))
  const comfort=(s.clean+s.roof)/2+Math.min(12,s.placed.length*3)
  const temp=(cold?25:66)+(day?8:0)+(home?comfort/5+(s.heater?40:0):rain?-22:-8)
  s.warmth=clamp(s.warmth+(temp-(s.breach&&home?15:0)-s.warmth)*0.2)
  s.hunger=clamp(s.hunger-drain*2.35)
  s.thirst=clamp(s.thirst-pressure(s)*(s.run?1.5:100/48))
  if(s.world){
   const n=tuning.needs
   s.wet=clamp(s.wet+(!home&&rain?n.soakPerHour:s.fuel>0?-n.firesideDryPerHour:-n.dryPerHour))
   if(s.fuel>0){s.fuel--;if(home)s.warmth=clamp(s.warmth+8)}
   s.cold=s.warmth<n.illBelow?(s.cold||0)+1:0
   if(s.cold>=n.illHours)s.ill=true
   s.well=s.warmth>n.wellAbove?(s.well||0)+1:0
   if(s.well>=n.wellHours)s.ill=false
   if(s.wound){
    if(!s.treated)s.health=clamp(s.health-tuning.fight.wounds[s.wound][0])
    else if(--s.healing<=0){s.wound=null;s.treated=false}
   }
  }
  s.energy=clamp(s.energy+(sleep?11-(s.world&&s.warmth<40?3:0):-drain*(s.warmth<40?4:2.7)))
  s.morale=clamp(s.morale+(home?(comfort-60)/55+(s.radio?0.8:0):-0.45)-(s.energy<15?1:0))
  if(!s.run||s.health>0)
    s.health=clamp(s.health+(Math.min(s.energy,s.thirst,s.hunger,s.warmth)<15?-drain*3:(s.run ? .25 : 1)))
  decay(s,s.bag,'age',1)
  decay(s,s.storage,'storedAge',powered(s)?0.2:1)
  s.plots.forEach((p,i)=>{
    if(rain && i!==4)p.moisture=100
    if(!p.crop || p.growth===100)return
    p.moisture=clamp(p.moisture-(i===4?1.6:season(s)==='Summer'?3:2))
    const [hours,,available]=crops[p.crop]
    const suitable=i===4 || available.includes(seasons.indexOf(season(s)))
    if(!p.moisture || !suitable){p.health=clamp(p.health-3);return}
    p.health=clamp(p.health+1)
    p.growth=clamp(p.growth+100/hours*(0.55+p.soil/160)*(0.6+p.health/250)*(i===4?1.25:1))
    if(p.growth===100)note(s,p.crop+' ready in '+(i===4?'the greenhouse.':'bed '+(i+1)+'.'))
  })
}
export function tick(s,minutes,sleep=false) {
  if(!Number.isFinite(minutes) || minutes<=0)return
  while(minutes>0){
    const next=(Math.floor(s.minute/60)+1)*60
    const delta=next-s.minute
    if(minutes<delta && s.minute+minutes<next){s.minute+=minutes;return}
    minutes-=delta
    s.minute=next
    if(next===1440){s.minute=0;s.day++;if(s.world)s.dayRate=tuning.dayRates.findLast(([day])=>day<=s.day)[1]}
    hourly(s,sleep)
    if(s.run&&s.health<=0)return
  }
}

export function summary(s,id) {
  const p=s.plots[Number(id.replace('plot',''))]
  if(id.startsWith('plot') && p)return [p.crop?p.crop+' · '+percent(p.growth)+' grown · '+percent(p.health)+' health':'Open soil',
    'Water '+percent(p.moisture)+' · Soil '+percent(p.soil)+' · Seeds '+s.bag.seeds].join('\n')
  if(sites[id])return id==='station'?('Emergency transmitter · '+(s.event||s.day<3?bulletin(s):sites.station[1])):s.found.includes(id)?sites[id][1]:'There might still be something here.'
  switch(id){
    case 'journal':{
      let day=''
      return s.log.map(entry=>entry.replace(/^D(\d+)\s+/,(_,n)=>{
        if(day===n)return '  ·  '
        const gap=day?'\n':''
        day=n
        return gap+'Day '+day+'\n'
      })).join('\n')
    }
    case 'event':return s.warning?s.warning+'\n'+(s.ward?'The charm is humming.':inside(s)?'The house charm is waiting.':'The charm answers only from inside the cottage.'):'The road is quiet.'
    case 'bed':return 'Energy '+percent(s.energy)+(s.warning&&!s.ward?'\nThe Hollow will arrive while you sleep.':s.day===s.nextNight&&s.minute<900?'\nThe radio is set to wake you at the warning.':'')
    case 'radio':return bulletin(s)
    case 'bench':return (s.breach?'Open breach · ':'')+'Roof '+percent(s.roof)+' · Parts '+s.bag.parts+' · Bracing '+s.reinforced+'/3'
    case 'home':return [
      'Shelter '+percent(condition(s))+' · Nights held '+s.held+(s.breach?' · Open breach':''),
      'Roof '+percent(s.roof)+' · Clean '+percent(s.clean)+' · Warmth '+percent(s.warmth),
      'Water '+s.water+' / '+s.capacity+' · Battery '+percent(s.power),
      s.grid?'Lighting '+(s.lights?'on':'off')+' · Heating '+(s.heater?'on':'off'):'Outage · restore the circuit at the power unit by the porch.',
      s.plots.filter(p=>p.crop).length+' planted · '+s.plots.filter(p=>p.growth===100).length+' ready to harvest',
      s.warning || 'Quiet'
    ].join('\n')
    case 'power':return 'Battery '+percent(s.power)+' · Circuit '+percent(s.grid)+(s.solar?' · Solar fitted':'')
    case 'sink':case 'tank':return 'Water '+s.water+' / '+s.capacity+' · Hydration '+percent(s.thirst)
    case 'pantry':return 'Shelves · '+list(s.storage)+'\nCooling '+(powered(s)?'on':'off')+' · Bag '+count(s.bag)+' / '+capacity(s)
    case 'bag':case 'stove':return 'Pack '+count(s.bag)+' / '+capacity(s)+' · Fullness '+percent(s.hunger)+'\n'+list(s.bag)+(s.bag.veg?'\nProduce freshness '+percent(100-s.age/0.72):'')
    default:return 'Roof '+percent(s.roof)+' · Clean '+percent(s.clean)+' · Warmth '+percent(s.warmth)+'\nHealth '+percent(s.health)+' · Morale '+percent(s.morale)+' · Parts '+s.bag.parts
  }
}
export function actions(s,id) {
  const out=[], b=s.bag
  function add(label,detail,fn,blocked=false) {
    out.push({label,detail,disabled:!!blocked,run:()=>blocked?'Unavailable':fn() || label})
  }
  function spend(label,cost,minutes,fn,blocked=false,extra=''){
    const info=id==='bag'?[]:Object.entries(cost).map(([k,n])=>n+' '+(supplies[k] || k))
    if(minutes)info.push(minutes+' min')
    if(extra)info.push(extra)
    const source=k=>names.includes(k)?b:s
    add(label,info.join(' · '),()=>{
      for(const [k,n] of Object.entries(cost))source(k)[k]-=n
      const result=fn()
      tick(s,minutes)
      return result
    },blocked || Object.entries(cost).some(([k,n])=>source(k)[k]<n))
  }
  const lift=(k,n)=>{s[k]=clamp(s[k]+n)}
  if(sites[id]){
    const [loot,story]=sites[id]
    const first=!s.found.includes(id)
    const days=2-(s.day-(s.searched[id] || -10))
    const items=first?loot:{[Object.keys(loot)[0]]:2}
    const full=count(items)>room(s)
    add(first?'Search carefully':'Gather supplies',days>0?'Try again on day '+(s.day+days):full?'Free '+(count(items)-room(s))+' pack spaces':list(items),()=>{
      for(const [k,n] of Object.entries(items))b[k]+=n
      if(first){
        s.found.push(id);note(s,story)
        if(s.found.length===3)note(s,'Three little prints on the bedroom wall. I know the valley by heart again.')
      }
      s.searched[id]=s.day
      tick(s,25)
      return note(s,'Found '+list(items))
    },days>0 || full)
    if(id==='station')add('Collect water','Refill home reserve · 40 min',()=>{s.water=s.capacity;tick(s,40)},s.water===s.capacity)
    if(id==='station')add('Salvage a fitting','1 part · 45 min',()=>{b.parts++;tick(s,45)},!room(s))
  }
  if(id.startsWith('plot')){
    const greenhouse=id==='plot4',p=s.plots[+id.at(-1)]
    if(greenhouse && !s.greenhouse){
      spend('Restore greenhouse',{parts:3},90,()=>{s.greenhouse=true;return note(s,'A little summer through the winter.')})
      return out
    }
    if(!p.crop)for(const [name,[time,,months]] of Object.entries(crops)){
      const wrong=!greenhouse && !months.includes(seasons.indexOf(season(s)))
      spend('Plant '+name,{seeds:1},10,()=>{p.crop=name;p.health=100;p.growth=0},wrong,
        wrong?'In season from '+seasons[months[0]]:'~'+Math.round(time*(greenhouse?0.8:1))+' h')
    }
    else {
      const amount=Math.max(1,Math.round(crops[p.crop][1]*p.health/100))
      add('Harvest',p.growth<100?'Still growing':room(s)<amount+2?'Need '+(amount+2)+' pack spaces':amount+' produce'+' · 2 seeds',()=>{
        b.veg+=amount
        b.seeds+=2
        p.soil=clamp(p.soil-16)
        const crop=p.crop
        p.crop=null;p.growth=0
        lift('morale',6)
        return note(s,'Brought in the '+crop.toLowerCase()+' harvest.')
      },p.growth<100 || room(s)<amount+2)
      if(p.growth<100)add('Clear bed','Lose this crop',()=>{p.crop=null;p.growth=0})
    }
    spend('Water soil',{water:1},5,()=>{p.moisture=100},p.moisture>=100)
    spend('Enrich soil',{compost:1},10,()=>{p.soil=100;p.health=100},p.soil===100 && p.health===100)
  }
  switch(id){
    case 'event':
      if(s.event&&!s.ward){
        spend('Wake the house charm',{power:15},0,()=>{s.ward=true;return note(s,'The charm lit up at the window.')},!inside(s))
        spend('Mend the charm by hand',{parts:1},15,()=>{s.ward=true;return note(s,'The charm lit up at the window.')},!inside(s))
      }
      break
    case 'bag':case 'stove':
      if(id==='stove'){
        spend('Garden soup',{veg:2,water:1},30,()=>{lift('hunger',60);lift('thirst',25);lift('warmth',25);lift('morale',10)},false,'+60 food')
        spend('Root hash',{veg:2,power:3},20,()=>{lift('hunger',54);lift('morale',12)},false,'+54 food')
        spend('Garden salad',{veg:1},10,()=>{lift('hunger',32);lift('thirst',14)},false,'+32 food')
        spend('Skillet cakes',{flour:1,veg:1},25,()=>{lift('hunger',68);lift('morale',10)},false,'+68 food')
        spend('Winter stew',{jars:1,veg:1,water:1},40,()=>{lift('hunger',90);lift('warmth',38)},false,'+90 food')
        spend('Steep tea',{tea:1,water:1},10,()=>{lift('morale',20);lift('thirst',55);lift('warmth',15)},false,'+55 drink')
        spend('Seal preserves',{veg:2},30,()=>{b.jars++},false,'keeps indefinitely')
        if(s.found.includes('store'))spend('Bake the old loaf',{flour:1,water:1,power:4},45,()=>{lift('hunger',75);lift('morale',12)},false,'+75 food')
        else add('Missing recipe','The baker lived across the road',()=>{},true)
      }
      spend('Eat fresh produce',{veg:1},0,()=>{lift('hunger',20);lift('thirst',6)})
      spend('Open preserves',{jars:1},0,()=>{lift('hunger',48)})
      if(id==='bag')for(const k of names)if(b[k])add('Leave one · '+supplies[k],'Leave a single item',()=>{b[k]--})
      break
    case 'pantry':
      for(const k of names)for(const store of [true,false]){
        const from=store?b:s.storage,to=store?s.storage:b
        if(!from[k])continue
        add((store?'Store ':'Take ')+supplies[k],'Move one',()=>{
          if(k==='veg'){
            const dest=store?'storedAge':'age'
            s[dest]=Math.max(to.veg?s[dest]:0,s[store?'age':'storedAge'])
          }
          from[k]--;to[k]++
        },!store && !room(s))
      }
      break
    case 'power':
      if(!s.grid)add('Restore circuit','45 min · regain 20 charge',()=>{s.grid=100;s.power=20;s.lights=true;tick(s,45)})
      add(s.lights?'Switch lights off':'Light the rooms','1.5 charge per hour',()=>{s.lights=!s.lights},!powered(s))
      add(s.heater?'Stop heating':'Heat the house','2 charge per hour',()=>{s.heater=!s.heater},!powered(s))
      add('Wind backup cell','30 min · 20 charge',()=>{lift('power',20);tick(s,30)},!s.grid || s.power===100)
      if(!s.solar)spend('Expand solar array',{parts:6},90,()=>{s.solar=true;return note(s,'Even on grey days the cells are filling.')})
      break
    case 'tank':case 'sink':
      spend('Drink',{water:1},0,()=>{lift('thirst',55)},s.thirst===100,'+55 drink')
      if(id==='tank' && s.capacity===12)spend('Fit second collector',{parts:4},60,()=>{s.capacity=24})
      if(id==='sink')spend('Wash floors',{water:1},30,()=>{s.clean=100;lift('morale',8)},s.clean===100)
      break
    case 'bench':
      if(s.breach)spend('Seal the breach',{parts:1},45,()=>{s.breach=false;lift('roof',35);lift('grid',18);return note(s,'I sealed the split above the quilt. The room is dry again.')})
      if(s.reinforced<3)spend('Strengthen the charm',{parts:2},60,()=>{s.reinforced++;return note(s,'Another brass leaf on the house charm.')})
      spend('Patch roof',{parts:1},45,()=>{lift('roof',35)},s.roof===100,'+35 condition')
      if(!s.satchel)spend('Restore old satchel',{parts:3},40,()=>{s.satchel=true},false,'14 extra spaces')
      for(const [name,color] of Object.entries({Sage:'#788776',Clay:'#a96952',Linen:'#ceb996',Lake:'#517386'}))
        add('Paint · '+name,'30 min',()=>{s.paint=color;tick(s,30)},s.paint===color)
      if(b.flowers)spend('Arrange flowers',{flowers:1},10,()=>{lift('morale',30)})
      break
    case 'radio':add(s.radio?'Tune out':'Find a melody','1 charge per hour',()=>{s.radio=!s.radio},!powered(s));break
    case 'bed':
      add(s.day===s.nextNight&&s.minute<900?'Rest until the broadcast':'Sleep until morning',s.day===s.nextNight&&s.minute<900?'Wake at 15:00':'Wake at 07:00',()=>{
        if(s.day===s.nextNight&&s.minute<900){
          tick(s,900-s.minute,true)
          return 'The radio crackles beside the bed.'
        }
        tick(s,(420-s.minute+1440)%1440 || 1440,true)
        return note(s,'Morning. '+s.weather+' over the valley.')
      })
      add('Nap','2 hours',()=>{tick(s,120,true)})
      break
    case 'sofa':
      add('Sit with Pip',s.pipDay===s.day?'Curled up asleep':'20 min · lift spirits',()=>{
        tick(s,20);s.pipDay=s.day;lift('morale',14)
        return note(s,'Pip rested one paw on my wrist. The whole house went quiet.')
      },s.pipDay===s.day)
      add('Read a chapter','1 hour · lift spirits',()=>{tick(s,60);lift('morale',16);lift('energy',10)})
      add('Watch the sky','3 hours',()=>{tick(s,180);lift('morale',8)})
      break
    case 'journal':
      add('Record the day','Keep a line about this hour',()=>note(s,s.weather+' at '+Math.floor(s.minute/60)+':00. '+(inside(s)?'Under my own roof.':'A little further from the door.')))
      break
  }
  return out
}

const slot='still-home.v1'
const validPercent=n=>Number.isFinite(n) && n>=0 && n<=100
const validItem=n=>Number.isSafeInteger(n) && n>=0
function validRun(r,day){
  if(!r || !Number.isFinite(r.yaw) || !['','water','food','part'].includes(r.carry))return false
  if(!['dead','lamp','delivered','fetched','traded','fixed','failed','canister'].every(k=>typeof r[k]==='boolean'))return false
  if(!validItem(r.beat)||!validItem(r.broadcast))return false
  const f=r.foe,a=r.action
  if(!f || typeof f.active!=='boolean' || ![f.x,f.z,f.yaw,f.hp,f.hit,f.attack,f.speed,f.down].every(Number.isFinite))return false
  if(![-1,0,1].includes(f.turn??0))return false
  if(a===null)return !r.dead
  if(!a || !['interact','pickup','eat','drink','sleep','sit','attack','stagger','death'].includes(a.kind))return false
  if(typeof a.id!=='string'||!Number.isFinite(a.duration)||a.duration<=0||!Number.isFinite(a.t)||a.t<0||a.t>a.duration)return false
  if(['sit','sleep'].includes(a.kind)&&(!Number.isFinite(a.start)||Math.abs(a.start-(day-1)*1440)>1440||
    !Number.isFinite(a.until)||a.until<0||a.until>1440))return false
  return r.dead===(a.kind==='death')
}
function decode(raw) {
  try {
    const s=JSON.parse(raw)
    if(!s || ![1,2].includes(s.version) || !validItem(s.day) || !s.day || !Number.isFinite(s.minute) || s.minute<0 || s.minute>=1440)return null
    if(s.version===2&&(!s.world||!s.progress||!Array.isArray(s.builds)||!Array.isArray(s.face)||!s.run||!Number.isFinite(s.stamina)))return null
    if(s.world){
      if(s.world!==2||!s.face.every(v=>[-1,0,1].includes(v))||s.face.length!==2)return null
      if(s.builds.some(p=>!p||!Object.hasOwn(tuning.pieces,p.kind)||![p.x,p.z,p.rotation,p.hp].every(Number.isFinite)))return null
      if(s.drops&&(!Array.isArray(s.drops)||s.drops.some(d=>!d||!['food','water','wood','part'].includes(d.item))))return null
      if(s.convoy&&(typeof s.convoy!=='object'||Object.entries(s.convoy).some(([day,n])=>!/^([1-9]|[12][0-9]|30)$/.test(day)||![-1,1,2].includes(n))))return null
      if(s.convoy?.[s.day]===1&&!Number.isFinite(s.rescueUntil))return null
      if(!validPickup(s.pickup)||s.pickup?.inside&&s.haul)return null
      if(s.north&&Object.entries(s.north).some(([id,r])=>!/^N0[1-5]$/.test(id)||!r||![-1,1,2,3].includes(r.stage)||![r.day,r.deadline,r.wins].every(Number.isFinite)))return null
      const h=s.haul
      if(h&&(!['F01','F02'].includes(h.id)||!['walk','wait','drive','arrived'].includes(h.phase)))return null
      if(h&&['drive','arrived'].includes(h.phase)&&(!Number.isInteger(h.car)||h.car<0||h.car>5||
        ![h.x,h.speed,h.remaining].every(Number.isFinite)||h.x<22.5||h.x>(h.id==='F01'?38.5:54.5)))return null
      if(s.work&&!tuning.missions.some(m=>m.id===s.work.id))return null
      if(s.task&&(!Number.isFinite(s.task.duration)||!Number.isFinite(s.task.t)))return null
      if(Object.values(s.progress).some(n=>![-1,0,1,2,3].includes(n)))return null
    }
    const baseline=fresh()
    // Preserve existing saves from before the thirty-day slice.
    if(!Object.hasOwn(s,'seen')){
      Object.assign(s,{seen:s.found?.filter(k=>buildings.some(b=>b.id===k))||[],nextNight:Math.max(2,s.day+1),ward:false,breach:false,held:0,reinforced:0,event:null,warning:''})
      s.settings={...baseline.settings,...s.settings}
    }
    for(const key in baseline){
      if(key==='event')continue // nullable string, validated below
      if(typeof s[key]!==typeof baseline[key] || (typeof baseline[key]==='number' && !Number.isFinite(s[key])))return null
      if(Array.isArray(baseline[key]) && !Array.isArray(s[key]))return null
    }
    if(!s.searched || !s.settings || !Number.isFinite(s.settings.length) || s.settings.length<=0)return null
    if(!['Clear','Overcast','Fog','Rain','Storm','Snow'].includes(s.weather))return null
    if(!s.found.every(k=>Object.hasOwn(sites,k)) || !s.log.every(k=>typeof k==='string'))return null
    if(s.event!==null && s.event!=='hollow')return null
    if(Object.hasOwn(s,'run')&&!validRun(s.run,s.day))return null
    if(!names.every(k=>validItem(s.bag[k]) && validItem(s.storage[k])))return null
    for(const plot of s.plots)if(plot?.crop==='Sunflower')plot.crop='Kale'
    if(s.plots.length!==5 || !s.plots.every(p=>(p.crop===null || Object.hasOwn(crops,p.crop)) &&
      [p.health,p.soil,p.moisture,p.growth].every(validPercent)))return null
    if(!s.placed.every(p=>p && Number.isFinite(p.x) && Number.isFinite(p.z)))return null
    return s
  } catch {return null}
}
export function save(s) {
  try {
    const raw=JSON.stringify(s)
    if(!decode(raw))return false
    const last=localStorage.getItem(slot)
    if(decode(last))localStorage.setItem(slot+'.backup',last)
    localStorage.setItem(slot,raw)
    return true
  } catch {return false}
}
export function load(){
  try {
    const primary=decode(localStorage.getItem(slot))
    if(primary)return primary
    const backup=decode(localStorage.getItem(slot+'.backup'))
    if(backup)Object.defineProperty(backup,'recovered',{value:true})
    return backup
  } catch {return null}
}


// Manual snapshots are separate from the rolling primary and recovery slots.
export function checkpoint(index,state){
 if(![1,2,3].includes(index))return null
 try{
  const key=slot+'.checkpoint.'+index
  if(state){
   const raw=JSON.stringify(state)
   if(!decode(raw))return null
   localStorage.setItem(key,raw)
  }
  return decode(localStorage.getItem(key))
 }catch{return null}
}
