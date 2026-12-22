import {areas,names,cells,cell,routeTo,regions} from './grid.js'
import {occupies} from './roam.js'

const width=80,north=-14,height=56,scale=20
const districts=[...areas].map((id,i)=>{
 const sites=[...cells.values()].filter(c=>c.id===id&&(c.name||c.tile==='d'||c.id==='G'&&c.tile==='p'))
 const priority=['d','water pump','parts crate','shortwave','exchange tray','workbench','cistern','bed','stove','sink']
 const rank=c=>priority.indexOf(c.name||c.tile)+1||99
 return {id,label:names[i],sites:sites.sort((a,b)=>rank(a)-rank(b)),...regions[id]}
})
const atlasStyle=`
#vale-mini,#vale-atlas{position:absolute;box-sizing:border-box;color:#edf6f0;font:500 clamp(13px,1vw,17px) Plex,sans-serif}
#vale-mini{z-index:4;top:calc((100vh - var(--vh))/2 + var(--vh)*.018);right:calc((100vw - var(--vw))/2 + var(--vw)*.0125);width:clamp(74px,calc(var(--vw)*.112),186px);border:2px solid #42615c;padding:0;background:#0b1c20f2;box-shadow:0 2px 7px #0006}
#vale-mini:hover,#vale-mini:focus-visible{border-color:#ebc881}
#vale-mini canvas{width:100%;aspect-ratio:1.44}
#vale-mini span{display:flex;justify-content:space-between;padding:.18em .44em;font-size:.92em}
#vale-mini b{color:#edc17c}
#vale-atlas{position:fixed;inset:0;z-index:9;display:grid;place-items:center;background:#030c10db;cursor:auto}
#vale-atlas[hidden],#vale-mini[hidden]{display:none}
#vale-atlas .book{width:min(96vw,139vh,1560px);background:#101e22;box-shadow:0 6px 40px #030a0aa8;border:1px solid #46615d}
#vale-atlas .map-head,#vale-atlas .legend{display:flex;align-items:center;gap:1.1em;padding:.65em 1.05em}
#vale-atlas h2{margin:0;font:normal 1.55em Georgia,serif;letter-spacing:.05em}
#vale-atlas .map-head span{color:#acc3bd;font-size:.9em}
#vale-atlas button{background:none;border:0;padding:.45em;cursor:pointer}
#vale-atlas button:focus-visible{outline:2px solid #f8ca74;outline-offset:-2px}
#vale-atlas .map-close{margin-left:auto;color:#ffcf83}
#vale-atlas .sheet{display:flex;align-items:stretch}
#vale-atlas .chart{position:relative;width:79%;aspect-ratio:80/56;overflow:hidden}
#vale-atlas canvas{width:100%;height:100%;position:absolute;inset:0}
#vale-atlas .district{position:absolute;transform:translate(-50%,-50%);background:#0a171de0;color:#edf8f3;border:1px solid #57736b;padding:.2em .54em;white-space:nowrap;font-size:clamp(9px,min(1.15vw,1.9vh),17px);font-weight:600}
#vale-atlas .index{width:21%;position:relative;background:#112327}
#vale-atlas .places{position:absolute;inset:0;overflow:auto;scrollbar-color:#51837a #112327}
#vale-atlas .places h3{margin:0;position:sticky;top:0;background:#193337;color:#efc47c;font-size:1.1em;padding:.8em}
#vale-atlas .places button{display:flex;justify-content:space-between;text-align:left;align-items:center;gap:.35em;width:100%;padding:.75em .9em;border-bottom:1px solid #d6ceac1a}
#vale-atlas .places button small{white-space:nowrap;color:#a3c3bb}
#vale-atlas .places button:hover,#vale-atlas .places button:focus-visible,#vale-atlas .map-close:hover{background:#23514d}
#vale-atlas .places button:disabled{opacity:.52;cursor:default}
#vale-atlas .legend{font-size:.9em;color:#becfcb;flex-wrap:wrap;gap:.45em 1.25em}
#vale-atlas .legend strong{color:#f8c67d;margin-left:auto}
#vale-atlas .legend b{font-size:1.2em;color:#f0aa4f}
#vale-atlas .legend span:first-child b{color:#ffca61}
#vale-mini{border-radius:5px;overflow:hidden}
#vale-mini span{letter-spacing:.12em;text-transform:uppercase;font-weight:600;padding:.22em .56em}
#vale-mini canvas{display:block}
#vale-atlas .book{border-radius:7px;overflow:hidden}
#vale-atlas .map-head{border-bottom:1px solid #34524e}
#vale-atlas .legend{border-top:1px solid #34524e}
#vale-atlas .map-tools{display:flex;gap:3px;margin-left:auto}
#vale-atlas .map-close{margin-left:0}
#vale-atlas .map-tools button{background:#213a3d;color:#effcf9;min-width:2.3em;font-weight:650;padding:.35em .65em;border-radius:3px}
#vale-atlas .map-tools button:hover{background:#365953}
#vale-atlas .terrain{position:absolute;inset:0;transform-origin:0 0;touch-action:none}
#vale-atlas .terrain canvas{cursor:crosshair}
#vale-atlas .district{transform:translate(-50%,-50%) scale(var(--inverse,1));letter-spacing:.018em;border-radius:3px;box-shadow:0 2px 5px #06161770}
#vale-atlas .places h3{display:flex;gap:.5em;align-items:center;letter-spacing:.025em}
#vale-atlas .places h3:before{content:'';width:.55em;height:.55em;background:#ffcd78;transform:rotate(45deg)}
#vale-atlas .places button[aria-current=true]{background:#254741;box-shadow:inset 3px 0 #52ffe0;color:#c6fff3}
#vale-atlas .places button small{font-size:.94em}
#vale-atlas .book{background:#0b1a1e}
#vale-atlas .chart{box-shadow:inset 0 0 40px #0005}
#vale-atlas .district{display:flex;align-items:center;flex-direction:column;gap:.28em;font-weight:650;letter-spacing:.025em;padding:0 .1em;line-height:1.15;background:none;border:0;color:#faf5df;text-shadow:0 1px 2px #041112,0 0 4px #041112,0 0 8px #041112;box-shadow:none}
#vale-atlas .district svg{background:#102c30;color:#96cdc0;border:1px solid currentColor;border-radius:50%;padding:.28em;box-sizing:content-box;width:1.18em;height:1.18em;box-shadow:0 2px 5px #091717a1;margin:0!important}
#vale-atlas .district[data-type=wild] svg{color:#c4db9b;background:#203424}
#vale-atlas .district[data-type=town] svg{color:#f3c581;background:#392e21}
#vale-atlas .district:is(:hover,:focus-visible,[aria-pressed=true]) svg{background:#ffce7a;color:#182526;border-color:#ffe3a3;box-shadow:0 0 0 3px #ffce7a66}
#vale-atlas .district:is(:hover,:focus-visible,[aria-pressed=true]){color:#ffda8e;z-index:2}
#vale-atlas .district[aria-pressed=true]{font-weight:750}
#vale-atlas .index{box-shadow:-1px 0 #688580;background:#102426}
#vale-atlas .searchbar{display:flex;align-items:center;gap:.48em;padding:0 .8em;background:#081b1e;height:3.3em;color:#8ab8ae;border-bottom:1px solid #3d5655}
#vale-atlas .searchbar input{background:transparent;border:0;color:#fff6dd;font:inherit;min-width:0;width:100%;padding:.35em 0;outline:0}
#vale-atlas .searchbar input::placeholder{color:#abc5be}
#vale-atlas .searchbar:focus-within{box-shadow:inset 0 -2px #ffc573}
#vale-atlas .searchbar svg{flex:none}
#vale-atlas .places{top:3.3em}
#vale-atlas .places h3{z-index:1}
#vale-atlas .places p{margin:1em;line-height:1.5;color:#d9e7dc}
#vale-atlas .places .found{display:grid;gap:.18em}
#vale-atlas .places .back{color:#ffd693;justify-content:center}
#vale-atlas .terrain.detail canvas{cursor:grab}
#vale-atlas .terrain.detail canvas:active{cursor:grabbing}
#vale-atlas .terrain.detail .district{margin-top:-4%;font-weight:700}
#vale-atlas .terrain.detail .district svg{display:none}
#vale-atlas .terrain .point{display:none}
#vale-atlas .terrain.detail .point{display:block;position:absolute;transform:translate(-50%,-50%) scale(var(--inverse,1));border:2px solid #0a2021;background:#ebd39e;width:1em;height:1em;border-radius:50%;padding:0;box-shadow:0 0 0 1px #fdedc879}
#vale-atlas .point:hover,#vale-atlas .point.active{background:#67ffdf!important;box-shadow:0 0 0 3px #67ffdf70!important}
@media(max-width:640px){#vale-atlas .terrain:not(.detail) .district:not([aria-pressed=true]):not(:focus-visible){font-size:0}#vale-atlas .district svg{width:11px;height:11px;padding:3px}}
@media(max-height:520px) and (orientation:landscape){#vale-atlas .book{width:min(94vw,129vh)}#vale-atlas .map-head,#vale-atlas .legend{padding:.25em .65em}#vale-atlas .map-head span{display:none}}
@media(max-width:510px){#vale-atlas .map-head{gap:.45em;padding:.55em}#vale-atlas h2{font-size:1.15em}#vale-atlas .map-tools button{padding:.35em;min-width:1.8em}}
@media(max-width:760px){#vale-atlas .map-head span,#vale-mini span{display:none}#vale-atlas .places button{padding:.46em}#vale-atlas .legend{font-size:10px}}
@media(orientation:portrait){#vale-atlas .sheet{display:block}#vale-atlas .chart{width:100%}#vale-atlas .index{width:100%;height:32vh}#vale-atlas .district{font-size:clamp(7px,2vw,12px);padding:.14em .24em}}
`

// Survey once from the same cells used to resolve collisions. Decorative ink
// has its own deterministic sequence and never advances the survival seed.
function survey(){
 const paper=document.createElement('canvas')
 paper.width=width*scale;paper.height=height*scale
 const g=paper.getContext('2d')
 g.scale(scale,scale);g.translate(0,-north)
 let seed=703
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function rect(color,x,z,w,h){g.fillStyle=color;g.fillRect(x,z,w,h)}
 function disc(color,x,z,r){g.fillStyle=color;g.beginPath();g.arc(x,z,r,0,Math.PI*2);g.fill()}
 rect('#192f2d',0,north,width,height)
 rect('#233932',0,28,width,14)
 rect('#253837',0,14,width,11)
 rect('#253e35',0,north,width,14)
 g.lineWidth=.045;g.strokeStyle='#71938440'
 for(let i=north-5;i<50;i+=.72){
  g.beginPath()
  for(let x=0;x<=width;x+=.2)g.lineTo(x,i+Math.sin(x*.21+i*.05)*2+Math.cos(x*.46+i*.13)+Math.sin(x*.57+i*.47)*.55)
  g.stroke()
 }
 for(let i=0;i<2200;i++)rect('#cfdfd82b',random()*width,north+random()*height,.11,.12)
 for(const {x,z,tile} of cells.values()){
  if('=+'.includes(tile)){
   const lane=tile==='=',t=lane?.16:.31
   const path=(u,v)=>'=+'.includes(cell(u,v)?.tile??' ')
   const l=path(x-1,z)?0:t,r=path(x+1,z)?0:t,n=path(x,z-1)?0:t,b=path(x,z+1)?0:t
   rect('#0b1f23',x,z,1,1)
   rect(lane?'#8ca79e':'#71867d',x+l,z+n,1-r-l,1-b-n)
  }
  if(tile==='w'||tile==='b'){
   rect('#245c72',x,z,1,1)
   rect('#59a4ad',x+.2,z+random(),.42,.07)
   if(tile==='b')for(let i=0;i<5;i++)rect('#bbccbb',x+i*.2,z,.16,1)
  }
  if(tile==='f')rect('#929872',x,z+.36,1,.16)
  if(tile==='p')for(let j=0;j<4;j++)rect('#907e62',x+j*.24,z+.05,.16,.9)
  if(tile==='r'){
   for(let i=0;i<3;i++)rect('#827968',x,z+i*.333,1,.14)
   for(const d of [.21,.73])rect('#121e24',x+d,z,.11,1)
  }
  if(tile==='s')disc('#697671',x+.52,z+.54,.48)
  if(tile==='t')for(let i=0;i<6;i++){
   const u=x+random(),v=z+random()
   disc('#152a29',u,v,.42);disc('#35554a',u-.07,v-.08,.32)
  }
 }
 rect('#081919',0,24.25,width,4.65)
 rect('#57696b',0,24.45,width,4.23)
 for(let x=6;x<80;x+=16)for(let i=0;i<8;i++)rect('#d4e1d47a',x,24.98+i*.41,1.12,.18)
 for(const z of [24.74,28.37])rect('#deebe3',0,z,width,.08)
 for(let i=0;i<width;i+=2)rect('#e8d6aa',i,26.51,1.18,.11)
 for(const {id,origin:[x,z],bounds:[l,n,r,b],sites} of districts){
  const u=x+l,v=z+n,w=r-l+1,h=b-n+1
  rect('#0a1919a6',u+.4,v+.38,w,h)
  rect('#58716a',u,v,w,h)
  rect(id==='G'?'#705236':z===-14?'#293f35':z===14?'#3f4b49':'#2d4142',u+.26,v+.26,w-.52,h-.52)
  if(id==='I')rect('#99714c',x+11,z+5,3,4)
  for(const c of sites){
   if(c.tile==='d'){
    rect('#b3c7bb',c.x,c.z,1,1.2)
    disc('#0e2225',c.x+.5,c.z+.72,.48)
    disc('#e8fff8',c.x+.5,c.z+.72,.26)
   }else rect('#72918c',c.x+.21,c.z+.21,.58,.58)
  }
 }
 // Minor subdivisions follow the surveyed district boundaries.
 g.strokeStyle='#d4ede52a';g.lineWidth=.047;g.setLineDash([.22,.26])
 for(const d of districts)g.strokeRect(...d.origin,16,14)
 g.setLineDash([])
 g.textAlign='center';g.font='bold .8px Plex,sans-serif'
 for(const x of [14.5,46.5,70.5]){
  rect('#283b3c',x-3.7,25.92,7.4,1.23)
  g.fillStyle='#f1dfb8';g.fillText('VALE  ROAD',x,26.81)
 }
 const data=g.getImageData(0,0,paper.width,paper.height)
 for(let i=0;i<data.data.length;i+=4){
  const n=(random()-.5)*10
  for(let j=0;j<3;j++)data.data[i+j]+=n
 }
 g.putImageData(data,0,0)
 return paper
}

export function createMap(canvas,go){
 const style=document.createElement('style')
 style.textContent=atlasStyle;document.head.append(style)
 const mini=document.createElement('button'),panel=document.createElement('section')
 mini.id='vale-mini';mini.setAttribute('aria-label','Open map');mini.title='Open map (M)'
 mini.innerHTML='<canvas width="320" height="222"></canvas><span>Map <b>M</b></span>'
 panel.id='vale-atlas';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Alder Vale map')
 panel.innerHTML=`<div class="book">
  <div class="map-head"><h2>Alder Vale</h2><span>Choose a district, then a stop.</span><div class="map-tools"><button aria-label="Zoom out">−</button><button aria-label="Reset map">Fit</button><button aria-label="Zoom in">+</button><button aria-label="Locate player">Locate</button></div><button class="map-close" aria-label="Close map">Close · Esc</button></div>
  <div class="sheet"><div class="chart"><div class="terrain"><canvas width="1600" height="1120"></canvas></div></div><div class="index"><label class="searchbar"><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" fill="none"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input type="search" placeholder="Find a place" aria-label="Search districts and stops" autocomplete="off"></label><div class="places"></div></div></div>
  <div class="legend"><span><b>▲</b> You</span><span>◉ Entrance</span><span><b>▬</b> Traffic</span><span><b style="color:#52ffe0">━</b> Route</span><span>↑ North</span><strong></strong></div>
 </div>`
 mini.hidden=panel.hidden=true
 document.body.append(mini,panel)
 const chart=panel.querySelector('.chart'),list=panel.querySelector('.places'),caption=panel.querySelector('strong')
 const small=mini.querySelector('canvas').getContext('2d'),large=chart.querySelector('canvas').getContext('2d')
 let paper,state,cars=[],trail=[],preview,stop,lastPaint=-Infinity,w=0,h=0
 const isOpen=()=>!panel.hidden
 const terrain=chart.querySelector('.terrain')
 const [minus,fit,plus,locate]=panel.querySelectorAll('.map-tools button')
 let zoom=1,panX=0,panY=0,drag,dragged=false
 function place(x,y){
  panX=Math.min(0,Math.max(1-zoom,x))
  panY=Math.min(0,Math.max(1-zoom,y))
  terrain.style.transform='translate('+panX*100+'%,'+panY*100+'%) scale('+zoom+')'
  terrain.style.setProperty('--inverse',1/zoom)
  terrain.classList.toggle('detail',zoom>=1.8)
 }
 function magnify(level,u=.5,v=.5){
  const before=zoom
  zoom=Math.max(1,Math.min(3,level))
  place(u-(u-panX)*zoom/before,v-(v-panY)*zoom/before)
 }
 minus.onclick=()=>magnify(zoom/1.45)
 plus.onclick=()=>magnify(zoom*1.45)
 fit.onclick=()=>magnify(1)
 locate.onclick=()=>{
  zoom=2
  place(.5-(state.x+.5)/width*zoom,.5-(state.z+.5-north)/height*zoom)
  select(districts[areas.indexOf(cell(state.x,state.z).id)])
 }
 chart.onwheel=e=>{
  e.preventDefault()
  const b=chart.getBoundingClientRect()
  magnify(zoom*(e.deltaY>0?.82:1.22),(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
 }
 terrain.onpointerdown=e=>{
  dragged=false
  if(zoom===1||e.target.closest('button'))return
  terrain.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,u:panX,v:panY}
 }
 terrain.onpointermove=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>4)dragged=true
  if(dragged)place(drag.u+dx/chart.clientWidth,drag.v+dy/chart.clientHeight)
 }
 terrain.onlostpointercapture=()=>{drag=null}
 const labels=districts.map(d=>{
  const button=document.createElement('button')
  button.className='district';button.setAttribute('aria-label',d.label)
  // District landmarks remain distinct at the overview scale.
  button.dataset.type=d.origin[1]===-14?'wild':d.origin[1]===14?'town':'field'
  const icon={
   A:'M12 8Q1 3 4 15T12 20Q19 24 21 14T12 8ZM12 8Q12 2 18 3Q17 8 12 8',
   B:'M2 11Q5 8 9 11T16 11T23 11M2 16Q5 13 9 16T16 16T23 16M8 7L12 2L16 7',
   C:'M2 21V10L9 6V11L16 7V11H18V3H21V21ZM6 16H9M12 16H15',
   E:'M11 22V3M3 5H18L22 8L18 11H3ZM20 13H6L3 16L6 19H20Z',
   F:'M3 10L12 3L21 10V21H3ZM9 20V13H15V20',
   H:'M12 22V4M7 4Q6 10 12 10Q18 10 17 4M6 11Q6 17 12 17Q18 17 18 11',
   J:'M12 2L20 10L12 18L4 10ZM12 18V22M9 10H15',
   K:'M12 21V7M5 7L12 3L19 7M3 12Q10 12 12 20Q14 11 21 11',
   L:'M4 18Q7 15 7 10A5 5 0 1 1 17 10Q17 15 20 18ZM12 2V5M10 21H14',
   N:'M3 20L8 6L11 12L15 4L22 20ZM10 19L12 15',
   O:'M2 14H22M2 19V6M22 19V6M2 6Q12 20 22 6M7 11V14M17 11V14',
   G:'M2 11L12 3L22 11 M5 9V21H10V14H14V21H19V9',
   I:'M4 21V4H14V21M2 21H16M4 11H14M14 12Q18 12 18 16T21 16V8L18 5',
   P:'M12 2L5 11H8L3 18H21L16 11H19ZM12 18V22',
   Q:'M12 2Q4 12 5 15A7 7 0 0 0 19 15Q20 12 12 2Z',
   R:'M7 21L12 6L17 21M9 16H15M5 4Q1 9 5 14M19 4Q23 9 19 14',
   S:'M4 20L15 9M8 16Q1 4 21 3Q21 22 8 16Z',
   T:'M4 21L17 5M8 3Q18 2 21 14',
   D:'M5 4H19V17H5ZM5 11H19M8 17L4 22M16 17L20 22M8 21H16',
   M:'M3 20L9 3M21 20L15 3M7 6H17M5 12H19M3 18H21'
  }[d.id]
  if(icon)button.innerHTML='<svg width="14" height="14" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" style="vertical-align:-2px;margin-right:4px;pointer-events:none"><path d="'+icon+'"/></svg>'
  button.append(d.label)
  button.style.left=(d.origin[0]+6.55)/width*100+'%'
  button.style.top=(d.origin[1]-north+3.8)/height*100+'%'
  button.onclick=()=>select(d)
  button.onfocus=()=>{
   const u=(d.origin[0]+6.55)/width*zoom,v=(d.origin[1]-north+3.8)/height*zoom
   if(u+panX<.04||u+panX>.96||v+panY<.04||v+panY>.96)place(.5-u,.5-v)
  }
  terrain.append(button)
  return button
 })
 const search=panel.querySelector('input')
 const siteName=site=>site.tile==='p'?(site.z===21?'Greenhouse':'Seed bed '+(site.z-16)):site.name?site.name[0].toUpperCase()+site.name.slice(1):'Entrance'
 let current,points=[],bay
 function parking(){
  if(!state.pickup||state.pickup.inside)return null
  const spot=[...cells.values()].filter(c=>occupies(state,c.x,c.z)).sort((a,b)=>Math.hypot(a.x-state.x,a.z-state.z)-Math.hypot(b.x-state.x,b.z-state.z)).find(c=>routeTo(state,c,true))
  return spot&&{...spot,name:'pickup'}
 }
 const stopsFor=d=>bay?.id===d.id?[bay,...d.sites]:d.sites
 function select(d,chosen){
  current=d
  search.value=''
  points.forEach(p=>p.remove())
  points=[]
  preview=stop=null
  caption.textContent=d.label
  labels.forEach((b,i)=>b.setAttribute('aria-pressed',String(districts[i]===d)))
  list.replaceChildren()
  const title=document.createElement('h3');title.textContent=d.label;list.append(title)
  for(const site of stopsFor(d)){
   const path=routeTo(state,site,!!site.name||site.tile==='p')
   const label=siteName(site)
   const pin=document.createElement('button')
   pin.className='point';pin.tabIndex=-1;pin.title=label
   pin.setAttribute('aria-label','Preview '+label)
   pin.style.left=(site.x+.5)/width*100+'%';pin.style.top=(site.z+.5-north)/height*100+'%'
   terrain.append(pin);points.push(pin)
   const button=document.createElement('button'),distance=document.createElement('small')
   button.append(label,distance);button.setAttribute('aria-label',label)
   button.disabled=!path
   let metres=0,prev=state
   if(path)for(const c of path){metres+=Math.hypot(prev.x-c.x,prev.z-c.z);prev=c}
   distance.textContent=!path?'Blocked':metres?Math.round(metres)+' m':'Here'
   const highlight=()=>{
    list.querySelector('[aria-current]')?.removeAttribute('aria-current')
    button.setAttribute('aria-current','true')
    for(const p of points)p.classList.toggle('active',p===pin)
    preview=path;stop=site;caption.textContent=d.label+' · '+label;draw()
   }
   pin.onclick=()=>{highlight();list.scrollTop=button.offsetTop-title.offsetHeight}
   button.onfocus=highlight
   // Replacing search results under a stationary cursor fires mouseenter.
   // Only a deliberate pointer move should replace the chosen destination.
   pin.onpointermove=button.onpointermove=()=>{if(stop!==site)highlight()}
   button.onclick=()=>{toggle();go(site.x,site.z)}
   list.append(button)
   if(chosen?chosen===site:site.tile==='d')highlight()
  }
  list.scrollTop=chosen?(list.querySelector('[aria-current]')?.offsetTop??0)-title.offsetHeight:0
  draw()
 }
 search.onkeydown=e=>{
  if(e.key==='Tab')return
  if(e.key==='Escape'&&!search.value)return
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();select(current)}
  if(e.key==='Enter'&&search.value.trim())list.querySelector('.found')?.click()
 }
 search.oninput=()=>{
  const q=search.value.toLowerCase().trim()
  if(!q){select(current);return}
  list.replaceChildren();list.scrollTop=0
  const back=document.createElement('button')
  back.textContent='Back to '+current.label;back.className='back'
  back.onclick=()=>select(current)
  list.append(back)
  let count=0
  for(const d of districts){
   const found=(label,site)=>{
    count++
    const button=document.createElement('button'),detail=document.createElement('small')
    button.className='found';detail.textContent=site?d.label:'District'
    button.append(label,detail)
    button.onclick=()=>{
     const x=site?site.x+.5:d.origin[0]+7,z=site?site.z+.5:d.origin[1]+6
     zoom=2
     place(.5-x/width*zoom,.5-(z-north)/height*zoom)
     select(d,site)
     list.querySelector('button[aria-current]:enabled')?.focus({preventScroll:true})
    }
    list.append(button)
   }
   if(d.label.toLowerCase().includes(q))found(d.label)
   for(const site of stopsFor(d))if(siteName(site).toLowerCase().includes(q))found(siteName(site),site)
  }
  if(!count){const msg=document.createElement('p');msg.textContent='No matching places';list.append(msg)}
 }
 terrain.onclick=e=>{
  if(dragged||e.target.closest('button'))return
  const box=terrain.getBoundingClientRect()
  const c=cell(Math.floor((e.clientX-box.left)*width/box.width),north+Math.floor((e.clientY-box.top)*height/box.height))
  if(c)select(districts[areas.indexOf(c.id)])
 }
 function toggle(){
  if(!state||state.screen)return
  panel.hidden=!panel.hidden
  mini.hidden=isOpen()
  if(isOpen()){
   bay=parking();magnify(1)
   const i=areas.indexOf(cell(state.x,state.z).id)
   select(districts[i]);labels[i].focus({preventScroll:true})
  }else{preview=stop=null;panel.querySelector(':focus')?.blur();mini.blur();draw()}
 }
 mini.onclick=panel.querySelector('.map-close').onclick=toggle
 panel.onclick=e=>{if(e.target===panel)toggle()}
 panel.onkeydown=e=>{
  if(e.key!=='Tab')return
  const buttons=panel.querySelectorAll('button:enabled:not(.point),input')
  const first=buttons[0],last=buttons[buttons.length-1]
  if(e.shiftKey?e.target===first:e.target===last){
   e.preventDefault()
   const next=e.shiftKey?last:first
   next.focus()
  }
 }
 function draw(){
  paper??=survey()
  const full=isOpen(),g=full?large:small
  const walk=state.walk,f=walk?Math.max(0,(walk.t-walk.turn)/(walk.duration-walk.turn)):0
  const cab=state.pickup?.inside?state.pickup:null
  const x=cab?.x??(state.x+.5+f*(walk?.u||0)),z=cab?.z??(state.z+.5+f*(walk?.v||0))
  const left=full?0:Math.max(0,Math.min(width-32,x-16)),top=full?north:Math.max(north,Math.min(north+height-22.2,z-11.1))
  const k=full?scale:10
  g.setTransform(k,0,0,k,-left*k,-top*k)
  g.drawImage(paper,0,north,width,height)
  if(state.pickup){
   const p=state.pickup
   g.save();g.translate(p.x,p.z);g.rotate(-p.yaw)
   g.fillStyle='#1a3029';g.fillRect(-1,-2.35,2,4.7)
   g.fillStyle='#8bd1c2';g.fillRect(-.73,-1.99,1.46,3.98)
   g.fillStyle='#233c36';g.fillRect(-.6,.4,1.2,.49);g.restore()
  }
  for(const b of state.builds)if(b.hp>0){
   g.fillStyle='#4c3b2e';g.fillRect(b.x+.05,b.z+.05,.9,.9)
  }
  for(const v of cars){
   if(!full&&!v.visible)continue
   g.save();g.translate(v.position.x,v.position.z);g.rotate(-v.rotation.y)
   g.fillStyle='#231c16';g.fillRect(-.61,-1.86,1.22,3.72)
   g.fillStyle='#eab766';g.fillRect(-.48,-1.72,.96,2.2)
   g.fillStyle='#fff1c3';g.fillRect(-.48,.71,.96,1)
   g.restore()
  }
  const path=full?preview:trail
  if(path?.length){
   g.beginPath();g.moveTo(x,z)
   for(const c of path)g.lineTo(c.x+.5,c.z+.5)
   g.lineJoin='round';g.lineCap='round'
   g.lineWidth=.85;g.strokeStyle='#0b2329';g.stroke()
   g.lineWidth=.44;g.strokeStyle='#52ffe0';g.stroke()
  }
  if(full&&stop){
   g.beginPath();g.arc(stop.x+.5,stop.z+.5,.79,0,Math.PI*2)
   g.strokeStyle='#59ffdc';g.lineWidth=.24;g.stroke()
  }
  g.save();g.translate(x,z);g.rotate(-state.run.yaw)
  g.beginPath();g.arc(0,0,full?1.55:2.5,0,Math.PI*2)
  g.fillStyle='#ffc76145';g.fill()
  g.lineWidth=.09;g.strokeStyle='#ffdd87';g.stroke()
  if(!full)g.scale(1.4,1.4)
  g.beginPath();g.moveTo(0,1.26);g.lineTo(-.81,-.8);g.lineTo(0,-.48);g.lineTo(.81,-.8);g.closePath()
  g.strokeStyle='#182c2b';g.lineWidth=.56;g.stroke()
  g.strokeStyle='#fff4ce';g.lineWidth=.25;g.stroke()
  g.fillStyle='#ffb537';g.fill();g.restore()
  if(!full){
   g.fillStyle='#edf8ee';g.font='bold 2.4px Plex,sans-serif';g.fillText('↑ N',left+1,top+2.8)
  }
 }
 function update(s,vehicles=[],route=[]){
  state=s;cars=vehicles;trail=route
  if(s.screen){panel.hidden=mini.hidden=true;return}
  mini.hidden=isOpen()
  if(canvas.clientWidth!==w||canvas.clientHeight!==h){
   w=canvas.clientWidth;h=canvas.clientHeight
   mini.style.setProperty('--vw',w+'px');mini.style.setProperty('--vh',h+'px')
  }
  const now=performance.now()
  if(!isOpen()&&now-lastPaint>40){lastPaint=now;draw()}
 }
 return {update,toggle,isOpen}
}
