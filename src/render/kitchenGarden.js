import * as T from 'three'
import {block,batch} from '../blocks.js'

const blade=new T.SphereGeometry(.5,7,5),stem=new T.CylinderGeometry(.36,.5,1,7)
const fruit=new T.SphereGeometry(.5,8,6)
function plant(type){
 const g=new T.Group(),kale=type==='Kale',tomato=type==='Tomato'
 const leafColors=kale?[0x354f39,0x598460,0x638954]:[0x466539,0x6a8e38,0x587336]
 const points=tomato?[[0,0]]:[[-.21,.2],[.2,.19],[-.19,-.19],[.2,-.2]]
 for(const [x,z] of points){
  const h=tomato?.98:kale?.18:.23
  block(g,0x617034,x,h/2,z,.032,h,.032).geometry=stem
  for(let i=0;i<(tomato?30:12);i++){
   const angle=2.399*i+x*5
   const distance=(kale?.13:tomato?.17:.07)*(1-.45*(i%4)/4)
   const o=block(g,leafColors[i%3],x+distance*Math.sin(angle),tomato?.19+i*.026:h*.85+.019*(i%5),z+distance*Math.cos(angle),
    kale?.145:tomato?.089:.044,kale?.32:tomato?.33:.27,.053,angle)
   o.geometry=blade;o.rotateX(tomato?1.3:.54+.17*(i%5))
  }
 }
 const harvest=new T.Group()
 if(tomato)for(let i=0;i<13;i++){
  const a=i*2.4
  block(harvest,i%4?0xb34429:0xdc8036,.145*Math.sin(a),.32+i*.034,.145*Math.cos(a),.132,.13,.132).geometry=fruit
 }
 if(type==='Carrot')for(const [x,z] of points)block(harvest,0xcc6a2a,x,.023,z,.145,.104,.145).geometry=fruit
 const body=batch(g)
 if(harvest.children.length){body.userData.fruit=batch(harvest);body.add(body.userData.fruit)}
 return body
}
export function kitchenGarden(scene){
 const beds=[]
 for(let i=0;i<5;i++){
  const g=new T.Group()
  g.position.set(28.5,.17,17.5+i)
  const crops={}
  for(const type of ['Kale','Carrot','Tomato']){
   const model=plant(type)
   g.add(model);crops[type]=model
  }
  beds.push(crops);scene.add(g)
 }
 const hoop=new T.Group()
 for(const x of [-.45,0,.45]){
  const arch=new T.Mesh(new T.TorusGeometry(.45,.018,6,24,Math.PI),new T.MeshStandardMaterial({color:0x978b72}))
  arch.rotation.y=Math.PI/2;hoop.add(arch)
 }
 const frame=batch(hoop);frame.position.set(28.5,.24,21.5);scene.add(frame)
 return s=>{
  frame.visible=s.greenhouse
  beds.forEach((models,i)=>{
   const p=s.plots[i],maturity=p.growth*.01
   for(const [type,model] of Object.entries(models)){
    model.visible=p.crop===type
    if(!model.visible)continue
    model.scale.setScalar(.16+.84*Math.sqrt(maturity))
    model.rotation.z=(100-p.health)*.004
    if(model.userData.fruit)model.userData.fruit.scale.setScalar(Math.max(.001,(maturity-.6)*2.5))
   }
  })
 }
}
