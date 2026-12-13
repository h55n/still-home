import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {halo} from './kit.js'
export function lighting(renderer,scene){
 // Three r180 normally expands nine cube lookups per point light. A
 // four-tap tetrahedral PCF kernel keeps the soft radius with less shader work.
 const chunk=T.ShaderChunk.shadowmap_pars_fragment
 const start=chunk.indexOf('shadow = (',chunk.indexOf('float getPointShadow('))
 const end=chunk.indexOf('#else',start)
 if(start>=0&&end>start)T.ShaderChunk.shadowmap_pars_fragment=chunk.slice(0,start)+`
    shadow = .25 * (
     texture2DCompare(shadowMap,cubeToUV(bd3D+offset.xyy,texelSize.y),dp)+
     texture2DCompare(shadowMap,cubeToUV(bd3D+offset.yxy,texelSize.y),dp)+
     texture2DCompare(shadowMap,cubeToUV(bd3D+offset.yyx,texelSize.y),dp)+
     texture2DCompare(shadowMap,cubeToUV(bd3D+offset.xxx,texelSize.y),dp));
 `+chunk.slice(end)
 const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer)
 scene.environment=pmrem.fromScene(room,.035).texture
 pmrem.dispose();room.dispose()
 const moon=new T.DirectionalLight(0x719fe9,.44)
 moon.position.set(7,5,4);scene.add(moon)
 // Reuse shadow atlases across the cutaway. Each slot corresponds to one visible source.
 const fixtures=[[-3.5,2.16,-2.8,17],[4.41,1.36,-3.73,8],[-3.86,1.46,.9,12],[1.31,2.1,5.14,14]]
 const windows=[[-3.23,1.92,-4.98,4],[3.05,1.92,-4.98,4],[-6.48,1.92,-2.45,4],[-6.48,1.92,1.6,4],
   [-3.5,1.92,5.04,6],[3.5,1.92,5.04,6],[6.54,1.92,-2.17,6],[6.54,1.92,2.36,6]]
 const slots=Array.from({length:9},()=>{
  const light=new T.PointLight(0xffbc79,1,6.5,1.79)
  light.castShadow=true
  const shadow=light.shadow
  shadow.mapSize.set(1024,1024);shadow.radius=3;shadow.normalBias=.025;shadow.bias=-.0025
  shadow.camera.near=.105;shadow.camera.far=6.5;shadow.camera.updateProjectionMatrix()
  shadow.autoUpdate=false;shadow.needsUpdate=true;shadow.intensity=.78
  const sprite=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffac50,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  sprite.scale.setScalar(3.2);light.add(sprite);scene.add(light)
  return light
 })
 let stamp=''
 return (s,cut,day,power)=>{
  scene.environmentIntensity=.11+day*.24
  moon.intensity=.43-day*.22
  const lamps=s.placed.filter(p=>p.kind==='Lamp')
  const key=[cut,s.placed.length,s.capacity,s.solar,s.roof<80,s.found.length,...lamps.map(p=>p.x+':'+p.z)].join()
  const sources=cut?[...fixtures,...lamps.map(p=>[p.x,1.46,p.z,7]),...windows.slice(0,4)]:
    [fixtures[3],...windows.slice(4),...windows.slice(0,4)]
  slots.forEach((light,i)=>{
   const [x,y,z,w]=sources[i]||[0,0,0,0]
   if(key!==stamp||light.position.x!==x||light.position.z!==z){
    light.position.set(x,y,z)
    light.shadow.needsUpdate=true
    light.color.set(w<=6?0xffcc8c:0xffb36a)
   }
   light.intensity=power?w:0
   light.children[0].material.opacity=power&&w>6?.22:0
  })
  stamp=key
 }
}
