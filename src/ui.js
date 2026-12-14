import {hint} from './survival.js'
export function display(){
 const root=document.querySelector('#ui')
 root.innerHTML='<aside></aside><footer></footer><output></output><div id="fade"></div><strong></strong>'
 const [hands,context,caption,fade,status]=root.children
 let timeout,last,until=0
 function notice(message,ms=4000){
  caption.textContent=message;clearTimeout(timeout)
  timeout=setTimeout(()=>caption.textContent='',ms)
 }
 function update(s,p,paused){
  const r=s.run,a=r.action
  hands.textContent=[r.lamp?'Torch':'',r.canister?'Water can':({water:'Bottle',food:'Ration',part:'Fitting'})[r.carry]].filter(Boolean).join('   /   ')
  const verb=p&&hint(s,p.id),trade=p?.id==='radio'&&hint(s,'trade'),use=hint(s,'use')
  const prompt=[verb&&'E   '+verb,trade&&'R   '+trade,use&&'Q   '+use].filter(Boolean).join('      ')
  if(prompt!==last){last=prompt;until=performance.now()+3600}
  context.textContent=performance.now()<until?prompt:''
  if(r.dead||paused||a?.kind==='sleep')hands.textContent=context.textContent=''
  status.textContent=paused?'Paused   /   Esc to return':r.dead&&a.t>=2?'The house fell silent.     Enter to start again':''
  fade.style.opacity=paused?.58:r.dead?.68*Math.min(1,a.t/2):a?.kind==='sleep'?Math.max(0,1-Math.abs(a.t-7.8)/.58):0
 }
 return {notice,update}
}
