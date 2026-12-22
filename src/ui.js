import {portions} from './survival.js'
import {season} from './sim.js'
import {areas,names,cell} from './grid.js'
// Keyboard, mouse and touch share one list of actions.
export const belt=[
 ['l','Lamp','M4 7h16v3l-4 3v9H8v-9l-4-3Z M12 2v2M5 2l2 2M19 2l-2 2M10 16h4'],
 [' ','Strike','M4 21 16 9 15 5 18 2 22 6 19 9 16 9 M6 16l3 3'],
 ['f','Guard','M12 2 3 6v6q2 7 9 10 7-3 9-10V6z M12 5v13'],
 ['h','Bag','M8 6V3h8v3 M4 19V9q0-3 4-3h8q4 0 4 3v10q0 2-2 2H6q-2 0-2-2 M7 20v-7h10v7 M10 15h4'],
 ['j','Routes','M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3z M9 2v17 M15 5v17']
]
const marks=['M12 21 3 12Q-1 1 9 4l3 3 3-3q10-3 6 8Z','M5 2v7q4 5 8 0V2 M9 2v19 M19 21V2l-3 10h3','M12 2Q5 11 5 15a7 7 0 0 0 14 0q0-4-7-13Z','M14 2 4 14h7l-1 8 10-13h-7Z','M12 2a10 10 0 1 0 .01 0 M7 14q5 7 10 0 M8 9h1 M15 9h1']
const glyph=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const labels={health:'Health',hunger:'Fullness',thirst:'Water',energy:'Energy',morale:'Morale'}
export function clock(s){
 const m=Math.floor(s.minute)
 return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
export function hud(act,hold){
 const box=document.createElement('section')
 box.id='hud';document.body.append(box)
 box.innerHTML='<header></header><footer><div id="stats"></div><nav id="belt"></nav><aside></aside></footer>'
 const header=box.querySelector('header'),stats=box.querySelector('#stats')
 const bar=box.querySelector('aside')
 const slots=box.querySelector('nav')
 const controls=[['a','Left','M20 12H4L11 5M4 12l7 7'],['w','Drive','M12 21V3L5 10M12 3l7 7'],[' ','Brake','M5 4h14v16H5z'],['s','Reverse','M12 3v18l7-7M12 21l-7-7'],['d','Right','M4 12h16l-7-7M20 12l-7 7']]
 let inCab
 function showBelt(cab){
 slots.replaceChildren()
 for(const [i,[key,title,d]] of (cab?controls:belt).entries()){
  const hint=cab?key===' '?'Space':key.toUpperCase():i+1
  const button=document.createElement('button')
  button.title=title+' ('+hint+')'
  button.setAttribute('aria-label',title)
  button.innerHTML='<small>'+hint+'</small>'+glyph(d)+'<span>'+title+'</span>'
  if(cab){
   button.style.touchAction='none'
   button.onpointerdown=e=>{e.preventDefault();button.setPointerCapture(e.pointerId);hold(key,true)}
   button.onlostpointercapture=button.onpointercancel=button.onpointerup=()=>hold(key,false)
  }else button.onclick=()=>{act(key);button.blur()}
  slots.append(button)
 }
 }
 bar.innerHTML='<button aria-label="Pause" title="Pause (Esc)">'+glyph('M6 4h4v16H6z M14 4h4v16h-4z')+'</button>'
 bar.firstChild.onclick=()=>act('escape')
 const meters=Object.keys(labels).map((name,i)=>{
  const row=document.createElement('div')
  row.setAttribute('role','meter');row.setAttribute('aria-label',labels[name]);row.setAttribute('aria-valuemin','0');row.setAttribute('aria-valuemax','100')
  row.innerHTML=glyph(marks[i])+'<span>'+labels[name]+'</span><i></i><strong></strong>'
  stats.append(row)
  return {name,row,value:row.lastChild,bar:row.querySelector('i')}
 })
 const sun=glyph('M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5L20 20M20 4l-1.5 1.5M5.5 18.5L4 20')
 const moon=glyph('M14 2a10 10 0 1 0 8 12A10 10 0 0 1 14 2Z')
 const pin=glyph('M12 22Q4 13 4 9a8 8 0 1 1 16 0q0 4-8 13ZM9 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0')
 let width,height,lastLamp,stamp
 return (s,canvas)=>{
  if(box.hidden!==!!s.screen)box.hidden=!!s.screen
  if(s.screen)return
  if(inCab!==!!s.pickup?.inside){inCab=!!s.pickup?.inside;showBelt(inCab);lastLamp=null}
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w!==width||h!==height){
   width=w;height=h;box.style.width=w+'px';box.style.height=h+'px'
  }
  const area=cell(s.x,s.z)?.id
  const cargo=s.run.canister?'Can '+portions(s.run)+'/3':s.run.carry||''
  const danger=!s.run.fixed&&s.minute>=1080&&s.minute<1200
  const watch=danger?'Brace by 20:00 · '+Math.ceil(1200-s.minute)+' min':''
  const alert=s.wound?s.wound+' · '+(s.treated?'bound':'injured'):s.warning||watch
  const key=[Math.floor(s.minute),s.day,s.weather,area,cargo,alert].join('/')
  if(stamp!==key){
   stamp=key
   header.innerHTML='<strong>'+(s.minute<360||s.minute>=1170?moon:sun)+clock(s)+'</strong><span>Day '+Math.min(30,s.day)+' · '+season(s)+'<br>'+s.weather+'</span><em>'+pin+(names[areas.indexOf(area)]||'')+(cargo?' · '+cargo:'')+'</em><b>'+alert+'</b>'
  }
  if(!inCab&&lastLamp!==!!s.run.lamp){
   lastLamp=!!s.run.lamp
   slots.firstChild.classList.toggle('lit',lastLamp)
   slots.firstChild.setAttribute('aria-pressed',String(lastLamp))
  }
  for(const meter of meters){
   const {row,name,value,bar}=meter,n=Math.ceil(s[name])
   if(n===meter.prev)continue
   meter.prev=n
   row.classList.toggle('critical',n<15)
   row.title=labels[name]+' '+n
   row.setAttribute('aria-valuenow',String(n))
   row.classList.toggle('low',n<15)
   bar.style.setProperty('--n',n+'%')
   value.textContent=n
  }
 }
}
