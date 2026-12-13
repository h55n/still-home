import {box,cyl,ball,group,batch,rnd as r,glow} from './kit.js'
import * as T from 'three'
export function garden(scene,site,block){
 const g=group(scene),oak='#79604a',steel='#596059',bone='#c9bf9d',beds=[]
 for(let i=0;i<5;i++){
  let x=i===4?9.8:8+i%2*3.2,z=i===4?-4.4:1+Math.floor(i/2)*3.3
  site('plot'+i,i===4?'Glasshouse':'Raised bed '+(i+1),x,z);block(x,z,2.26,1.65)
  box(g,x,.16,z,2.3,.35,1.65,'#46332b')
  for(let sign of [-1,1]){
   box(g,x,.23,z+sign*.86,2.54,.44,.09,oak)
   box(g,x+sign*1.2,.23,z,.1,.44,1.69,oak)
   for(let side of [-1,1])box(g,x+sign*1.16,.27,z+side*.94,.13,.56,.13,steel)
  }
  for(let k=0;k<95;k++)ball(g,x+r()*2.16-1.08,.334,z+r()*1.53-.765,.07,.04,.06,k%2?oak:'#2d211a')
  box(g,x+.83,.59,z+.62,.05,.55,.05,bone)
  box(g,x+.83,.82,z+.62,.43,.22,.04,bone,0,.08)
  let bed=group(scene);bed.position.set(x,.34,z);beds.push(bed)
 }
 for(let i=-2;i<=2;i++){
  let x=9.8+i*1.04
  for(let a of [-1,1]){
   box(g,x,1,-4.4+a*1.6,.065,2,.065,steel)
   box(g,x,2.39,-4.4+a*.8,.06,.06,1.81,bone,0,0,a*.47)
   const pane=new T.Mesh(new T.BoxGeometry(4.21,.02,1.77),new T.MeshPhysicalMaterial({color:0x9fcacc,transparent:true,opacity:.09,depthWrite:false}))
   if(!i){pane.position.set(x,2.39,-4.4+a*.8);pane.rotation.x=a*.47;scene.add(pane)}
  }
 }
 for(let a of [-1,1])box(g,9.8,1.99,-4.4+a*1.6,4.25,.08,.08,steel)
 box(g,9.8,2.8,-4.4,4.3,.09,.09,bone)
 site('tank','Rain collector',4.9,5.8);block(4.9,5.8,1.32,1.32)
 cyl(g,4.9,.84,5.8,.72,.65,1.65,'#485d59',24)
 for(let i=0;i<9;i++)cyl(g,4.9,.07+i*.19,5.8,.74,.74,.046,steel,24)
 cyl(g,4.9,1.67,5.8,.3,.75,.18,steel)
 site('power','Power unit',-4,5.4);block(-4,5.4,1.66,.8)
 box(g,-4,.67,5.4,1.66,1.32,.79,steel)
 for(let i=0;i<9;i++)box(g,-4.29,.47+i*.072,5.81,.68,.034,.06,'#232627')
 box(g,-3.6,.87,5.81,.4,.36,.06,bone)
 for(let x=-13;x<=13;x++){
  if(Math.abs(x)<2)continue
  box(g,x,.51,8.37,.139,1+r()*.21,.135,oak,0,r()*.07)
  if(x!==-2&&x!==13)for(let y of [.38,.82])box(g,x+.5,y,8.37,1,.106,.071,oak)
 }
 for(let x of [-7.5,7.5])block(x,8.37,11,.12)
 for(let i=0;i<15;i++)box(g,r()*.48-.24,.019,6.9+i*.21,1.25+r()*.3,.04,.18,i%2?'#898377':'#968c7c',r()*.1)
 for(let i=0;i<750;i++){
  let x=r()*28-14,z=r()*20-8
  if(Math.abs(x)<6&&z<5)continue
  box(g,x,.04,z,.1,.018,.19,['#ad7533','#8c5b2c','#705034','#cfac5c'][i%4],r()*6,r()*.3)
 }
 batch(g)
 return s=>beds.forEach((b,i)=>{
  let {crop,growth}=s.plots[i]
  if(crop!==b.name){
   b.clear();b.name=crop
   if(crop)for(let j=0;j<8;j++){
    let x=j%4*.54-.81,z=Math.floor(j/4)*.75-.37
    cyl(b,x,.37,z,.019,.036,.76,'#587530')
    for(let k=0;k<8;k++){
     let a=k*2.4
     ball(b,x+.14*Math.cos(a),.16+k*.063,z+.14*Math.sin(a),.23,.061,.104,k%2?'#4f802e':'#77953a').rotation.set(0,-a,.54,'YXZ')
    }
    if(crop==='Sunflower')ball(b,x,.9,z,.23,.22,.08,'#ffc843')
    else if(crop!=='Kale')ball(b,x,crop==='Carrot'?.09:.58,z+.12,.119,.15,.12,crop==='Tomato'?'#c53e21':'#e48329')
   }
   batch(b)
  }
  b.scale.setScalar(.22+growth*.009)
 })
}
export function furnishing(kind){
 let g=new T.Group(),wood='#896047'
 if(kind==='Chair'){
  for(let x of [-.27,.27])for(let z of [-.27,.27])box(g,x,z<0?.54:.23,z,.068,z<0?1.08:.46,.07,wood)
  box(g,0,.48,0,.68,.105,.66,'#b58556')
  for(let i=0;i<3;i++)box(g,0,.75+i*.14,-.27,.61,.1,.05,wood)
 }else if(kind==='Rug'){
  for(let i=0;i<6;i++)box(g,0,.016+i*.002,0,2.1-i*.16,.01,1.4-i*.16,['#73372c','#caa870','#62332a','#ad704c','#ddbd85','#814439'][i])
 }else if(kind==='Lamp'){
  cyl(g,0,.045,0,.21,.23,.09,wood);cyl(g,0,.81,0,.027,.03,1.58,wood)
  const shade=cyl(g,0,1.58,0,.21,.36,.45,'#ffe09d')
  shade.material=shade.material.clone();shade.castShadow=false;shade.material.name='placedShade'
 }else{
  cyl(g,0,.2,0,.25,.18,.4,'#984b32')
  for(let i=0;i<16;i++)ball(g,0,.62+i*.02,0,.11,.43,.07,i%2?'#5d8044':'#899a49').rotation.set(.2,i*2.4,.24+i*.066,'YXZ')
 }
 return g
}
