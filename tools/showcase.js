import * as T from 'three'
import {isoCamera} from '../src/render/isoCamera.ts'
import {model} from '../src/catalogue.js'
const rig=isoCamera(),renderer=new T.WebGLRenderer({antialias:true})
renderer.setSize(1040,585)
rig.follow(0,0)
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
window.sheet=async(cat,list)=>{
 const cols=cat==='motion'?6:5,w=206,h=148
 const page=surface(w*cols,Math.ceil(list.length/cols)*h),ctx=page.getContext('2d')
 ctx.fillStyle='#262b2a';ctx.fillRect(0,0,page.width,page.height)
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xffdfaf,4)
 sun.position.set(-4,5,2);scene.add(sun,new T.HemisphereLight(0xffffff,0x91714b,1.6))
 scene.background=new T.Color(0x444944)
 scene.add(new T.GridHelper(55,55,0x7f7965,0x595d53))
 for(let i=0;i<list.length;i++){
  const [id,v]=list[i],x=i%cols*w,y=Math.floor(i/cols)*h
  ctx.textAlign='center';ctx.fillStyle='#fff1cc';ctx.font='12px monospace'
  ctx.fillText(id+(cat==='motion'?' '+Math.round(v*100)+'%':''),x+w/2,y+h-10)
  if(typeof v==='number'){
   const o=model(id,v);scene.add(o)
   rig.check();renderer.render(scene,rig.cam)
   if(id.includes('_room_')||id.includes('_roof_'))ctx.drawImage(renderer.domElement,x+2,y+2,w-4,h-30)
   else ctx.drawImage(renderer.domElement,420,210,200,118,x+3,y+3,200,118)
   scene.remove(o)
  }else if(Array.isArray(v)){
   ctx.strokeStyle='#c1c7a9';ctx.beginPath()
   v.forEach((n,j)=>ctx.lineTo(x+38+j,y+60-n*54));ctx.stroke()
  }else if(v==='Aa')ctx.fillText(v,x+w/2,y+66)
  else{const img=new Image();img.src=v;await img.decode();ctx.drawImage(img,x+79,y+35,48,48)}
 }
 return page.toDataURL('image/jpeg',.91)
}
