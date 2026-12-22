import * as T from 'three'
import {tuning as t} from '../config/tuning.ts'
const p=t.projection,rad=Math.PI/180,pitch=p.pitchDeg*rad
const distance=p.viewTiles/(2*p.aspect*Math.tan(p.lensStops[0]*rad/2))
let index=0
const bearing=()=>p.yawStops[index]*rad
export function direction(right:number,forward:number){
 const a=bearing(),k=Math.hypot(right,forward)||1
 return [Math.round((right*Math.cos(a)-forward*Math.sin(a))/k),Math.round((-right*Math.sin(a)-forward*Math.cos(a))/k)]
}
export function isoCamera(){
 const cam=new T.PerspectiveCamera(p.lensStops[0],p.aspect,p.near,p.far)
 const target=new T.Vector3(),offset=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0))
 let lens=1,scale=1,frame=0
 const fov=()=>2*Math.atan(Math.tan(p.lensStops[0]*rad/2)/scale)/rad
 function orient(){
  const a=bearing()
  offset.set(Math.sin(a)*Math.cos(pitch),Math.sin(pitch),Math.cos(a)*Math.cos(pitch)).multiplyScalar(distance)
  cam.rotation.set(-pitch,a,0,'YXZ')
  cam.position.copy(target).add(offset);cam.updateMatrixWorld()
 }
 orient()
 console.info('STILL HOME • long lens', {pitch:p.pitchDeg,yaw:p.yawStops[index],distance,fov:cam.fov})
 function turn(steps=1){index=(index+Math.trunc(steps)%4+4)%4;orient()}
 function follow(x:number,z:number,seconds=0,dt=0){
  const wanted=p.zoomLevels[lens]
  if(scale!==wanted){
   scale=dt?T.MathUtils.damp(scale,wanted,10,dt):wanted
   if(Math.abs(scale-wanted)<.001)scale=wanted
   cam.fov=fov()
   cam.updateProjectionMatrix()
  }
  const a=seconds*Math.PI*2/p.loopSeconds
  target.set(x+Math.sin(a)*p.driftMetres,0,z+Math.sin(a*2)*p.driftMetres)
  cam.position.copy(target).add(offset);cam.updateMatrixWorld()
 }
 function check(){
  frame++
  const error=cam.position.distanceTo(target.clone().add(offset))
  if(!(error<p.positionEpsilon&&Math.abs(cam.rotation.x+pitch)<1e-7&&cam.rotation.y===bearing()&&Math.abs(cam.fov-fov())<1e-6))throw Error('Camera drift at frame '+frame)
 }
 function setZoom(v:number){
  lens=p.zoomLevels.reduce((a,b,i)=>Math.abs(v-b)<Math.abs(v-p.zoomLevels[a])?i:a,0)
 }
 function zoomBy(dir:number){lens=T.MathUtils.clamp(lens+Math.sign(dir),0,p.zoomLevels.length-1)}
 function pick(u:number,v:number){
  ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),cam)
  const pt=ray.ray.intersectPlane(plane,new T.Vector3())!
  return [Math.floor(pt.x+1e-7),Math.floor(pt.z+1e-7)]
 }
 return {cam,turn,follow,check,setZoom,pick,zoomBy,zoom:()=>p.zoomLevels[lens],yaw:()=>p.yawStops[index],distance}
}
