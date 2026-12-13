import * as T from 'three'
import {group,box,ball,glow,batch,halo,cyl} from './kit.js'

// The alarm travels from the station along the road to the porch. The charm
// and the broken rafters belong to the house, including while the roof is off.
export function hollow(scene,inside){
 const split=group(inside),charm=group(inside),warning=group(scene)
 for(let i=0;i<9;i++){
  box(split,1.98+i*.18,2.97-i*.127,-4.28,.27,.067,.06,'#251810',0,i%2?-.84:-.16)
  box(split,3.12+Math.sin(i*7)*1.3,.22+i*.014,-1.08+Math.cos(i*4)*.31,.61,.051,.13,i%2?'#a87348':'#604233',i*2)
 }
 box(split,2.8,1.94,-4.03,2.35,.19,.055,'#734c32',0,-.49)
 const fault=group(scene)
 for(const a of [-.8,.8])glow(fault,-3.62,.89,5.94,.37,.061,.047,'#ff8841').rotation.z=a
 const bands=[]
 for(let i=0;i<3;i++)bands.push(cyl(charm,-.46,1+i*.072,3.72,.094,.095,.065,'#d99540'))
 const bead=glow(charm,-.46,1.32,3.72,.14,.17,.14,'#ffdb88')
 batch(split)
 const orbs=[]
 for(let i=0;i<15;i++){
  const node=group(warning)
  const core=ball(node,0,0,0,.055,.15,.055,'#a2e6ff')
  core.material=new T.MeshBasicMaterial({color:0xd3f4ff})
  core.material.color.multiplyScalar(2.35)
  for(let j=1;j<=3;j++)glow(node,.05*j,.068*j,.065*j,.036,.038,.04,'#9acbe0')
  const haloLight=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xa5dcff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  haloLight.scale.setScalar(1.78);haloLight.material.opacity=.62;node.add(haloLight);orbs.push(node)
 }
 warning.traverse(o=>{o.layers.set(1);o.castShadow=false})
 return (s,t)=>{
  split.visible=!!s.breach;fault.visible=!s.grid||s.power<=0
  bead.visible=!!s.ward
  bands.forEach((b,i)=>b.visible=i<s.reinforced)
  const active=!!s.event,impact=s.day===s.lastEvent&&s.minute>=1320&&s.minute<1350
  warning.visible=active||impact||s.day===1
  if(!warning.visible)return
  const k=impact?1:active?T.MathUtils.clamp((s.minute-900)/420,0,1):0
  orbs.forEach((o,i)=>{
   const a=t*.48+i*2.4
   o.visible=i<5||k>0
   o.position.set(11*(1-k)+Math.cos(a)*(1.7+i*.16),.82+.32*Math.sin(a*2)+i*.043,23-17*k+Math.sin(a)*1.5)
  })
 }
}
