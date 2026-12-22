import {aftermath} from './render/aftermath.js'
import {regions as worldRegions} from './grid.js'
import {buildOutland} from './render/outlands.js'
import {addWindow} from './render/breach.js'
import {renderPickup} from './roam.js'
import {kitchenGarden} from './render/kitchenGarden.js'
import {forecourt} from './render/forecourt.js'
import {finishFrame} from './render/night.js'
import {palette,mat,sightline,stationCloth} from './render/finish.js'
import {jobs,eligible,nextAt} from './missions.js'
import {placement,names,areas} from './grid.js'
import {furnish} from './furnish.js'
import * as T from 'three'
import {isoCamera} from './render/isoCamera.ts'
import {tuning as t} from './config/tuning.ts'
import {driving,contract} from './freight.js'
import {traffic,roadZ} from './traffic.js'
import {buildRegion,tree,highway} from './yard.js'
import {batch,block,randomStream,wetness,weatherMotion} from './blocks.js'
import {actor,strideLength} from './actor.js'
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
 const post=finishFrame(renderer,rig.cam),regions={},player=actor(),pip=actor('pip')
 pip.position.set(20.48,.03,20.47)
 scene.add(player,pip)
 let station,stationPeople
 const proof={day:null,focus:null,clock:null}
 const r=randomStream(568),field=new T.Group()
 block(field,0x636542,40,-.24,21,154,.34,115)
 for(let i=0;i<2450;i++){
  const x=r()*114-17,z=r()*76-17
  if((x>=0&&z>=-14&&x<80&&z<42)||(z>23&&z<30))continue
  block(field,i%2?0x63663e:0x787644,x,-.067,z,.25+r(),.025,.4,r())
  if(i%22===0)tree(field,x,z,r,true)
 }
 const meadow=batch(field)
 // The distant tree line surrounds the entire valley. Keep it out of the
 // local shadow atlas and skip it entirely when the view is inland.
 meadow.castShadow=false
 scene.add(meadow,highway())
 const convoyView=aftermath(scene)
 const fleet=traffic(scene),pickup=renderPickup(scene)
 const lamp=new T.PointLight(0xffb55e,5,4.6)
 const reading=new T.PointLight(0xffca87,10,5,1.65)
 reading.position.set(25,1.65,18.6)
 const hearth=new T.PointLight(0xffbd73,8,4.9,1.65)
 hearth.position.set(19.9,1.8,20.7)
 scene.add(hearth,reading)
 lamp.position.set(22,1.95,19.9);scene.add(lamp)
 const porch=new T.PointLight(palette.gold,0,5.4,1.6)
 porch.position.set(23.5,1.28,23.5)
 const glass=new T.Mesh(new T.BoxGeometry(.184,.21,.165),mat('amber'))
 glass.position.copy(porch.position)
 const beam=new T.SpotLight(palette.paper,0,6,.46,.39,1.4)
 scene.add(porch,glass,beam,beam.target)
 const rain=new T.BufferGeometry(),drops=new Float32Array(1800*6)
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
 const flame=furnish('stove flame')
 const grow=kitchenGarden(scene)
 scene.add(foe,night,ira,nell,bowl,brace,debris,flame)
 ira.position.set(23.5,0,18.5);nell.position.set(22.5,0,19.5)
 bowl.position.set(21.5,.646,19.5);brace.position.set(24.5,.55,22.5);debris.position.set(24.6,.12,23.4)
 flame.position.set(19.5,1,17.5)
 const cups=[0,1,2].map(i=>{const mug=furnish('cup');mug.position.set(21.2+i*.28,.643,19.75);scene.add(mug);return mug})
 const lineKey=furnish('cottage key');scene.add(lineKey)
 const linen=furnish('blanket');linen.position.set(20,.14,23);scene.add(linen)
 const hand=player.getObjectsByProperty('name','grip').at(-1)
 const gear=Object.fromEntries(['hammer','spade','pot brush','poker','hand torch'].map(name=>{
   const o=furnish(name);hand.add(o);o.scale.setScalar(.82);o.rotation.x=.72;return [name,o]
 }))
 const latch=block(scene,0xcedee4,22.22,.42,24.48,.28,.14,.15)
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
 const brass=new T.MeshStandardMaterial({color:0x82ddc5,emissive:0x38af9c,emissiveIntensity:.65})
 const ribbon=new T.Shape()
 ribbon.moveTo(-.19,-.1);ribbon.lineTo(0,.08);ribbon.lineTo(.19,-.1)
 ribbon.lineTo(.19,-.02);ribbon.lineTo(0,.16);ribbon.lineTo(-.19,-.02);ribbon.closePath()
 const chevron=new T.ShapeGeometry(ribbon).rotateX(-Math.PI/2).rotateY(Math.PI)
 brass.side=T.DoubleSide
 const trailMarks=Array.from({length:9},()=>{
  const arrow=new T.Mesh(chevron,brass)
  scene.add(arrow);return arrow
 })
 function trafficTick(s,dt,pedal){
  const w=s.walk,u=w?T.MathUtils.clamp((w.t-w.turn)/(w.duration-w.turn),0,1):0
  const day=proof.day??(T.MathUtils.smoothstep(s.minute,310,420)*(1-T.MathUtils.smoothstep(s.minute,1060,1180)))
  fleet.update(dt,s.x+.5+u*(w?.u||0),roadZ(s.z+.5+u*(w?.v||0)),day,s,pedal)
 }
 const frustum=new T.Frustum(),proj=new T.Matrix4()
 const parcels=Object.entries(worldRegions).map(([id,m])=>{
  const [x,z]=m.origin
  const bounds=new T.Box3(new T.Vector3(x-2,-1,z-(z<0?7:2)),new T.Vector3(x+18,7,z+16))
  return [id,m,bounds]
 })
 const haze=new T.Fog(0xb0bfb2,47,95)
 scene.fog=haze
 const amber=new T.Color(0xffc088),noon=new T.Color(0xffedcd),sky=new T.Color(0xe0e6ef)
 const fogDay=new T.Color(0xb2baa8),fogNight=new T.Color(0x334967)
 const tracking=new T.Vector2(),goal=new T.Vector2()
 let lastTravel=0,gait=0
 const roofs=Object.values(worldRegions).map(({bounds:[l,n,r,b],origin:[x,z]})=>[x+l,z+n,x+r+1,z+b+1])
 const rainCells=new Map()
 function outsideRain(x,z){
  const key=x+z*512
  let mask=rainCells.get(key)
  if(!mask){
   mask=new Uint8Array(drops.length/6)
   for(let i=0;i<drops.length;i+=6){
    const dx=x+i*13.17%72,dz=z+i*7.113%72
    mask[i/6]=Number(!roofs.some(([l,n,r,b])=>dx+.122>=l&&dx<r&&dz>=n&&dz<b))
   }
   rainCells.set(key,mask)
  }
  return mask
 }
 function render(s,dt=0,trail=[]){
  trailMarks.forEach((arrow,i)=>{
   const p=trail[i],last=trail[i-1]||s
   arrow.visible=!!p
   if(!p)return
   const pulse=Math.max(0,1-Math.abs((time*5%12)-i-1)*.5)
   arrow.scale.setScalar(.87+pulse*.43)
   arrow.position.set(p.x+.5,.126,p.z+.5)
   arrow.rotation.y=Math.atan2(p.x-last.x,p.z-last.z)
  })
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
  const free=s.pickup?.inside,riding=free||driving(s)
  player.visible=!riding
  const w=s.walk,k=w?Math.max(0,(w.t-w.turn)/(w.duration-w.turn)):0,x=free?s.pickup.x:riding?s.haul.x:s.x+.5+(w?.u||0)*k,z=free?s.pickup.z:roadZ(s.z+.5+(w?.v||0)*k)
  const travel=(s.distance||0)+(w?k*Math.hypot(w.u,w.v):0)
  const delta=travel-lastTravel
  if(delta>=0&&delta<1)gait=(gait+delta/strideLength(w?.run))%1
  else if(delta!==0)gait=0
  lastTravel=travel
  const a=s.task||s.work||s.run.action
  const p=a?a.t/a.duration:undefined
  const clip=a?.clip||s.clip||({pickup:'take',eat:'eat',drink:'drink',attack:'attack',interact:'work',stagger:'hurt',death:'die'}[a?.kind]||a?.kind)||(s.walk?s.walk.run?'run':'walk':'idle')
  player.position.set(x,0,z);const turn=s.run.yaw-player.rotation.y
  player.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(dt&&!a?1-Math.exp(-22*dt):1)
  if(clip==='sleep'||clip==='sit'){
   const bed=clip==='sleep',f=Math.min(1,p*5,(1-p)*5),ease=f*f*(3-2*f)
   player.position.lerp(new T.Vector3(bed?25.5:19.5,.47,bed?18:19.5),ease)
   player.rotation.y=bed?0:Math.PI/2
   player.userData.pose(p<.2?(bed?'lie_down':'sit'):p>.8?(bed?'wake':'stand'):clip,time,p<.2?p*5:p>.8?(p-.8)*5:bed?p:1)
  }else player.userData.pose(clip,time,w?gait:p,s.run.carry,dt)
  const f=s.run.foe
  foe.position.set(f.x+.5,0,f.z+.5);foe.rotation.y=f.yaw
  foe.userData.pose(f.hp<=0?'down':f.hit?'stagger':f.attack>=0?'windup':f.speed?'approach':'idle',time,f.hp<=0?Math.min(1,f.down):f.hit?1-f.hit/.5:f.attack>=0?f.attack/1.7:undefined)
  night.visible=s.minute>=900&&s.minute<1220&&(!s.run.fixed||t.calendar[Math.min(29,s.day-1)].watch==='approach')
  const phase=Math.min(1,(s.minute-900)/300)
  night.position.set(22.5,0,s.run.fixed?25+Math.abs(s.minute-1160)/29:28-5*phase)
  night.rotation.y=s.run.fixed&&s.minute>1160?0:Math.PI;night.userData.pose(s.run.fixed?'retreat':phase>=1?'windup':phase>.85?'climb':'approach',time)
  ira.position.set(s.visitor?19.5:23.5,0,s.visitor?23.5:18.5)
  ira.visible=!!s.ira||!!s.visitor;nell.visible=!!s.nell;ira.userData.pose('idle',time);nell.userData.pose('idle',time)
  bowl.visible=!!s.plate;brace.visible=s.run.fixed;brace.rotation.z=s.run.fixed?0:s.minute>=1140?Math.sin(time*13)*.15:.19;debris.visible=!!s.shards;flame.visible=s.fuel>0
  grow(s)
  // Pip crosses the aisle between the stove and the rug, pausing at each end.
  const cycle=time%26
  const toRug=cycle<13,leg=cycle%13,walkTime=Math.min(3,leg),u=walkTime/3
  pip.position.set(20.53,.035,18.69+1.87*(toRug?u:1-u))
  pip.rotation.y=toRug?0:Math.PI
  pip.userData.pose(leg<3?'walk':s.minute>=1200||s.minute<380?'curl':leg<6?'visit':'idle',time,(time*1.61)%1)
  const atStation=s.stage>=2&&x>=48&&x<64&&z>=14&&z<28
  const stationView=atStation&&x>=49&&x<=63&&z>=15&&z<=26
  if(!station&&s.stage>=2&&Math.abs(x-56)<22&&Math.abs(z-20)<18){
   station=forecourt();scene.add(station.g)
   stationPeople=[]
   for(const model of [player,foe])model.traverse(o=>{
    if(o.isMesh&&o.material.isMeshLambertMaterial)stationPeople.push([o,o.material,stationCloth()])
   })
  }
  const day=proof.day??(T.MathUtils.smoothstep(s.minute,310,420)*(1-T.MathUtils.smoothstep(s.minute,1060,1180)))
  convoyView(s,time,dt,x,z)
  pickup(s,day)
  fleet.update(0,x,z,day,s)
  if(station){
   sightline.value.set(x,atStation?.86:-100,z)
   for(const [mesh,regular,local] of stationPeople)mesh.material=atStation?local:regular
   station.g.visible=Math.abs(x-56)<21&&Math.abs(z-20)<17
   station.update(rig.yaw(),day>.6,post.opts.wire)
  }
  meadow.visible=!stationView&&(x<22||x>58||z<8||z>20)
  const opening=s.screen==='opening'
  goal.set(...(proof.focus||(opening?[20,22.8]:[x,z])))
  if(!dt||proof.focus||tracking.distanceToSquared(goal)>16)tracking.copy(goal)
  else tracking.lerp(goal,1-Math.exp(-10*dt))
  rig.follow(tracking.x,tracking.y,proof.clock??time,dt)
  rig.check()
  frustum.setFromProjectionMatrix(proj.multiplyMatrices(rig.cam.projectionMatrix,rig.cam.matrixWorldInverse))
  for(const [id,m,bounds] of parcels){
   const visible=id!=='I'&&!stationView&&m.stage<=s.stage&&Math.abs(x-m.origin[0]-8)<25&&Math.abs(z-m.origin[1]-7)<24
   if(visible&&!regions[id]){regions[id]=m.origin[1]<0?buildOutland(id):buildRegion(id,false,s.stage);if(id==='G')addWindow(regions[id]);scene.add(regions[id])
    const sign=document.createElement('canvas');sign.width=384;sign.height=80
    const ctx=sign.getContext('2d')
    ctx.fillStyle='#3b3428';ctx.fillRect(0,0,384,80)
    ctx.textAlign='center';ctx.fillStyle='#f9e4ae';ctx.font='bold 40px sans-serif'
    ctx.fillText(names[areas.indexOf(id)].toUpperCase(),192,55)
    const label=new T.Mesh(new T.PlaneGeometry(3.15,.66),new T.MeshStandardMaterial({map:Object.assign(new T.CanvasTexture(sign),{colorSpace:T.SRGBColorSpace})}))
    label.position.set(m.origin[1]<0?0:6.5,1.93,m.origin[1]<0?.15:m.bounds[1]+.76);regions[id].userData.walls[0].add(label)}
   if(regions[id]){
    const region=regions[id],{shell,walls}=region.userData
    region.visible=visible&&frustum.intersectsBox(bounds)
    if(visible)region.userData.update?.(s,time,day)
    const outside=shell&&!opening&&(z>=23||x>=27.5||x<18||z<16)
    const behind=(x-22.5)*Math.sin(rig.yaw()*Math.PI/180)+(z-19.5)*Math.cos(rig.yaw()*Math.PI/180)
    if(shell)shell.visible=outside&&behind>0
    walls.forEach((o,i)=>o.visible=!shell?.visible&&Math.cos((rig.yaw()+i*90)*Math.PI/180)>0)
   }
  }
  const tool=clip==='attack'?'poker':a?.id==='bench'||a?.id==='build'||a?.id==='M04'?'hammer':a?.id?.startsWith('plot')||a?.id==='M06'?'spade':a?.id==='clear'||a?.id==='M05'?'pot brush':s.run.lamp&&!s.run.carry&&!a&&(s.minute>=1080||s.minute<360)?'hand torch':''
  for(const [name,o] of Object.entries(gear))o.visible=!riding&&tool===name
  if(driving(s)){
   const marker=trailMarks[0]
   marker.visible=true;marker.position.set(contract(s).goal,.27+.075*Math.cos(time*3),24.35)
   marker.rotation.y=Math.PI
  }
  latch.visible=s.minute>=480&&s.minute<1200&&!s.run.fixed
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
  const light=opening?.42:day
  const storm=s.weather==='Storm',snow=s.weather==='Snow',fog=s.weather==='Fog'
  const cloud=storm?.85:s.weather==='Rain'?.52:fog||snow?.64:s.weather==='Overcast'?.4:0
  const altitude=Math.max(0,Math.sin((s.minute-360)*Math.PI/780))
  const twilight=1-T.MathUtils.smoothstep(altitude,.12,.75)
  const autumn=s.day>=15&&s.day<=21?1:0
  weatherMotion.value.set(time,storm?1.8:.78+cloud*.45,autumn,snow?1:0)
  haze.color.copy(fogNight).lerp(fogDay,light)
  haze.near=rig.distance-(fog?5:1);haze.far=rig.distance+(fog?25:storm?39:62)
  renderer.toneMappingExposure=atStation?1.38:1.26
  sun.intensity=1.37+light*(2.34-cloud*1.47)
  fill.intensity=1.46+light*(.39+cloud*.56)
  sun.color.copy(noon).lerp(amber,twilight*(1-cloud)).lerp(fogNight,(1-light)*.63)
  if(light<1)sun.color.lerp(sky,.33*(1-light))
  fill.color.set(0x91b3dc).lerp(sky,light)
  fill.groundColor.set(0x847979)
  hearth.visible=reading.visible=!atStation&&s.lights
  lamp.visible=!atStation
  const outside=s.hook==='porch'
  lamp.intensity=s.lights?(clip==='sleep'?4:outside?5:12-4*light):0
  porch.visible=!atStation;beam.visible=true
  const warning=s.minute>=900&&s.minute<1200&&!s.run.fixed
  const pulse=warning?.5+.5*Math.sin(time*3):0
  porch.intensity=s.lights?(outside?19:12)*((1-light)+pulse*.44):0
  porch.color.set(warning?0xff983d:0xffbe70)
  glass.visible=!atStation&&porch.intensity>0
  beam.intensity=!riding&&tool==='hand torch'?39*(1-day):0
  if(beam.visible&&beam.intensity){
   beam.position.set(0,.342,0)
   gear['hand torch'].localToWorld(beam.position)
   beam.target.position.set(x+3.6*Math.sin(s.run.yaw),.04,z+3.6*Math.cos(s.run.yaw))
  }
  lines.visible=['Rain','Storm','Snow'].includes(s.weather)
  wetness.value=lines.visible&&s.weather!=='Snow'?1:0
  if(lines.visible){
   const left=Math.floor(x/32)*32-20,top=Math.floor(z/32)*32-20
   const mask=outsideRain(left,top)
   for(let i=0;i<drops.length;i+=6){
    const dx=left+i*13.17%72,dz=top+i*7.113%72
    const y=mask[i/6]?6-(time*(snow?1.2:storm?10:7)+i*.141)%6:-4
    drops[i]=dx;drops[i+1]=y;drops[i+2]=dz
    drops[i+3]=dx+.122;drops[i+4]=y+(s.weather==='Snow'?.05:.48);drops[i+5]=dz
   }
   rain.attributes.position.needsUpdate=true
  }
  // Pin the shadow projection to a stable world origin while walking.
  const sx=Math.round(x/2)*2,sz=Math.round(z/2)*2
  const stamp=[sx,sz,clip,rig.yaw(),Math.round(day*100),Math.round(altitude*50),Math.floor(time*(post.constrained?3:6))].join('/')
  if(last!==stamp){
   last=stamp
   sun.target.position.set(sx,0,sz);sun.position.set(sx-35,13+altitude*12,sz+11+altitude*6)
   renderer.shadowMap.needsUpdate=true
  }
  post.draw(scene,proof.clock??time,!atStation)
 }
 return {post,proof,traffic:fleet,trafficTick,get station(){return station},render,scene,renderer,rig,project,regions,grid,player,pip}
}
