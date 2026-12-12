import * as T from 'three'
import * as kit from './kit.js'
import {house} from './house.js'
import {garden} from './garden.js'
import {village} from './village.js'
import {land,wind} from './land.js'
import {keepsakes} from './keepsakes.js'
import {person} from './person.js'
export function view(site,block){
 const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,150)
 const shell=kit.group(scene),inside=kit.group(scene),base=kit.group(scene)
 const home=house({...kit,site,block,base,shell,inside})
 home.paint.forEach(m=>m.material=m.material.clone())
 for(let g of [shell,inside,base])kit.batch(g)
 const landscape=land(scene,block),grow=garden(scene,site,block)
 village(scene,block,site)
 const electric=[]
 for(let g of [base,inside,shell])g.traverse(m=>{if(m.material?.isMeshBasicMaterial)electric.push(m.material)})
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
 const lamps=[]
 for(let [x,y,z,w] of [[-3.5,2.23,-2.8,23],[4.41,1.58,-3.73,13],[-3.86,1.64,.9,17],[1.31,2.1,4.9,19],[2,2.36,1.8,9],[0,1,0,6]]){
  let light=new T.PointLight(0xffb25e,w,6.8,1.7)
  light.position.set(x,y,z);scene.add(light)
  const sprite=new T.Sprite(new T.SpriteMaterial({map:kit.halo,color:0xffa544,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  sprite.scale.setScalar(4);light.add(sprite);sprite.position.set(.18,.16,.18);lamps.push({light,w,sprite})
 }
 let positions=new Float32Array(1700*6)
 for(let i=0;i<positions.length;i+=6){positions[i]=kit.rnd()*32-16;positions[i+1]=kit.rnd()*13;positions[i+2]=kit.rnd()*32-16}
 let rainGeo=new T.BufferGeometry()
 rainGeo.setAttribute('position',new T.BufferAttribute(positions,3))
 let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc8deec,transparent:true,opacity:.23,depthWrite:false}));rain.frustumCulled=false;scene.add(rain)
 let zoom=14.8,last='',time=0,center=new T.Vector3(-2.7,1,2.7)
 canvas.addEventListener('wheel',e=>zoom=T.MathUtils.clamp(zoom+Math.sign(e.delta)*1.15,8,26))
 scene.fog=new T.Fog(0x617681,60,90)
 const skyNight=new T.Color('#7598d1'),skyDay=new T.Color('#e0ebff'),fogNight=new T.Color('#102037'),fogDay=new T.Color('#d9cda9')
 function render(s,dt,vx,vz,title){
  wind.value=time+=dt
  const {x,z,minute,weather}=s
  const floor=Math.abs(x)<6&&Math.abs(z)<4.56||Math.abs(x)<2.3&&z>4&&z<6.6?.15:0
  walk(s,dt,vx,vz,floor);grow(s);animateHome(s,time)
  const cut=(Math.abs(x)<6.05&&Math.abs(z)<4.58)||(Math.abs(x)<2&&z>4&&z<5.8)
  shell.visible=!cut;inside.visible=cut
  focus.value.set(x,.98,z)
  home.paint.forEach(m=>m.material.color.set(s.paint));home.dirt.visible=s.clean<75;home.damage.visible=s.roof<80
  let high=s.settings.quality!=='Low',key=[innerWidth,innerHeight,high].join()
  if(key!==last){
   last=key;renderer.setPixelRatio(Math.min(high?1.5:.78,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
   renderer.shadowMap.autoUpdate=high;renderer.shadowMap.needsUpdate=true
  }
  const aspect=innerWidth/innerHeight,h=(title?14.5:zoom)*.5*Math.max(1,1.38/aspect)
  Object.assign(cam,{left:-h*aspect,right:h*aspect,top:h,bottom:-h});cam.updateProjectionMatrix()
  let goal=title?new T.Vector3(-2.7,1,2.7):new T.Vector3(x,cut?.86:2.24,z)
  center.lerp(goal,s.settings.motion?1-Math.exp(-dt*6):1)
  cam.position.copy(center).add(new T.Vector3(34,31,38));cam.lookAt(center)
  const day=T.MathUtils.smoothstep(Math.sin((minute-360)*Math.PI/720),-.22,.48)
  const wet=['Rain','Storm','Snow'].includes(weather),snow=weather==='Snow',storm=weather==='Storm'
  island.intensity=36*(1-day);sky.color.copy(skyNight).lerp(skyDay,day);sky.intensity=.66+day*(wet?.96:1.16)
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
  electric.forEach(m=>m.color.setScalar(power?1:.08))
  lamps.forEach(({light,w,sprite},i)=>{
   let on=power
   if(i===5){
    const lamp=s.placed.find(p=>p.kind==='Lamp')
    on=on&&lamp&&cut
    if(lamp)light.position.set(lamp.x,1.8,lamp.z)
   }
   light.intensity=on?w:0;sprite.material.opacity=on&&i!==4?.47:0
  })
  rain.visible=wet
  if(wet){
   rain.material.opacity=snow?.7:storm?.37:.23
   for(let i=0;i<positions.length;i+=6){
    let a=positions[i],b=positions[i+1],c=positions[i+2]
    b-=dt*(snow?1.3:12);a+=dt*(storm?5:.86)
    if(b<0||a>x+16||a<x-16||Math.abs(c-z)>16){b=13;a=x+Math.random()*32-16;c=z+Math.random()*32-16}
    positions[i]=a;positions[i+1]=b;positions[i+2]=c
    let len=(Math.abs(a)<6&&Math.abs(c)<4.6 || cut && Math.abs(a-b*1.097)<6.3 && Math.abs(c-b*1.226)<4.9)?0:snow?.065:storm?.59:.35
    positions[i+3]=a-len*(storm?.42:.1);positions[i+4]=b+len;positions[i+5]=c
   }
   rainGeo.attributes.position.needsUpdate=true
  }
  if(!high && (sun.userData.cut!==cut || Math.hypot(x-(sun.userData.x??0),z-(sun.userData.z??0))>6)){
   renderer.shadowMap.needsUpdate=true;Object.assign(sun.userData,{cut,x,z})
  }
  renderer.render(scene,cam)
 }
 return {scene,cam,render,renderer}
}
