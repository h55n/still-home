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
 const regions={},player=actor(),pip=actor('pip')
 pip.position.set(20.48,.03,20.47)
 scene.add(player,pip)
 const r=randomStream(568),field=new T.Group()
 block(field,0x636542,40,-.24,21,154,.34,115)
 for(let i=0;i<9200;i++){
  const x=r()*114-17,z=r()*76-17
  if(x>16&&z>14&&x<32&&z<28)continue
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
 let last='',time=0
 function render(s,dt=0){
  time+=dt
  const x=s.x+.5,z=s.z+.5
  const a=s.run.action
  const p=a?a.t/a.duration:undefined
  const clip=s.clip||({pickup:'take',eat:'eat',drink:'drink',attack:'attack',interact:'work',stagger:'hurt',death:'die'}[a?.kind]||a?.kind)||(s.walk?'walk':s.run.carry?'carry':'idle')
  player.position.set(x,0,z);player.rotation.y=s.run.yaw
  player.userData.pose(clip,time,p,s.run.carry)
  pip.userData.pose('idle',time)
  rig.follow(x,z)
  rig.check()
  for(const [id,m] of Object.entries(t.regions)){
   const visible=id==='G'
   if(visible&&!regions[id]){regions[id]=buildRegion(id);scene.add(regions[id])}
   if(regions[id])regions[id].visible=visible
  }
  const day=T.MathUtils.smoothstep(s.minute,310,420)*(1-T.MathUtils.smoothstep(s.minute,1060,1180))
  sun.intensity=.36+day*4.55;fill.intensity=.63+day*.59
  sun.color.set(0x839ace).lerp(new T.Color(0xffe3b1),day)
  fill.color.set(0x869dd4).lerp(new T.Color(0xd9e3fe),day)
  lamp.intensity=s.lights?(day?4:9):0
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
