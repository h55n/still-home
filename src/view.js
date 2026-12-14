import {domestic} from './domestic.js'
import {roomAt} from './valley.js'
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
import {props} from './props.js'
import {rig} from './camera.js'

export function view(site,block,walls){
 const canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.1
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(89,16/9,.05,150)
 cam.layers.enable(1);cam.layers.enable(2)
 const shell=kit.group(scene),inside=kit.group(scene),base=kit.group(scene)
 const home=house({...kit,site,block,base,shell,inside})
 home.paint.forEach(m=>m.material=m.material.clone())
 for(let g of [shell,inside,base])kit.batch(g)
 const landscape=land(scene,block),grow=garden(scene,site,block)
 const visit=village(scene,block,site)
 const finishMaterials=surfaces(scene,base,shell)
 const electric=[],shades=[]
 for(let g of [base,inside,shell])g.traverse(m=>{if(m.material?.isMeshBasicMaterial)electric.push(m.material);if(m.material?.name==='litShade')shades.push(m.material)})
 const animateHome=keepsakes(inside,shell,scene),walk=person(scene)
 // Never bake a moving silhouette into the stationary fixture maps.
 const moving=[]
 for(const name of ['Walker','The Hollow']){
  scene.getObjectByName(name).traverse(o=>{if(o.castShadow)moving.push(o)})
 }
 const sun=new T.DirectionalLight(0xffdaa1,2)
 scene.add(sun,sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,far:85})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.bias=-.00018
 const disc=new T.Mesh(new T.SphereGeometry(2,32,16),new T.MeshBasicMaterial({color:0xe8efff,fog:false}))
 scene.add(disc)
 const animateRoom=domestic(scene,inside,home),objects=props(scene,site,block)
 const lights=lighting(renderer,scene),particles=weatherFX(scene),post=lens(renderer,scene,cam)
 const approach=hollow(scene,inside),camera=rig(cam,walls)
 let last='',time=0
 scene.fog=new T.FogExp2(0x152435,.05)
 scene.background=new T.Color()
 function render(s,dt,vx,vz){
  wind.value=time+=dt
  const {x,z,minute,weather}=s
  const day=T.MathUtils.smoothstep(Math.sin((minute-360)*Math.PI/720),-.15,.66)
  const room=roomAt(x,z),cut=Math.abs(x)<6&&Math.abs(z)<4.5
  visit(room,s,dt);approach(s,time);objects(s,time)
  const floor=room?.1:cut||Math.abs(x)<2.3&&z>4&&z<6.6?.15:Math.abs(x-10)<6&&Math.abs(z-24)<5?.055:0
  walk(s,dt,vx,vz,floor);grow(s);animateHome(s,time)
  home.paint.forEach(m=>m.material.color.set(s.paint));home.dirt.visible=s.clean<75;home.damage.visible=s.roof<80||s.breach
  const high=s.settings.quality!=='Low',key=[innerWidth,innerHeight,high].join()
  if(key!==last){
   last=key
   const w=Math.min(innerWidth,innerHeight*16/9)
   renderer.setPixelRatio(Math.min(1,devicePixelRatio,(high?1600:960)/w));renderer.setSize(Math.round(w),Math.round(w*9/16),false)
   post.resize(high)
  }
  const focus=camera(s,dt,vx,vz,floor)
  const wet=['Rain','Storm','Snow'].includes(weather),snow=weather==='Snow',storm=weather==='Storm'
  sun.color.set(0x86baff).lerp(new T.Color(0xffeed6),day)
  sun.intensity=(.48+day*(wet?1.35:2.1))*(storm?.57:1)
  sun.target.position.set(Math.round(x),0,Math.round(z))
  sun.position.copy(sun.target.position).add(new T.Vector3(-19,10+day*15,-10))
  disc.position.subVectors(sun.position,sun.target.position).normalize().multiplyScalar(85).add(cam.position)
  scene.fog.color.set(0x142335).lerp(new T.Color(wet?0x8399a6:0xa9b8bf),day)
  scene.background.copy(scene.fog.color)
  scene.fog.density=weather==='Fog'?.088:wet?.054:.037
  landscape.ground.material.color.setRGB(...(snow?[2.65,2.8,3.25]:[1,1,1]))
  landscape.ground.material.roughness=wet?.25:.94
  landscape.grass.material.color.set(snow?0xcdd9de:s.day%28>=14?0xdbad75:0xffffff)
  const power=s.lights&&s.power>0&&s.grid>0
  electric.forEach(m=>m.color.setScalar(power?2.12:.045))
  for(const m of shades)m.emissive.set(0xffb361).multiplyScalar(power?1.52:0)
  finishMaterials(wet&&!snow,time)
  animateRoom(s,time,dt,cut,day)
  const bake=lights(s,cut,day,power,time)
  if(bake)for(const o of moving)o.castShadow=false
  particles(s,time,cut,day,room)
  try{post.draw(time,focus,wet&&!snow)}
  finally{if(bake)for(const o of moving)o.castShadow=true}
 }
 function invalidate(){
  renderer.setRenderTarget(null);renderer.resetState();renderer.autoClear=true
  post.invalidate();last=''
  scene.traverse(o=>{if(o.shadow)o.shadow.needsUpdate=true})
 }
 return {scene,cam,render,renderer,invalidate}
}
