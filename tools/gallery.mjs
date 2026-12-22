import fs from 'node:fs'
import {stories} from '../src/stories.js'
const base='screenshots/gates/',read=f=>JSON.parse(fs.readFileSync(base+f))
const trip=read('journey/route.json')
let html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Still Home · Field record</title>
<style>
body{margin:0;background:#141914;color:#f4edda;font:16px/1.5 system-ui;font-variant-numeric:tabular-nums}
main{max-width:1340px;margin:auto;padding:4vw}header{padding:5vw 0 2vw}
h1{letter-spacing:-.065em;font-size:clamp(48px,8vw,100px);font-weight:520;margin:0}
h2{font-weight:500;font-size:2em;line-height:1.15;letter-spacing:-.035em;margin:0 0 12px}
nav{position:sticky;top:0;background:#141914ee;padding:12px 0;display:flex;gap:1.3rem;flex-wrap:wrap;border-bottom:1px solid #535a47}
a{color:#e5c188;text-underline-offset:5px}section{padding-top:72px}
div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(370px,100%),1fr));gap:22px 16px}figure{margin:0}
img{width:100%;display:block;aspect-ratio:16/9;object-fit:contain;background:#242a22}
figcaption{font-size:14px;margin:7px 0;color:#dcd9c6}p{max-width:76ch;color:#c3c7b9}small{letter-spacing:.16em;color:#d9b378;text-transform:uppercase}
</style><main><header><small>Alder Vale　/　Build 1.0.0</small><h1>Still Home</h1>
<p>Thirty nights held. The last train never came. Open any frame for the full capture.</p>
<a href="../../build/Still%20Home.html">Play offline</a>　<a href="../../docs/Still-Home-Plan.md">Gate 1 · Approved plan and baseline</a></header>
<nav><a href="#run">Full run</a><a href="#room">2 · Cottage</a><a href="#map">3 · Placement</a><a href="#jobs">4 · Missions</a><a href="#watch">5 · Survival</a><a href="#ends">6 · Outcomes</a><a href="#audit">7 · Verification</a></nav>`
function gallery(id,title,desc,entries){
 html+='<section id="'+id+'"><h2>'+title+'</h2><p>'+desc+'</p><div>'
 for(const [path,caption] of entries){
  if(!fs.existsSync(base+path+'.jpg'))throw Error(path)
  html+='<figure><a href="'+path+'.jpg"><img loading="lazy" alt="'+caption+'" src="'+path+'.jpg"></a><figcaption>'+caption+'</figcaption></figure>'
 }
 html+='</div></section>'
}
const frames=(folder,names)=>names.map(n=>[folder+'/'+n,n.replaceAll('-',' ')])
const all=folder=>frames(folder,fs.readdirSync(base+folder).filter(f=>f.endsWith('.jpg')).map(f=>f.slice(0,-4)))
gallery('run','One light','One continuous accelerated browser run. Timings measure the render call, separate from the sustained benchmark. <a href="journey/route.json">Read every dawn</a>.',trip.filter(r=>r.frameMs!==undefined).map(r=>['journey/'+r.value,r.value.replaceAll('-',' ')+' · Day '+r.day+' · '+r.frameMs.toFixed(1)+' ms']))
gallery('room','02　Wren cottage','First room, scale grid, detail, then ten categories and motion strips. Sound sheets show waveform samples. <a href="assets/index.json">420 catalog files</a>.',[...frames('room',['cottage','grid','detail']),...all('assets')])
gallery('map','03　Alder Vale','The five placement passes at 1× and 1.5×. These are local frame samples. The full world spans 80 × 42 tiles. <a href="placement/doors.json">Door coordinates</a>.',[...all('placement'),...all('atlas')])
gallery('jobs','04　Twenty-eight stories','Staged browser fixtures test discovery, each interaction, expiry and two orders through the same week.',[...stories.flatMap(m=>[m.cue,...m.steps].map((text,i)=>['missions/'+m.id+'-'+i,m.id+' · '+m.title+' / '+text])),...frames('missions',['failure','route-0-1','route-0-2-3'])])
gallery('watch','05　One watch','Start, midpoint and finish of each action. A separate unprotected watch follows the telegraph through impact. <a href="watch/timing.json">Action timing</a>.',frames('watch',[...['sleep','meal','work','repair','fight'].flatMap(n=>[0,1,2].map(i=>n+'-'+i)),...[8,12,15,18,19,20].map(h=>'night-'+h)]))
gallery('ends','06　What remains','The full run above reached One Light. These separate fixtures cover each outcome and a two-day absence with simulation running.',frames('endings',['before','after','pass','pass-last','local','local-last','silent','silent-last','death']))
gallery('audit','07　Checks','Version 1 save, backup, porch route and corner silhouettes. <a href="verify/audit.json">Camera audit</a> · <a href="native.json">Before</a> · <a href="after.json">After</a>.',all('verify'))
fs.writeFileSync(base+'index.html',html+'</main></html>')
