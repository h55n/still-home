import {tuning as t} from './config/tuning.ts'
import {clock} from './ui.js'
import {message} from './missions.js'
export function ending(s){
 if(s.run.dead)return 'The house fell silent.'
 const evidence=['M22','M23','M25'].filter(id=>s.progress[id]===3).length
 if(s.progress.M24===3&&evidence>=2&&s.call==='pass'&&s.outsideKey)return 'They took the upper road. We told them the train was cancelled.'
 if(s.call==='local'&&s.outsideKey&&s.made&&(s.ira||s.nell))return 'They stayed at Wren. We left the door open.'
 return 'No shared route held. One light stayed on.'
}
export function daylight(s,dt,oldDay,oldMinute,previous){
 const time=s.opening??31
 if(time<=30){
  s.opening=time+dt
  for(const [at,line] of [[3,'The tap knocks twice.'],[8,'E · Turn the shortwave dial'],[20,'Vale Oil · East along the road']]){
   if(time<at&&s.opening>=at&&!s.progress.M01)message(s,line)
  }
 }
 if(s.day===8&&(oldDay<8||oldMinute<540)&&s.minute>=540&&s.minute<720){s.visitor=true;message(s,'Ira knocks at the west fence.')}
 if(s.day===8&&s.minute>=720&&s.visitor){s.visitor=false;s.linen=true}
 if(s.run.dead){
  if(s.run.action.t>=s.run.action.duration)s.screen='death'
  return
 }
 const slept=previous?.kind==='sleep'
 const dawn=oldDay===s.day&&oldMinute<420&&s.minute>=420||oldDay!==s.day&&s.minute>=420
 if(dawn)s.dawnPending=true
 if(s.dawnPending&&(!slept||!s.run.action)){
  s.dawnPending=false
  if(s.day>30){
   s.screen='ending';s.outcome=ending(s);s.endTime=0
  }else s.screen='summary'
 }
}
const labels={journal:'Journal',stock:'Household',summary:'Before dawn',back:'Since you left',pause:'Paused',recovered:'Recovered',death:'The house fell silent.'}
function rows(s){
 const cue=t.calendar[Math.min(29,s.day-1)].cue
 const guests=[s.ira&&'Ira',s.nell&&'Nell'].filter(Boolean).join(' and ')||'No guests'
 switch(s.screen){
 case 'journal':return s.log
 case 'stock':return ['Cistern · '+s.water+' / '+s.capacity,'Produce · '+s.bag.veg+' carried, '+s.storage.veg+' stored','Fuel · '+s.fuel+' h · Planks '+s.wood,'Fittings · '+s.bag.parts+' · Bandages '+s.bandages,guests,'Roof · '+Math.round(s.roof)+'%'+(s.breach?' · split':'')]
 case 'pause':return ['Day '+s.day+' · '+clock(s),'J  Journal     H  Household     K  Save']
 case 'death':return ['Day '+s.day+' · '+clock(s),s.wound||s.damage||'Exposure']
 case 'recovered':return ['Backup restored · Day '+s.day+' · '+clock(s),'The latest slot could not be read.']
 case 'summary':return [s.breach?'Window open':'All openings intact','Water · '+s.water+' portions','Spoiled · '+(s.lost||0),guests+' · Lamp at '+(s.hook||'kitchen'),cue]
 default:return [s.run.fixed?'Bed · after 18:00':'Roof brace · before 20:00',s.breach?'Broken · '+(s.damage||'window'):'Shelter intact','Spoiled · '+(s.lost||0),s.visitor?'Ira is at the west fence':guests,cue]
 }
}
export function overlays(enter){
 const panel=document.createElement('div');document.body.append(panel);panel.id='overlay'
 panel.onclick=()=>enter('enter')
 let cache=''
 return (s,canvas)=>{
  const mode=s.screen||'',beat=Math.floor((s.endTime||0)/4)
  const key=mode+beat+s.day
  panel.style.width=canvas.clientWidth+'px';panel.style.height=canvas.clientHeight+'px'
  panel.hidden=!mode
  if(key===cache)return
  cache=key;panel.replaceChildren()
  if(!mode)return
  if(mode==='opening'){
   panel.innerHTML='<button class="title">Still Home <small>·　Enter to come in</small></button>'
  }else if(mode==='ending'){
   const lines=[s.outcome,(s.breach?'The rain came through.':'The brace held.')+(s.made?' The spare bed is made.':''),((s.ira?'Ira stayed. ':'')+(s.nell?'Nell stayed.':'')||'I ate alone.')+(s.missed?' I left '+s.missed+' waiting.':'')]
   const line=document.createElement('h2');line.textContent=lines[beat]||'';panel.append(line)
  }else{
   const card=document.createElement('article')
   const h=document.createElement('h2');h.textContent=labels[mode];card.append(h)
   const body=document.createElement('div')
   for(const line of rows(s)){const p=document.createElement('p');p.textContent=line;body.append(p)}
   card.append(body)
   const btn=document.createElement('button');btn.textContent=mode==='death'?'Enter · Begin again':mode==='summary'?'Enter · Wake':'Enter · Return'
   card.append(btn);panel.append(card)
  }
 }
}
