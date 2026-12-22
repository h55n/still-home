import {objective,callWindow,act,score,departure,calls,benefit} from './convoy.js'
import {expeditions,nextStop,expeditionStage} from './outlands.js'
import {checkpoint} from './sim.js'
import {freight} from './freight.js'
import {tuning as t} from './config/tuning.ts'
import {clock} from './ui.js'
import {message,jobs,eligible,nextAt} from './missions.js'
import {areas,names} from './grid.js'
export function ending(s){
 if(s.run.dead)return 'The house fell silent.'
 if(departure(s))return departure(s)
 const evidence=['M22','M23','M25'].filter(id=>s.progress[id]===3).length
 if(s.progress.M28===3&&s.progress.M24===3&&evidence>=2&&s.call==='pass'&&s.outsideKey)return 'They took the upper road. We told them the train was cancelled.'
 if(s.progress.M28===3&&s.call==='local'&&s.outsideKey&&s.made&&(s.ira||s.nell))return 'They stayed at Wren. We left the door open.'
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
const labels={journal:'Field journal',stock:'Household',summary:'Before dawn',back:'Since you left',pause:'Paused',recovered:'Recovered',death:'The house fell silent.'}
function rows(s){
 const cue=t.calendar[Math.min(29,s.day-1)].cue
 const guests=[s.ira&&'Ira',s.nell&&'Nell'].filter(Boolean).join(' and ')||'No guests'
 switch(s.screen){
 case 'journal':return []
 case 'stock':return ['Seeds · '+s.bag.seeds+'   /   Compost · '+s.bag.compost,'Flour · '+s.bag.flour+'   /   Jars · '+s.bag.jars+'   /   Tea · '+s.bag.tea,'Cistern · '+s.water+' / '+s.capacity,'Produce · '+s.bag.veg+' carried, '+s.storage.veg+' stored','Fuel · '+s.fuel+' h · Planks '+s.wood,'Fittings · '+s.bag.parts+' · Bandages '+s.bandages,guests,'Roof · '+Math.round(s.roof)+'%'+(s.breach?' · split':'')]
 case 'pause':return ['C · Follow or act on today’s convoy call','M map · Select a stop to walk there.','C follows the daily rescue call. Click to walk. E uses the object in front of you.','WASD move · Shift run · L lamp','Q carry · B build · Tab choose · R rotate','[ ] turn view · Wheel zoom','Space strike · F block · V shove · T throw','J routes · H supplies · K save']
 case 'death':return ['Day '+s.day+' · '+clock(s),s.wound||s.damage||'Exposure']
 case 'recovered':return ['Backup restored · Day '+s.day+' · '+clock(s),'The latest slot could not be read.']
 case 'summary':return [calls[s.day-2]?.title+(s.convoy?.[s.day-1]===2?' · completed':' · missed'),'Today · '+calls[s.day-1]?.title,s.breach?'Window open':'All openings intact','Water · '+s.water+' portions','Spoiled · '+(s.lost||0),guests+' · Lamp at '+(s.hook||'kitchen'),cue]
 default:return [s.run.fixed?'Bed · after 18:00':'Roof brace · before 20:00',s.breach?'Broken · '+(s.damage||'window'):'Shelter intact','Spoiled · '+(s.lost||0),s.visitor?'Ira is at the west fence':guests,cue]
 }
}
function snapshots(body,s,loadSnapshot){
 const holder=document.createElement('section')
 holder.className='snapshots'
 holder.onclick=e=>e.stopPropagation()
 const draw=()=>{
  holder.replaceChildren()
  const heading=document.createElement('strong')
  heading.textContent='Checkpoints · This browser';holder.append(heading)
  for(const i of [1,2,3]){
   const saved=checkpoint(i),row=document.createElement('section')
   const label=document.createElement('span')
   label.textContent=i+'   /   '+(saved?'Day '+saved.day+' · '+clock(saved):'Empty')
   row.append(label)
   function add(title,confirm,perform){
    const btn=document.createElement('button')
    btn.textContent=title
    btn.setAttribute('aria-label',title+' checkpoint '+i)
    btn.onclick=()=>{
     if(confirm&&btn.textContent===title){btn.textContent='Confirm';return}
     perform()
    }
    row.append(btn)
   }
   if(s.screen==='pause')add('Save',!!saved,()=>{
    if(checkpoint(i,s))draw()
    else label.textContent='Storage full'
   })
   if(saved)add('Load',true,()=>loadSnapshot(saved))
   holder.append(row)
  }
 }
 draw();body.append(holder)
}
const textPreference='still-home.large-text'
function textSwitch(parent){
 const button=document.createElement('button')
 button.className='text-switch'
 button.setAttribute('aria-label','Large text')
 function paint(){
  const enabled=document.documentElement.classList.contains('large-text')
  button.setAttribute('aria-pressed',String(enabled))
  button.innerHTML='<span>Large text</span><b>'+(enabled?'On':'Off')+'</b>'
 }
 button.onclick=e=>{
  e.stopPropagation()
  const enabled=document.documentElement.classList.toggle('large-text')
  try{localStorage.setItem(textPreference,enabled?'1':'0')}catch{}
  paint()
 }
 paint();parent.append(button)
}
function routeSeal(m,stage,disabled){
 const truck='M2 6H14V16H2Z M14 10H18L22 14V16H14 M6 15a2 2 0 1 0 .01 0M18 15a2 2 0 1 0 .01 0'
 const north='M12 2L4 18L12 14L20 18Z M12 14V7'
 const pin='M12 21Q5 13 5 9a7 7 0 1 1 14 0Q19 13 12 21ZM10 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0'
 const ink=disabled?'M6 6L18 18M6 18L18 6':m.id[0]==='F'?truck:m.id[0]==='N'?north:pin
 const badge=document.createElement('i')
 badge.className='seal';badge.setAttribute('aria-hidden','true')
 badge.innerHTML='<svg viewBox="-6 -6 36 36"><circle cx="12" cy="12" r="16" stroke-opacity=".28"/><circle cx="12" cy="12" r="16" transform="rotate(-90 12 12)" pathLength="3" stroke-dasharray="'+stage+' 3"/><path d="'+ink+'"/></svg>'
 return badge
}
export function overlays(enter,guide,loadSnapshot){
 try{document.documentElement.classList.toggle('large-text',localStorage.getItem(textPreference)==='1')}catch{}
 const panel=document.createElement('div');document.body.append(panel);panel.id='overlay'
 panel.onclick=()=>enter('enter')
 let cache='',width,height
 return (s,canvas)=>{
  const mode=s.screen||'',beat=Math.floor((s.endTime||0)/4)
  const key=mode+beat+s.day
  if(panel.hidden!==!mode)panel.hidden=!mode
  if(mode&&(width!==canvas.clientWidth||height!==canvas.clientHeight)){
   width=canvas.clientWidth;height=canvas.clientHeight
   panel.style.width=width+'px';panel.style.height=height+'px'
  }
  if(key===cache)return
  cache=key;panel.replaceChildren()
  if(!mode)return
  if(mode==='opening'){
   panel.innerHTML='<div class="welcome"><div class="vale"><svg viewBox="0 0 68 30" aria-hidden="true"><path d="M1 27h66M4 24l7-11 7 11H4l7-17 7 17M11 21v6M21 17l12-10 12 10M24 15v12M42 15v12M31 27v-8h4v8M46 23l8-17 8 17H46l8-11 8 11M54 21v6M20 8l8-6 5 3 6-3 7 6"/></svg> ALDER VALE</div><h1>STILL<br>HOME</h1><p>The grid fell. One convoy leaves in 30 days.</p><button type="button">New game <kbd>Enter</kbd></button><button class="how" aria-expanded="false">How to play</button><div class="tips" hidden>C follows the daily rescue call. Click to walk. Click a prompt or press E to act. Use 1–5 for the belt. M opens the map. Choose Routes for stories, freight and northern expeditions.</div></div>'
   const welcome=panel.querySelector('.welcome')
   textSwitch(welcome)
   panel.querySelector('.how').onclick=e=>{e.stopPropagation();const tips=panel.querySelector('.tips');tips.hidden=!tips.hidden;e.currentTarget.setAttribute('aria-expanded',String(!tips.hidden))}
  }else if(mode==='ending'){
   const lines=[s.outcome,(s.breach?'The rain came through.':'The brace held.')+(s.made?' The spare bed is made.':''),((s.ira?'Ira stayed. ':'')+(s.nell?'Nell stayed.':'')||'I ate alone.')+(s.missed?' I left '+s.missed+' waiting.':'')]
   const line=document.createElement('h2');line.textContent=lines[beat]||'';panel.append(line)
  }else{
   const card=document.createElement('article')
   card.dataset.screen=mode
   const h=document.createElement('h2');h.textContent=labels[mode];card.append(h)
   const body=document.createElement('div')
   if(mode==='journal'){
    card.className='field'
    const tally=document.createElement('small')
    tally.textContent='Day '+s.day+'   /   '+clock(s)+'     ·     '+jobs.filter(m=>s.progress[m.id]===3).length+' of '+jobs.length+' stories complete'
    card.append(tally)
    const tabs=document.createElement('nav')
    tabs.className='pages';tabs.setAttribute('aria-label','Journal sections');card.append(tabs)
    const choices=jobs.filter(m=>eligible(s,m)).sort((a,b)=>(s.progress[b.id]||0)-(s.progress[a.id]||0)||a.days[1]-b.days[1])
    function route(m,title,task,info,disabled){
     const button=document.createElement('button')
     button.className='route';button.disabled=!!disabled
     const stage=m.id[0]==='N'?Math.max(0,expeditionStage(s,m)):Math.max(0,s.progress[m.id]||0)
     button.append(routeSeal(m,stage,disabled))
     for(const [tag,text] of [['strong',title],['span',task],['small',info]]){
      const row=document.createElement(tag);row.textContent=text;button.append(row)
     }
     button.onclick=e=>{e.stopPropagation();enter('enter');guide(m)}
     body.append(button)
    }
    const note=text=>{const p=document.createElement('p');p.textContent=text;body.append(p)}
    function show(i){
     body.replaceChildren();body.scrollTop=0
     ;[...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
     if(i===0){
      for(const m of choices){
       const c=nextAt(s,m),stage=s.progress[m.id]||0
       route(m,m.title+'   ·   '+(stage+1)+'/3',names[areas.indexOf(c.id)]+' / '+(c.name||'dropped can')+' — '+m.steps[stage],
        'Through day '+m.days[1]+(m.id==='M28'?'':' · 20:00')+'   /   '+m.problem)
      }
      if(!choices.length)note('No open calls. Check the radio tomorrow.')
     }else if(i===1){
      note('Board at Wren’s gate with E. Hold W to drive and S to brake. Unload with E below 13 km/h.')
      note('For free driving, open M and select Pickup at Vale Oil.')
      for(const job of freight){
       const status=s.dispatch?.[job.id],closed=status?.day===s.day
       route(job,job.title+' · '+job.town,job.cost+' → '+job.reward,
        closed?(status.ok?'Delivered today':'Failed today'):'Time limit '+job.limit+' s'+(s.bag[job.item]?'':' · Missing cargo'),closed)
      }
     }else if(i===2){
      for(const m of expeditions){
       const n=expeditionStage(s,m),stop=nextStop(s,m)
       const time=n>0?s.north[m.id].deadline-s.minute:m.window
       route(m,m.title+' · '+m.reward,stop?names[areas.indexOf(stop.id)]+' / '+stop.name+' · '+m.steps[n]:n===3?'Complete today':'Return tomorrow',
        m.problem+(stop&&time?' · '+Math.ceil(time)+' min':' · Closes at 20:00'),!stop)
      }
     }else if(i===4){
      const o=objective(s),{crew,links,repairs}=score(s)
      note('The grid is down. The Hollow hunt by sound. A convoy will attempt the eastern pass on day 30.')
      note('To get through, escort one survivor, restore two links and complete three salvage or repair calls. Light the flare on day 30.')
      note('Rescued '+crew+' / 1　 Links '+links+' / 2　 Repairs '+repairs+' / 3')
      if(o)route({id:'evac'},o.m.title,o.verb+' · '+(o.cost||'C to guide'),o.m.steps[1]+' · '+benefit[o.m.kind]+' · '+callWindow(s,o.m)+' min after pickup',false)
      for(const m of calls)note('Day '+m.day+'　'+m.title+' · '+(s.convoy?.[m.day]===2?'Done':m.day<s.day||s.convoy?.[m.day]===-1?'Missed':benefit[m.kind]))
     }else{
      for(const entry of s.log)note(entry)
      for(const m of jobs)if(s.progress[m.id]===-1)note(m.title+' · '+m.failure)
      if(!body.childElementCount)note('The first call is waiting at Wren.')
     }
    }
    ;['Routes','Freight','North','Log','Convoy'].forEach((text,i)=>{
     const btn=document.createElement('button')
     btn.textContent=text;btn.onclick=e=>{e.stopPropagation();show(i)};tabs.append(btn)
    })
    show(0)
    body.onclick=e=>e.stopPropagation()
   }
   if(['pause','back','death'].includes(mode)){
    card.className='field'
    if(mode==='pause')textSwitch(body)
    snapshots(body,s,loadSnapshot)
   }
   if(!card.className)card.className='field report'
   for(const line of rows(s)){const p=document.createElement('p');p.textContent=line;body.append(p)}
   card.append(body)
   const btn=document.createElement('button');btn.textContent=mode==='death'?'Enter · Begin again':mode==='summary'?'Enter · Wake':'Enter · Return'
   card.append(btn);panel.append(card)
  }
 }
}
