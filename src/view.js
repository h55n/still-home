import {model} from './catalogue.js'
import {jobs,eligible,nextAt} from './missions.js'
import {placement,names,areas} from './grid.js'
import {furnish} from './furnish.js'
import * as T from 'three'
import {isoCamera} from './render/isoCamera.ts'
import {tuning as t} from './config/tuning.ts'
import {buildRegion,tree} from './yard.js'
import {batch,block,randomStream} from './blocks.js'
import {actor} from './actor.js'
export function view(){
 const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),rig=isoCamera(),sun=new T.DirectionalLight(0xffdda0,4.3)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-20,right:20,bottom:-20,top:20,near:1,far:90})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.setScalar(t.projection.shadowMapPx)
 sun.shadow.normalBias=.016;sun.shadow.bias=-.00016
 scene.add(sun,sun.target)
 const fill=new T.HemisphereLight(0xe4ebff,0xb99683,1.23)
 scene.add(fill)
 const roofs={},regions={},player=actor(),pip=actor('pip')
 pip.position.set(20.48,.03,20.47)
 scene.add(player,pip)
 const r=randomStream(568),field=new T.Group()
 block(field,0x636542,40,-.24,21,154,.34,115)
 for(let i=0;i<2450;i++){
  const x=r()*114-17,z=r()*76-17
  if(x>0&&z>0&&x<80&&z<42)continue
  block(field,i%2?0x63663e:0x787644,x,-.067,z,.25+r(),.025,.4,r())
  if(i%22===0)tree(field,x,z,r)
 }
 scene.add(batch(field))
 const lamp=new T.PointLight(0xffb55e,5,4.6)
 lamp.position.set(22,1.95,19.9);scene.add(lamp)
 const rain=new T.BufferGeometry(),drops=new Float32Array(850*6)
 rain.setAttribute('position',new T.BufferAttribute(drops,3))
 const lines=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xe0edf2,transparent:true,opacity:.30}))
 lines.frustumCulled=false;scene.add(lines)
 const grid=new T.GridHelper(100,100,0xffffff,0xfff0af)
 grid.position.set(40,.082,21);grid.material.transparent=true;grid.material.opacity=.48;grid.visible=false;scene.add(grid)
 function resize(){
  const w=Math.round(Math.min(innerWidth,innerHeight*16/9))
  renderer.setSize(w,Math.round(w*9/16))
 }
 resize();window.addEventListener('resize',resize)
 const project=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(rig.cam);return [(v.x+1)*canvas.width/2,(1-v.y)*canvas.height/2]}
 const ghost=new T.Group(),structures=new T.Group()
 const base=block(ghost,0x92d481,0,.07,0,.96,.04,.96),edge=block(ghost,0x93dbca,0,.38,0,.96,.65,.13)
 for(const o of [base,edge]){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.68}
 scene.add(ghost,structures)
 const foe=actor('hollow'),night=actor('hollow'),ira=actor('ira'),nell=actor('nell')
 const bowl=furnish('supper'),brace=furnish('window board'),debris=furnish('driftwood')
 const flame=furnish('stove flame'),shoots=new T.Group()
 for(let i=0;i<5;i++)block(shoots,0x84a03e,0,.24,i,.42,.48,.36,i)
 shoots.position.set(28.5,0,17.5)
 scene.add(foe,night,ira,nell,bowl,brace,debris,flame,shoots)
 ira.position.set(23.5,0,18.5);nell.position.set(22.5,0,19.5)
 bowl.position.set(21.5,.86,19.5);brace.position.set(24.5,.55,22.5);debris.position.set(24.6,.12,23.4)
 flame.position.set(19.5,1,17.5)
 const cups=[0,1,2].map(i=>{const mug=furnish('cup');mug.position.set(21.2+i*.28,.83,19.75);scene.add(mug);return mug})
 const lineKey=furnish('cottage key');scene.add(lineKey)
 const linen=furnish('blanket');linen.position.set(20,.14,23);scene.add(linen)
 const hand=player.getObjectsByProperty('name','grip').at(-1)
 const gear=Object.fromEntries(['hammer','spade','pot brush','poker','hand torch'].map(name=>{
   const o=furnish(name);hand.add(o);o.scale.setScalar(.82);o.rotation.x=.72;return [name,o]
 }))
 const latch=block(scene,0xcedee4,22.22,.42,24.48,.28,.14,.15)
 const glints=[]
 for(let i=0;i<4;i++){
  const o=block(scene,0xececd7,20+i*1.4,.85,26.6,.11,.11,.11)
  o.material=new T.MeshBasicMaterial({color:0xfffadd})
  glints.push(o)
 }
 const needle=block(scene,0xffc360,21.54,1.02,21.85,.045,.16,.055)
 const can=furnish('bucket'),cupsGauge=new T.Group()
 can.position.set(25.96,.02,23.36)
 for(let i=0;i<12;i++)block(cupsGauge,0x7dcadb,25.85,.18+i*.065,23.9,.12,.047,.055)
 scene.add(can,cupsGauge)
 const cart=furnish('cart'),groundItems=new T.Group()
 scene.add(cart,groundItems)
 let dropKey=''
 const marks=new T.Group();scene.add(marks)
 let markStamp=''
 let built='',stage=0
 let last='',time=0
 function render(s,dt=0){
  time+=dt
  if(stage!==s.stage){
   for(const id of Object.keys(regions)){scene.remove(regions[id]);regions[id].geometry.dispose();delete regions[id]}
   stage=s.stage;last=''
  }
  ghost.visible=!!s.preview
  if(s.preview){
   const c=placement(s)
   ghost.visible=!!c.tile
   if(c.tile)ghost.position.set(c.x+.5,0,c.z+.5)
   ghost.rotation.y=s.preview.rotation
   base.material.color.set(c.supporting?0x8be898:0xffaa31)
   edge.material.color.set(c.clear?0x6ee5f2:0xff4136)
  }
  if(built!==JSON.stringify(s.builds)){
   built=JSON.stringify(s.builds);structures.clear()
   for(const p of s.builds){
    if(!p.hp)continue
    const o=furnish(({board:'window board',brace:'bench brace',fence:'gate',door:'shutter'})[p.kind]||p.kind)
    o.position.set(p.x+.5,p.kind==='brace'?1.8:p.kind==='board'?1:0,p.z+.5);o.rotation.y=p.rotation;structures.add(o)
   }
  }
  const w=s.walk,k=w?Math.max(0,(w.t-w.turn)/(w.duration-w.turn)):0,x=s.x+.5+(w?.u||0)*k,z=s.z+.5+(w?.v||0)*k
  const a=s.task||s.work||s.run.action
  const p=a?a.t/a.duration:undefined
  const clip=a?.clip||s.clip||({pickup:'take',eat:'eat',drink:'drink',attack:'attack',interact:'work',stagger:'hurt',death:'die'}[a?.kind]||a?.kind)||(s.walk?s.walk.run?'run':'walk':s.run.carry?'carry':'idle')
  player.position.set(x,0,z);player.rotation.y=s.run.yaw
  if(clip==='sleep'||clip==='sit'){
   const bed=clip==='sleep',f=Math.min(1,p*5,(1-p)*5),ease=f*f*(3-2*f)
   player.position.lerp(new T.Vector3(bed?25.5:19.5,.47,bed?18:19.5),ease)
   player.rotation.y=bed?0:Math.PI/2
   player.userData.pose(p<.2?(bed?'lie_down':'sit'):p>.8?(bed?'wake':'stand'):clip,time,p<.2?p*5:p>.8?(p-.8)*5:bed?p:1)
  }else player.userData.pose(clip,time,w?((s.distance||0)+k*Math.hypot(w.u,w.v))/(w.run?2.2:1.6)%1:p,s.run.carry)
  const f=s.run.foe
  foe.position.set(f.x+.5,0,f.z+.5);foe.rotation.y=f.yaw
  foe.userData.pose(f.hp<=0?'down':f.hit?'stagger':f.attack>=0?'windup':f.speed?'approach':'idle',time,f.hp<=0?Math.min(1,f.down):f.hit?1-f.hit/.5:f.attack>=0?f.attack/1.7:undefined)
  night.visible=s.minute>=900&&s.minute<1220&&(!s.run.fixed||t.calendar[Math.min(29,s.day-1)].watch==='approach')
  const phase=Math.min(1,(s.minute-900)/300)
  night.position.set(22.5,0,s.run.fixed?25+Math.abs(s.minute-1160)/29:28-5*phase)
  night.rotation.y=s.run.fixed&&s.minute>1160?0:Math.PI;night.userData.pose(s.run.fixed?'retreat':phase>=1?'windup':phase>.85?'climb':'approach',time)
  ira.position.set(s.visitor?19.5:23.5,0,s.visitor?23.5:18.5)
  ira.visible=!!s.ira||!!s.visitor;nell.visible=!!s.nell;ira.userData.pose('idle',time);nell.userData.pose('idle',time)
  bowl.visible=!!s.plate;brace.visible=s.run.fixed||!s.breach;brace.rotation.z=s.run.fixed?0:s.minute>=1140?Math.sin(time*13)*.15:.19;debris.visible=!!s.shards;flame.visible=s.fuel>0
  shoots.children.forEach((o,i)=>{o.visible=!!s.plots[i].crop;o.scale.y=.06+s.plots[i].growth*.005;o.position.y=o.scale.y/2})
  pip.visible=true
  pip.userData.pose('idle',time)
  rig.follow(x,z)
  rig.check()
  for(const [id,m] of Object.entries(t.regions)){
   const visible=m.stage<=s.stage&&Math.abs(x-m.origin[0]-8)<25&&Math.abs(z-m.origin[1]-7)<24
   if(visible&&!regions[id]){regions[id]=buildRegion(id,false,s.stage);scene.add(regions[id])
    const sign=document.createElement('canvas');sign.width=384;sign.height=80
    const ctx=sign.getContext('2d')
    ctx.fillStyle='#3b3428';ctx.fillRect(0,0,384,80)
    ctx.textAlign='center';ctx.fillStyle='#f9e4ae';ctx.font='bold 40px sans-serif'
    ctx.fillText(names[areas.indexOf(id)].toUpperCase(),192,55)
    const label=new T.Mesh(new T.PlaneGeometry(3.15,.66),new T.MeshBasicMaterial({map:Object.assign(new T.CanvasTexture(sign),{colorSpace:T.SRGBColorSpace})}))
    label.position.set(6.5,2.12,m.bounds[1]+.76);regions[id].add(label)}
   if(regions[id])regions[id].visible=visible
  }
  const tool=clip==='attack'?'poker':a?.id==='bench'||a?.id==='build'||a?.id==='M04'?'hammer':a?.id?.startsWith('plot')||a?.id==='M06'?'spade':a?.id==='clear'||a?.id==='M05'?'pot brush':s.run.lamp&&!s.run.carry&&!a&&s.minute>=1080?'hand torch':''
  for(const [name,o] of Object.entries(gear))o.visible=tool===name
  latch.visible=s.minute>=480&&s.minute<1200&&!s.run.fixed
  glints.forEach((o,i)=>{o.visible=s.minute>=900&&s.minute<1200&&!s.run.fixed;o.position.y=.8+Math.sin(i+time*1.6)*.16})
  needle.rotation.z=s.radio?.8:.52*Math.sin(time*6)
  can.rotation.z=!s.progress.M01&&s.opening>=3&&s.opening<8?Math.sin(time*5)*.24:0
  can.visible=!s.run.canister
  cupsGauge.children.forEach((o,i)=>o.visible=i<s.water)
  cart.visible=!!s.cart&&!s.cartHome
  cart.position.set(x-s.face[0],0,z-s.face[1]);cart.rotation.y=s.run.yaw
  if(dropKey!==JSON.stringify(s.drops)){
    groundItems.clear();dropKey=JSON.stringify(s.drops)
    for(const d of s.drops){
     const o=furnish(d.canister?'canister':({part:'fitting',water:'bottle',food:'ration',wood:'plank'})[d.item])
     o.position.set(d.x+.5,.075,d.z+.5);groundItems.add(o)
    }
  }
  const stampJobs=JSON.stringify([s.day,s.progress,s.cart,s.builds.length,s.run.fixed])
  if(markStamp!==stampJobs){
   markStamp=stampJobs;marks.clear()
   const rewards=['shortwave','cup','supper tray','bench brace','stove flame','seed jar','blanket','blanket','loaf','bench token','reeds','guest chair','filter','semaphore','plank','seed jar','chalk mark','relay','sack','cloth','visitor boots','ledger pin','train seal','flag','handset','blanket','call socket','cottage key']
   for(const [i,m] of jobs.entries()){
    const n=s.progress[m.id]||0
    if(!n&&!eligible(s,m))continue
    const c=nextAt(s,m)||m.stops[n===3?2:0]
    if(!c)continue
    if(n<0&&s.day>m.days[1]+1)continue
    const obj=furnish(n<0?'driftwood':n===3?rewards[i]:n===2?'bench token':n===1?'call sheet':'warning pin')
    obj.position.set(c.x+.73,n<0?.09:1.13,c.z+.59)
    obj.scale.setScalar(n===3?.73:1)
    marks.add(obj)
    if(n>=0&&n<3)block(marks,n===0?0xf8c85d:0xc3e4da,c.x+.23,1.14,c.z+.67,.07,.32,.08)
   }
  }
  cups.forEach((o,i)=>o.visible=!!s.outcome&&i<=Number(!!s.ira)+Number(!!s.nell))
  lineKey.position.set(s.outsideKey?22.5:23.5,.56,s.outsideKey?23.5:21.5);lineKey.visible=!!(s.progress.M28>0||s.outcome)
  linen.visible=!!s.linen&&!s.ira
  for(const [id,o] of Object.entries(regions)){
   if(!o.visible)continue
   const m=t.regions[id], [l,n,right,bottom]=m.bounds
   if(!roofs[id]){
    const roof=batch(model('env_'+id.toLowerCase()+'_roof_01'))
    roof.position.set(m.origin[0]+(l+right+1)/2,0,m.origin[1]+(n+bottom+1)/2)
    scene.add(roof);roofs[id]=roof;roof.material.opacity=0
    roof.material.transparent=true
   }
   const roof=roofs[id]
   const inside=Math.abs(x-roof.position.x)<(right-l)/2+2&&Math.abs(z-roof.position.z)<(bottom-n)/2+2
   const visible=!inside&&!(id==='G'&&s.outcome)
   const value=id==='G'&&s.outcome?Math.max(0,1-(s.endTime||0)/4):visible?1:0
   roof.material.opacity=dt?T.MathUtils.damp(roof.material.opacity,value,12,dt):value
   roof.visible=roof.material.opacity>.04
   roof.castShadow=roof.material.opacity>.85
  }
  for(const id of Object.keys(roofs))if(!regions[id]?.visible)roofs[id].visible=false
  const day=T.MathUtils.smoothstep(s.minute,310,420)*(1-T.MathUtils.smoothstep(s.minute,1060,1180))
  sun.intensity=.36+day*4.55;fill.intensity=.63+day*.59
  sun.color.set(0x839ace).lerp(new T.Color(0xffe3b1),day)
  fill.color.set(0x869dd4).lerp(new T.Color(0xd9e3fe),day)
  lamp.position.set(s.hook==='porch'?23.5:22,1.95,s.hook==='porch'?23.5:19.9)
  lamp.intensity=s.lights?(clip==='sleep'?1.3:day?4:9):0
  lines.visible=['Rain','Storm','Snow'].includes(s.weather)
  if(lines.visible){
   for(let i=0;i<drops.length;i+=6){
    const dx=Math.floor(x/32)*32-20+i*13.17%72,dz=Math.floor(z/32)*32-20+i*7.113%72
    const roof=Object.values(t.regions).some(m=>{const [l,n,r,b]=m.bounds;return dx>=m.origin[0]+l&&dx<m.origin[0]+r+1&&dz>=m.origin[1]+n&&dz<m.origin[1]+b+1})
    const y=roof?-4:6-(time*7+i*.141)%6
    drops.set([dx,y,dz,dx+.046,y+(s.weather==='Snow'?.05:.32),dz],i)
   }
   rain.attributes.position.needsUpdate=true
  }
  const stamp=[Math.round(x),Math.round(z),clip,Math.floor(time*6)].join('/')
  if(last!==stamp){
   last=stamp
   sun.target.position.set(x,0,z);sun.position.set(x-35,13,z+11)
   renderer.shadowMap.needsUpdate=true
  }
  renderer.render(scene,rig.cam)
 }
 return {render,scene,renderer,rig,project,regions,grid,player,pip}
}
