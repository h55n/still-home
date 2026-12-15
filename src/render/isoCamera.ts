import * as T from 'three'
import {tuning as t} from '../config/tuning.ts'
const p=t.projection, yaw=p.yawDeg*Math.PI/180,pitch=p.pitchDeg*Math.PI/180
const offset=new T.Vector3(Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(p.offsetUnits)
// Round after rotation so diagonals select cardinal grid cells.
export function direction(right:number,forward:number){
 const k=Math.hypot(right,forward)||1
 return [Math.round((right*Math.cos(yaw)-forward*Math.sin(yaw))/k),Math.round((-right*Math.sin(yaw)-forward*Math.cos(yaw))/k)]
}
export function isoCamera(){
 const w=p.viewTiles/2,h=w*9/16
 const cam=new T.OrthographicCamera(-w,w,h,-h,p.near,p.far)
 const target=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0))
 cam.position.copy(offset);cam.lookAt(target)
 const q=cam.quaternion.clone()
 let frame=0
 function follow(x:number,z:number){
  target.set(x,0,z)
  cam.position.copy(target).add(offset)
  cam.updateMatrixWorld()
 }
 function check(){
  frame++
  const error=cam.position.distanceTo(target.clone().add(offset)),angle=1-Math.abs(q.dot(cam.quaternion))
  if(!(error<=p.positionEpsilon && angle<=p.quaternionEpsilon && cam.zoom>=p.zoomMin && cam.zoom<=p.zoomMax))throw Error(JSON.stringify({frame,error,angle,zoom:cam.zoom}))
 }
 function setZoom(v:number){cam.zoom=T.MathUtils.clamp(v,p.zoomMin,p.zoomMax);cam.updateProjectionMatrix()}
 function pick(u:number,v:number){
  ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),cam)
  const pt=ray.ray.intersectPlane(plane,new T.Vector3())!
  return [Math.floor(pt.x), Math.floor(pt.z)]
 }
 return {cam,follow,check,setZoom,pick,zoom:()=>cam.zoom}
}
