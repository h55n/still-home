import {buildings} from './valley.js'
import * as T from 'three'
import {rnd as r,texture,box,cyl,ball,batch,group,shade} from './kit.js'
export const wind={value:0}
function cards(scene,map,items,trees=false){
 const mat=new T.MeshLambertMaterial({map,alphaTest:.28,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=0.;')
  s.uniforms.clock=wind
  s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 transformed.x+=.015*uv.y*sin(clock*1.8+instanceMatrix[3].x*.65+instanceMatrix[3].z*.32);`)
 }
 const o=new T.InstancedMesh(new T.PlaneGeometry(),mat,items.length),m=new T.Object3D()
 items.forEach(([x,y,z,w,h,c,a],i)=>{
  m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.set(trees?-.55:0,a,trees?r()-.5:0,'YXZ');m.updateMatrix()
  o.setMatrixAt(i,m.matrix);o.setColorAt(i,new T.Color(c).multiplyScalar(.68+.65*r()))
 })
 o.receiveShadow=true;o.castShadow=trees;scene.add(o);return o
}
export function land(scene,block){
 const map=texture(2048,(c,n)=>{
  c.fillStyle='#52583a';c.fillRect(0,0,n,n)
  function scatter(num,x,z,w,d,size,palette){
   for(let i=0;i<num;i++){
    c.fillStyle=palette[i%palette.length];if(size<7){c.fillRect(1024+(x+r()*w)*16,1024+(z+r()*d)*16,r()*size,r()*size);continue}c.beginPath();c.ellipse(1024+(x+r()*w)*16,1024+(z+r()*d)*16,r()*size,r()*size,r()*6,0,7);c.fill()
   }
  }
  for(let k of [90,25,6])scatter(24000/k*8,-64,-64,128,128,k,['#33392036','#aaa45a27','#36271929','#b89c6f26'])
  scatter(3500,-1,3,2,9,13,['#ad9575aa','#8a795f99'])
  scatter(7000,-64,10,128,6,18,['#776854','#9c866a'])
  c.fillStyle='#414346';c.fillRect(0,1184,n,96)
  for(let z of [1190,1274,1231]){c.fillStyle='#e3d3a793';for(let i=0;i<n;i+=64)c.fillRect(i,z,z===1231?31:64,2)}
  scatter(14000,-64,10,128,6,4,['#11131322','#afa69717'])
  scatter(65000,-64,-64,128,128,2.5,['#130e0c44','#dbc98629'])
  for(let i=0;i<4500;i++){c.fillStyle='#15170f2b';c.fillRect(1024+r()*2048-1024,1184+r()*96,r()*12,1)}
 })
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let ground=new T.Mesh(new T.PlaneGeometry(128,128),new T.MeshStandardMaterial({map,roughness:.89}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground)
 let leaf=texture(128,c=>{
  c.fillStyle='white'
  for(let i=0;i<560;i++){let t=r()*6.28,d=Math.pow(r(),.7)*60;c.beginPath();c.ellipse(64+Math.cos(t)*d,64+Math.sin(t)*d,2+r()*6,1+r()*2,t+r(),0,7);c.fill()}
 })
 let grass=texture(128,c=>{
  for(let i=0;i<33;i++){
   let x=30+r()*68,y=r()*92,t=x+(r()-.5)*56
   c.fillStyle=i%3?'white':'#aaa';c.beginPath();c.moveTo(x,128);c.quadraticCurveTo(x,y+26,t,y);c.lineTo(x+2.8,128);c.fill()
  }
 })
 let canopy=[],blades=[],trunks=group(scene)
 for(let i=0;i<410;i++){
  let x=r()*114-57,z=r()*114-57
  if(i<6)[x,z]=[[-9,1],[-7,-7],[3,-9],[14,-4],[-14,8],[21,7]][i]
  if(Math.abs(x-20)<6&&Math.abs(z-24)<5||Math.abs(x+23)<6&&Math.abs(z-2)<6||Math.abs(z-13)<5||Math.abs(x+32)<3||i>=6&&Math.abs(x)<17&&Math.abs(z)<11||x>17&&z<-8||Math.abs(z-24)<7||z< -17&&Math.abs(x)<17)continue
  // Keep the full dollhouse cutaway clear of foreground tree crowns.
  if(buildings.some(b=>x>b.x-4&&x<b.x+15&&z>b.z-3&&z<b.z+16&&Math.abs((x-b.x)*.745-(z-b.z)*.667)<7.8))continue
  let h=4+r()*5
  block(x,z,.48,.48);cyl(trunks,x,h*.33,z,.1,.34,h*.66,'#47372b')
  const tone=['#69702e','#455334','#59602c','#364a31','#916b2e'][i%5]
  for(let j=0;j<8;j++){
   let a=r()*6.28,l=r()*1.8,dx=Math.sin(a)*l,dz=Math.cos(a)*l,y=h*.49+r()*h*.48
   let v=new T.Vector3(dx,y-h*.36,dz)
   let b=cyl(trunks,x+dx/2,y-v.y/2,z+dz/2,.04,.135,v.length(),'#473927',6)
   b.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
   for(let k=0;k<8;k++)canopy.push([x+dx+r()*2-1,y+r()*1.6-.8,z+dz+r()*2-1,2.3,1.92,tone,.72+r()*2-1])
  }
 }
 batch(trunks)
 for(let i=0;i<49000;i++){
  let x=r()*108-54,z=r()*108-54
  if(i<5000){x=r()*30-15;z=r()*22-12}
  if(Math.abs(z-13)<3.2||Math.abs(x+32)<1.6||Math.abs(x)<6.3&&Math.abs(z)<5||Math.abs(x)<1.2&&z>0&&z<11||x>6&&x<13&&z>-6&&z<6||Math.abs(z-24)<4||z< -17&&Math.abs(x)<12)continue
  if(buildings.some(b=>Math.abs(x-b.x)<4.35&&Math.abs(z-b.z)<3.18))continue
  let wheat=x>17&&z<-8
  let h=wheat?1.28:.11+r()*.37*(1+.45*Math.sin(x+Math.sin(z)))
  blades.push([x,h*.47,z,wheat?1.7:.5+h,h,wheat?'#dabe72':['#928c54','#727545','#566234','#968a52'][i%4],r()*3])
 }
 return {grass:cards(scene,grass,blades),trees:cards(scene,leaf,canopy,true),ground}
}
