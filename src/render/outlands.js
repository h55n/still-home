import {fir,farFir} from './foliage.js'
import * as T from 'three'
import {block as b,batch,randomStream} from '../blocks.js'
import {regions,expeditions,nextStop} from '../outlands.js'

const iron=0x414742,red=0x8e4830,linen=0xbba883,wood=0x7a5034,light=0xd8b362,black=0x272c2d,olive=0x596540
const pi=Math.PI,tau=2*pi
const shaft=new T.CylinderGeometry(.5,.5,1,10)
const rock=new T.DodecahedronGeometry(.5),leaf=new T.OctahedronGeometry(.5)
const bell=new T.CylinderGeometry(.4,.5,1,9)
const ring=new T.TorusGeometry(.44,.053,6,20)
const tuft=new T.ConeGeometry(.5,1,4)
const mesh=(geo,g,...args)=>{const m=b(g,...args);m.geometry=geo;return m}
const cyl=(g,c,x,y,z,w,h,d=w)=>mesh(shaft,g,c,x,y,z,w,h,d)
function tube(g,c,a,p,r){
 const v=new T.Vector3(...a),w=new T.Vector3(...p),d=w.clone().sub(v),mid=v.lerp(w,.5)
 const o=cyl(g,c,mid.x,mid.y,mid.z,r,d.length())
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
 return o
}
function drum(g,c,x,z,h=.87,r=.48){
 mesh(bell,g,c,x,h/2,z,r,h,r)
 for(const y of [.1,.63,.98])cyl(g,iron,x,h*y,z,r*(1.03-.19*y),.04)
 cyl(g,linen,x+r*.23,h+.018,z,.063,.035)
}
function wheel(g,c,x,y,z,d,count=6){
 mesh(ring,g,c,x,y,z,d,d,d)
 cyl(g,black,x,y,z,d*.14,d*.24).rotation.x=pi/2
 for(let i=0;i<count;i++)b(g,c,x,y,z,d*.064,d*.88,d*.054).rotation.z=i*pi/count
}
function pine(g,x,z,r){
 const h=2.42+r()*1.98,w=.56+r()*.34,lean=(r()-.5)*.28
 const tree=mesh(bell,g,0x524235,x+lean*.5,h*.48,z,.19,h*.96,.19)
 tree.rotation.z=-Math.atan2(lean,h)
 const count=z<0?7:10
 const shade=[0x21382f,0x2b4637,0x344e39,0x456443,0x59784a]
 for(let j=0;j<count;j++){
  const f=j/(count-1),d=w*(1-.84*f)*(.86+r()*.27),y=.27+.71*f
  const layer=mesh(z<0?farFir:fir[j%2],g,shade[Math.floor(3.42*f+r()*.9)],x+lean*y,h*y,z,d,d*1.38,d,j*2.41+r()*.48)
  layer.rotateX((r()-.5)*.25)
 }
}
function frame(g,id,region){
 // Interior panels point toward the room. The room stays open on the player's side.
 const [l,n,r,bottom]=region.bounds
 const trim={P:wood,Q:0x496663,R:0x535960,S:0x7b7853,T:red}[id]
 const panels=[]
 for(let side=0;side<4;side++){
  const wall=new T.Group()
  const span=side%2?bottom-n:r-l
  const segment=(x,y,z,w,h,d,c)=>b(wall,c,x,y,z,w,h,d)
  for(let i=0;i<=span;i++){
   const x=i-span/2
   const door=side===2&&i===2,window=side===0?i===2:side%2&&i===2
   if(!door){
    const h=window?.87:2.13
    segment(x,h/2,0,.998,h,.17,linen)
    segment(x,.35,.093,1,.69,.026,trim)
    segment(x,.1,.105,.99,.16,.043,iron)
    if(window){
     segment(x,1.36,.01,.98,1.05,.04,0x627b7c)
     for(const dx of [-.42,0,.42])segment(x+dx,1.37,.06,.045,1.03,.08,wood)
     segment(x,.87,.081,1,.06,.26,wood)
     segment(x,1.38,.069,1,.044,.07,wood)
     segment(x,2,0,1,.29,.17,linen)
    }else for(let j=0;j<6;j++)segment(x,.76+j*.22,.086,.99,.012,.012,0x8a7c65)
   }
   segment(x-.48,1.05,0,.051,2.1,.225,wood)
   segment(x,2.17,0,1.01,.13,.235,trim)
   segment(x,2.25,0,1.02,.048,.25,0x9f927f)
  }
  if(side===0){
   for(const y of [.91,1.47]){
    segment(1.09,y,.24,1.62,.072,.34,wood)
    for(let i=0;i<7;i++){
     const h=.14+.047*((i+side)%3)
     cyl(wall,[trim,red,iron,light][i%4],.48+i*.195,y+.045+h/2,.21,.148,h)
    }
   }
  }
  if(side===3){
   for(const h of [.37,.87,1.4]){
    segment(-.99,h,.19,1.72,.066,.37,wood)
    for(let a=0;a<5;a++){
     const x=-1.62+a*.31
     if(a%2)cyl(wall,trim,x,h+.22,.19,.25,.34)
     else segment(x,h+.17,.19,.268,.27,.29,[red,wood,linen][a%3])
     segment(x,h+.18,.34,.15,.064,.012,linen)
    }
   }
   for(const x of [-1.82,-.17])segment(x,.9,.34,.052,1.8,.05,iron)
  }
  if(side===0){
   segment(-1.31,.9,.305,1.59,.12,.62,wood)
   for(const x of [-1.98,-.65])segment(x,.45,.53,.1,.9,.1,iron)
   segment(-1.3,1.46,.115,1.38,.72,.061,trim)
   for(let j=0;j<6;j++){
    const x=-1.84+.21*j
    segment(x,1.43,.18,.047,.42-j*.035,.04,iron)
    segment(x,1.6,.19,.124,.063,.074,j%2?red:linen)
   }
  }
  const panel=batch(wall)
  panel.position.set(side===1?r+.5:side===3?l+.5:(l+r+1)/2,0,side===0?n+.5:side===2?bottom+.5:(bottom+n+1)/2)
  panel.rotation.y=-side*pi/2
  panels.push(panel)
 }
 for(let i=0;i<2;i++){
  drum(g,i?iron:trim,r-.58,bottom-1-i*.6,.76,.49)
 }
 b(g,iron,l+2.94,.04,n+2.8,1.49,.018,.74)
 for(let i=0;i<13;i++)b(g,trim,l+2.28+i*.11,.052,n+2.8,.05,.012,.69)
 for(let i=0;i<20;i++)b(g,i%2?0x977962:0x937458,l+.625+i*.25,.012,(bottom+n+1)/2,.246,.04,bottom-n)
 return panels
}
function land(g,id,m,r){
 b(g,id==='T'?0x827b69:0x666848,8,-.098,7,16,.18,14)
 // Extend the treeline past the playable boundary.
 for(let i=0;i<30;i++)pine(g,(i%10)*1.6+r(),-1-Math.floor(i/10)*1.6-r(),r)
 for(let i=0;i<180;i++){
  const x=r()*16,z=-r()*7
  mesh(rock,g,i%2?olive:iron,x,.09,z,.44+r(),.31+r()*.55,.6+r(),r()*pi)
 }
 for(let j=0;j<14;j++)for(let i=0;i<16;i++){
  const x=i+.5,z=j+.5,ch=m.rows[j][i]
  if('v#_d'.includes(ch))continue
  const river='wb'.includes(ch)
  if(river){
   b(g,0x345859,x,-.014,z,1,.034,1)
   for(let k=0;k<7;k++)b(g,k%2?0x63847b:0x507570,x+r()-.5,.005,z+r()-.5,.07+r()*.31,.008,.023,r()*.18)
   // Irregular overhang, waterline stones and rushes soften the surveyed banks.
   const bank=randomStream(1007+i*135+j)
   for(const side of [-1,1]){
    if('wb'.includes(m.rows[j][i+side]||'w'))continue
    for(let k=0;k<6;k++){
     const u=x+side*(.44+bank()*.13),v=z-.46+k*.18
     mesh(rock,g,k%2?0x66695a:0x766654,u,.018,v,.16+bank()*.25,.108+bank()*.12,.23,bank()*pi)
     if(ch!=='b'&&bank()<.65)for(let a=0;a<3;a++){
      const h=.22+.43*bank()
      mesh(tuft,g,a?olive:0x9f9046,u+.08*bank(),h*.43,v,.037,h,.05,bank()*tau).rotateX(bank()*.72-.36)
     }
    }
   }
   if(ch==='b'){
    for(let k=0;k<6;k++)b(g,k%2?wood:0x946d47,x-.414+k*.166,.033,z,.159,.112,1.05)
    for(const d of [-.475,.475])b(g,iron,x,.107,z+d,1,.06,.06)
   }
   continue
  }
  const path='=+'.includes(ch)
  if(path)b(g,0x857b64,x,-.021,z,1,.049,1)
  if(ch==='t')pine(g,x,z,r)
  if(ch==='r'){
   for(const a of [-.29,0,.29])b(g,wood,x,.01,z+a,.94,.12,.14)
   for(const a of [-.31,.31])b(g,iron,x+a,.087,z,.057,.08,1)
  }
  if(ch==='s')for(let k=0;k<5;k++){
   const h=.26+r()*(id==='T'?1.07:.42)
   mesh(rock,g,[0x54514a,0x7e7967,0x605e55][k%3],x+r()*.6-.3,h*.38,z+r()*.6-.3,.43+r()*.39,h,.54,r()*6).rotateX(r())
  }
  if(ch==='f'&&id==='P')for(const y of [.14,.4,.66]){
   cyl(g,wood,x,y,z,.31,.996).rotateZ(pi/2)
   cyl(g,linen,x+.49,y,z,.263,.016).rotateZ(pi/2)
  }
  if(ch==='f'&&id==='R'){
   cyl(g,iron,x,.7,z,.081,1.4)
   for(const h of [.18,.58,.98,1.32])b(g,iron,x,h,z,.02,.02,1)
  }
  if(ch==='f'&&id==='S'){
   b(g,wood,x,.08,z,.99,.2,.69)
   for(let k=0;k<16;k++)mesh(leaf,g,[olive,0x6e824c,0x899350][k%3],x+r()-.5,.24,z+r()*.55-.28,.17,.37,.3,k*.52).rotateX(r())
  }
  for(let k=0;k<(path?4:13);k++){
   const dx=x+r()-.5,dz=z+r()-.5
   if(path||id==='T'||k<3)mesh(leaf,g,[0x63583d,0xaca37d,0x7c7659][k%3],dx,.002,dz,.16,.046,.084,r()*pi)
   else mesh(tuft,g,[olive,0x838245,0x6c713f][k%3],dx,.031,dz,.071,.14+r()*.22,.05,r()*6).rotateX(r()*.64)
  }
 }
}

function machine(g,id,i,x,z){
 const color=[red,0x467677,0x849291,0x65805a,0xb07539][id.charCodeAt(0)-80]
 const base=(w,h,d)=>{b(g,iron,x,.07,z,w,.14,d)
  for(const a of [-1,1])for(const j of [-1,1])b(g,wood,x+a*w*.41,h/2,z+j*d*.4,.083,h,.083)
  b(g,color,x,h,z,w,.093,d)}
 if(id==='R'&&i===1){
  cyl(g,iron,x,1.6,z,.15,3.2);cyl(g,linen,x,3.2,z,.42,.63).rotation.x=pi/2
  for(let j=0;j<6;j++){
   const a=j*pi/3
   b(g,j%2?red:linen,x+.69*Math.sin(a),3.2+.69*Math.cos(a),z+.34,.2,1.16,.046).rotation.z=-a
  }
  wheel(g,iron,x,3.2,z+.38,1.6)
 }else if(id==='S'&&i===2){
  base(1.25,.46,.84)
  for(let j=0;j<12;j++){
   const a=x-.42+j%4*.28,d=z-.24+Math.floor(j/4)*.24
   cyl(g,red,a,.59,d,.21,.21)
   for(let k=0;k<5;k++)mesh(leaf,g,k%2?olive:0x91a05a,a,.78,d,.17,.34,.12,k*1.256).rotateX(.75)
  }
 }else if(id==='T'&&i===1){
  base(1.3,2.1,.9);wheel(g,iron,x,2,z+.2,.74)
  for(let j of [-1,1])cyl(g,black,x+j*.27,1.53,z+.2,.027,1.06)
  b(g,color,x,.82,z,.76,.49,.69)
  for(let j=0;j<8;j++)mesh(rock,g,iron,x+.21*Math.cos(j*2),1.08,z+.19*Math.sin(j*2),.34,.3,.32)
 }else if(id==='Q'||id==='S'&&i===1){
  drum(g,color,x,z,1.16,.86)
  tube(g,iron,[x,1.15,z],[x,1.53,z],.146)
  tube(g,iron,[x,1.53,z],[x+.59,1.53,z],.146)
  tube(g,iron,[x+.59,1.53,z],[x+.59,.021,z],.146)
  wheel(g,red,x,.81,z+.45,.63)
 }else if(id==='P'||id==='T'&&i===0){
  base(1.26,.66,.81)
  if(i===2)for(let j=0;j<6;j++)b(g,j%2?wood:linen,x,.75+j*.074,z,1.55,.071,.43,j*.04)
  else{
   for(let j=-4;j<=4;j++)cyl(g,j%2?iron:black,x,.98,z+j*.056,.54,.054).rotation.x=pi/2
   wheel(g,i?linen:red,x,.98,z+.32,.81,10)
  }
 }else{
  base(1,.25,.76);b(g,color,x,.83,z,.96,1.14,.71)
  for(const a of [-1,1]){
   b(g,iron,x+a*.225,.84,z+.362,.425,1,.04)
   for(let j=0;j<5;j++)b(g,black,x+a*.225,.52+j*.052,z+.4,.32,.021,.038)
   cyl(g,a>0?light:red,x+a*.225,1.14,z+.409,.082,.06).rotation.x=pi/2
  }
  b(g,linen,x,1.42,z,1.06,.067,.82)
 }
}
export function buildOutland(id){
 const m=regions[id],g=new T.Group(),r=randomStream(3141+id.charCodeAt(0))
 land(g,id,m,r)
 const walls=frame(g,id,m)
 Object.values(m.objects).forEach(([x,z],i)=>machine(g,id,i,x+.5,z+.5))
 const model=batch(g),job=expeditions.find(m=>m.stops[0].id===id)
 model.position.set(m.origin[0],0,m.origin[1]);model.add(...walls)
 const beacon=new T.Mesh(new T.TorusGeometry(.74,.027,6,40),new T.MeshStandardMaterial({color:light,emissive:light}))
 beacon.rotation.x=pi/2
 const glow=new T.PointLight(0xffcc81,0,5)
 model.add(beacon,glow)
 model.userData.walls=walls
 model.userData.update=(s,time,day)=>{
  const stop=nextStop(s,job)
  beacon.visible=!!stop
  if(stop)beacon.position.set(stop.x+.5-model.position.x,.108,stop.z+.5-model.position.z)
  glow.position.copy(beacon.position);glow.position.y=2.25
  glow.intensity=stop?(1-day)*6:0
 }
 return model
}
