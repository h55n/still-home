import {textured} from './surfaces.js'
import * as T from 'three'
let seed=83832
export const rnd=()=> (seed=seed*16807%2147483647)/2147483647
export function texture(size,draw){
 const c=document.createElement('canvas'); c.width=c.height=size;draw(c.getContext('2d',{willReadFrequently:true}),size)
 const m=new T.CanvasTexture(c); m.wrapS=m.wrapT=T.RepeatWrapping;return m
}
const grain=texture(512,(ctx,n)=>{
 ctx.fillStyle='#ddd';ctx.fillRect(0,0,n,n)
 for(let i=0;i<72000;i++){
  ctx.fillStyle=rnd()>.5?'#fff5':'#120c0338'
  ctx.fillRect(rnd()*n,rnd()*n,i%7?1:12*rnd(),1+rnd()*2)
 }
})
const brick=new T.BoxGeometry(), orb=new T.SphereGeometry(1,10,7), pipes={}, mats={}
function mesh(g,geo,x,y,z,w,h,d,c,light=false){
 const k=c+':'+light
 const m=new T.Mesh(geo,mats[k]??=light?new T.MeshBasicMaterial({color:c}):textured(c,grain))
 m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);m.castShadow=m.receiveShadow=!light;return m
}
export function box(g,x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
 let m=mesh(g,brick,x,y,z,w,h,d,c);m.rotation.set(rx,ry,rz,'YXZ');return m
}
export function glow(g,x,y,z,w,h,d,c){return mesh(g,brick,x,y,z,w,h,d,c,true)}
export function ball(g,x,y,z,w,h,d,c){return mesh(g,orb,x,y,z,w,h,d,c)}
export function cyl(g,x,y,z,a,b,h,c,n=12){
 const r=Math.max(a,b),k=[a/r,b/r,n].join()
 return mesh(g,pipes[k]??=new T.CylinderGeometry(a/r,b/r,1,n),x,y,z,r,h,r,c)
}
export function batch(g){
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert(),sets={}
 function visit(m){
  if(m.userData.dynamic)return
  if(m.isMesh&&!m.isInstancedMesh){
   const key=m.geometry.uuid+m.material.type+m.material.name
   ;(sets[key]??=[]).push(m)
  }else m.children.forEach(visit)
 }
 visit(g)
 for(let list of Object.values(sets)){
  let a=list[0],mat=a.material.clone();mat.color.set(0xffffff)
  let inst=new T.InstancedMesh(a.geometry,mat,list.length)
  inst.castShadow=a.castShadow;inst.receiveShadow=true
  list.forEach((m,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));inst.setColorAt(i,m.material.color);m.removeFromParent()})
  g.add(inst)
 }
}
export function group(g){let o=new T.Group();g.add(o);return o}
export function haloMap(){
 return texture(128,(c,n)=>{const f=c.createRadialGradient(64,64,0,64,64,64)
 for(let i=0;i<=10;i++)f.addColorStop(i/10,'rgba(255,255,255,'+Math.pow(1-i/10,3)+')')
 c.fillStyle=f;c.fillRect(0,0,n,n)})
}
export const halo=haloMap()
export function shade(g,x,y,z,w,d){
 const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:halo,color:0x100b09,transparent:true,opacity:.87,depthWrite:false}))
 m.rotation.x=-Math.PI/2;m.position.set(x,y,z);g.add(m);return m
}
