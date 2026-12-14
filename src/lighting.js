import * as T from 'three'
import {buildings} from './valley.js'
export function lighting(renderer,scene){
 // Stationary fixtures share the same interior shell through every doorway.
 const fixtures=[]
 function bulb(x,y,z,color,watts,range,switched=false,shadow=false){
  const p=new T.PointLight(color,watts,range,2)
  p.position.set(x,y,z);scene.add(p)
  if(shadow){
   p.castShadow=true;p.shadow.mapSize.set(384,384)
   Object.assign(p.shadow,{autoUpdate:false,needsUpdate:true,bias:-.003,normalBias:.025})
   p.shadow.camera.near=.12;p.shadow.camera.updateProjectionMatrix()
  }
  fixtures.push({p,watts,switched})
  return p
 }
 bulb(4.77,2.54,2.02,0xffd59e,7,4,true)
 bulb(-1.18,2.52,2.88,0xffc582,6,4,true)
 bulb(-3.5,2.16,-2.8,0xffc28c,13,6,true,true)
 bulb(4.41,1.36,-3.73,0xffb472,7,5,true,true)
 bulb(-3.86,1.46,.9,0xffb578,8,5,true,true)
 bulb(1.31,2.1,5.14,0xffb578,13,6,true,true)
 for(const x of [-3.5,3.5])bulb(x,1.9,5.08,0xffb974,4,4,true)
 for(const {x,z} of buildings)bulb(x-.92,2.32,z-.54,0xaad6df,9,5)
 bulb(10,3.76,22,0x94e1dc,52,12)
 bulb(1,5.3,15.9,0xffb36b,105,12)
 const fire=bulb(-4.3,.79,-3.18,0xff842b,0,3)
 let last
 return (s,cut,day,power,t)=>{
  for(const {p,watts,switched} of fixtures){
   p.intensity=switched&&!power?0:watts
   if(last!==s.placed.length)p.shadow.needsUpdate=true
  }
  last=s.placed.length
  fire.intensity=s.heater?3.8+.36*Math.sin(t*10):0
  return fixtures.some(({p})=>p.castShadow&&p.shadow.needsUpdate)
 }
}
