import {revealAt,roomAt} from './valley.js'
import {hollow} from './hollow.js'
import {lens} from './lens.js'
import {surfaces} from './surfaces.js'
import {lighting} from './lighting.js'
import {weatherFX} from './weather.js'
import * as T from 'three'
import * as kit from './kit.js'
import {house} from './house.js'
import {garden} from './garden.js'
import {village} from './village.js'
import {land,wind} from './land.js'
import {keepsakes} from './keepsakes.js'
import {person} from './person.js'
export function view(site,block){
 const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.1
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,150)
 const shell=kit.group(scene),inside=kit.group(scene),base=kit.group(scene)
 const home=house({...kit,site,block,base,shell,inside})
 home.paint.forEach(m=>m.material=m.material.clone())
 for(let g of [shell,inside,base])kit.batch(g)
 const landscape=land(scene,block),grow=garden(scene,site,block)
 const visit=village(scene,block,site)
 const finishMaterials=surfaces(scene,base,shell)
 const electric=[],shades=[]
 for(let g of [base,inside,shell])g.traverse(m=>{if(m.material?.isMeshBasicMaterial)electric.push(m.material);if(m.material?.name==='litShade')shades.push(m.material)})
 // Open a small sightline through tall foreground objects behind the walker.
 const focus={value:new T.Vector3()}
 const seen=new Set()
 scene.traverse(o=>{
  let m=o.material
  if(!m||seen.has(m))return
  seen.add(m)
  const prev=m.onBeforeCompile
  m.onBeforeCompile=function(shader,renderer){
   prev.call(this,shader,renderer)
   shader.uniforms.eyePoint=focus
   shader.vertexShader='varying vec3 rel;uniform vec3 eyePoint;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nrel=mvPosition.xyz-(viewMatrix*vec4(eyePoint,1.)).xyz;')
   shader.fragmentShader='varying vec3 rel;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(rel.z>1. && (rel.y*.853+rel.z*.521)>-.55 && length(rel.xy*vec2(1.,.77))<1.55 && mod(gl_FragCoord.x+gl_FragCoord.y*2.,5.)>1.)discard;`)
  }
 })
 for(const [x,z,w,d] of [[-2.69,-1.287,4.2,2.6],[-4.68,2.42,3.3,5],[2.84,-2.84,4.3,5.2],[-2.88,2.46,2.3,3.1],[-1.13,3.7,3.3,1.6],[4.8,1.24,4,2.4],[-3,-3.8,8,2.7]])kit.shade(inside,x,.196,z,w,d)
 for(const [x,z,w,d] of [[-7,10,9,4.8],[4.9,5.8,3.7,3.7],[-4,5.4,4,2.7],[0,0,26,20],[10,24,14,9]])kit.shade(scene,x,.025,z,w,d)
 for(const [x,z] of [[-3.5,4.9],[3.5,4.9],[6.35,2.36],[6.35,-2.17]]){
  let mist=new T.Sprite(new T.SpriteMaterial({map:kit.halo,color:0xff9d47,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  mist.scale.setScalar(6);mist.position.set(x,1.95,z);shell.add(mist)
 }
 const animateHome=keepsakes(inside,shell,scene),walk=person(scene)
 const sky=new T.HemisphereLight(0xc9dafa,0xaca084,1),sun=new T.DirectionalLight(0xffdaa1,2)
 scene.add(sky,sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,far:85});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035;sun.shadow.bias=-.00018
 const island=new T.PointLight(0x9bf5c5,34,8,1.68)
 island.position.set(10,3.62,24);scene.add(island)
 const lights=lighting(renderer,scene),particles=weatherFX(scene),post=lens(renderer,scene,cam)
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 const approach=hollow(scene,inside)
 const fixedChildren=scene.children.length
 let zoom=14.8,last='',time=0,center=new T.Vector3(-2.7,1,2.7)
 canvas.addEventListener('wheel',e=>zoom=T.MathUtils.clamp(zoom+Math.sign(e.delta)*1.15,8,26))
 scene.fog=new T.Fog(0x617681,60,90)
 const skyNight=new T.Color('#7598d1'),skyDay=new T.Color('#e0ebff'),fogNight=new T.Color('#102037'),fogDay=new T.Color('#d9cda9')
 function render(s,dt,vx,vz,title){
  wind.value=time+=dt
  const {x,z,minute,weather}=s
  const room=revealAt(x,z)
  visit(room);approach(s,time)
  const floor=roomAt(x,z)?.1:Math.abs(x)<6&&Math.abs(z)<4.56||Math.abs(x)<2.3&&z>4&&z<6.6?.15:0
  walk(s,dt,vx,vz,floor);grow(s);animateHome(s,time)
  const cut=(Math.abs(x)<6.05&&Math.abs(z)<4.58)||(Math.abs(x)<2&&z>4&&z<5.8)
  shell.visible=!cut;inside.visible=cut
  focus.value.set(x,.98,z)
  home.paint.forEach(m=>m.material.color.set(s.paint));home.dirt.visible=s.clean<75;home.damage.visible=s.roof<80||s.breach
  let high=s.settings.quality!=='Low',key=[innerWidth,innerHeight,high].join()
  if(key!==last){
   last=key;renderer.setPixelRatio(Math.min(high?2:.78,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
   post.resize(high);renderer.shadowMap.autoUpdate=true;renderer.shadowMap.needsUpdate=true
  }
  const aspect=innerWidth/innerHeight,h=(title?14.5:zoom)*.5*Math.max(1,1.38/aspect)
  Object.assign(cam,{left:-h*aspect,right:h*aspect,top:h,bottom:-h});cam.updateProjectionMatrix()
  let goal=title?new T.Vector3(-2.7,1,2.7):new T.Vector3(x,cut?.86:2.24,z)
  center.lerp(goal,s.settings.motion?1-Math.exp(-dt*6):1)
  cam.position.copy(center).add(new T.Vector3(34,31,38));cam.lookAt(center)
  const day=T.MathUtils.smoothstep(Math.sin((minute-360)*Math.PI/720),-.22,.48)
  const wet=['Rain','Storm','Snow'].includes(weather),snow=weather==='Snow',storm=weather==='Storm'
  if(room){
   island.position.set(room.x-.92,2.31,room.z-.54)
   island.color.set(room.id==='station'?0xabe2db:0xffc58d)
   island.intensity=16-day*8
  }else{
   island.position.set(10,3.62,24);island.color.set(0x9bf5c5);island.intensity=36*(1-day)
  }
  sky.color.copy(skyNight).lerp(skyDay,day);sky.intensity=.29+day*(wet?.67:.93)
  sky.groundColor.set(0x4c5064).lerp(new T.Color(0xbba885),day)
  sun.color.set(0x82afff).lerp(new T.Color(minute>970||minute<480?0xffbf76:0xffe0ab),day)
  sun.intensity=.68+day*(weather==='Clear'?2.22:.7)+(storm&&time%13<.14?4:0)
  sun.target.position.set(Math.round(x*4)/4,0,Math.round(z*4)/4);sun.position.copy(sun.target.position).add(new T.Vector3(-19,12+day*11,-10))
  scene.fog.color.copy(fogNight).lerp(fogDay,day)
  scene.fog.near=weather==='Fog'?48:56;scene.fog.far=weather==='Fog'?70:wet?82:95
  landscape.ground.material.roughness=wet?.55:.94
  landscape.grass.material.color.set(snow?0xcdd9de:s.day%28>=14?0xdbad75:0xffffff)
  const power=s.lights&&s.power>0&&s.grid>0
  for(const o of shell.children)if(o.isSprite)o.material.opacity=power?.68-day*.43:0
  electric.forEach(m=>m.color.setScalar(power?2.12:.045))
  for(const m of shades)m.emissive.set(0xffb361).multiplyScalar(power?1.52:0)
  finishMaterials(wet&&!snow,time)
  lights(s,cut,day,power);particles(s,time,cut,day,room)
  if(sun.userData.room!==room||sun.userData.cut!==cut||Math.abs(day-(sun.userData.day??0))>.04||Math.hypot(x-(sun.userData.x??0),z-(sun.userData.z??0))>(high?1:5)){
   sun.shadow.needsUpdate=true;Object.assign(sun.userData,{room,cut,x,z,day})
  }
  // The controller appends its persistent decor group, followed by an optional preview.
  const ghost=scene.children[fixedChildren+1]
  if(ghost)ghost.traverse(o=>o.layers.set(1))
  const decor=scene.children[fixedChildren]
  decor?.traverse(o=>{if(o.material?.name==='placedShade')o.material.emissive.set(0xffb866).multiplyScalar(power?1.5:0)})
  const revision=[cut,room?.id,s.power<=0,!s.grid,s.breach,s.ward,s.reinforced,power,s.weather,s.paint,s.clean<75,s.roof<80,s.capacity,s.solar,s.found.length,s.day,
   Math.round(day*40),minute>970||minute<480,storm&&time%13<.14,decor?.visible,JSON.stringify(s.placed),
   ...s.plots.map(p=>p.crop+p.growth)].join(',')
  post.draw(time,focus.value,revision)
 }
 function invalidate(){
  renderer.setRenderTarget(null);renderer.resetState();renderer.autoClear=true
  cam.layers.set(0);post.invalidate();last=''
  scene.traverse(o=>{if(o.shadow)o.shadow.needsUpdate=true})
 }
 return {scene,cam,render,renderer,invalidate}
}
