import * as T from 'three'
import {actor} from './actor.js'
import {block as b,randomStream} from './blocks.js'
import {furnish} from './furnish.js'
import {tree,fence,buildRegion} from './yard.js'
import {tuning} from './config/tuning.ts'
export function model(id,p=.36){
 const [cat,...parts]=id.slice(0,-3).split('_'),key=parts.join('_'),g=new T.Group()
 if(['prop','food','item'].includes(cat))return furnish(id)
 if(['char','threat'].includes(cat)){
  const o=actor(parts[0]),clip=parts.slice(1).join('_')||'idle'
  o.userData.pose(clip,p,p,clip==='carry'?'water':'')
  return o
 }
 if(cat==='fx'){
  const seed=Object.keys(tuning.art.footprintTiles).indexOf(id),r=randomStream(seed)
  const fall=/rain|snow|storm|drip|pour/.test(key),floor=/patch|shadow|stain|mud|damp|pool|frost|print/.test(key)
  const c=/spark|lamp|warm|chip/.test(key)?0xeab361:/shadow|mud|stain|foot/.test(key)?0x44362e:0xc0d3cf
  for(let i=0;i<19;i++){
   const a=r(),x=r()-.5,z=r()-.5
   b(g,c,x,floor?.02:((fall?1-p:p)+a)%1,z,floor?.24:.043,fall?.23:.04,floor?.17:.04,r())
  }
  return g
 }
 if(parts[1]==='room'){
  const o=buildRegion(parts[0].toUpperCase(),true);o.position.set(-8,0,-7);return o
 }
 if(parts[1]==='roof'){
  const [x,z,X,Z]=tuning.regions[parts[0].toUpperCase()].bounds
  const tint=[0x564743,0x645143,0x52605c,0x694436][parts[0].charCodeAt(0)%4]
  for(let i=0;i<=Z-z;i++){
   const y=2+Math.min(i,Z-z-i)*.37,az=i-(Z-z)/2
   b(g,tint,0,y,az,X-x+1,.36,1.1)
   for(let j=x;j<=X;j++)b(g,j%2?0x473e36:0x433934,j-(X+x)/2,y+.19,az,.028,.036,1.04)
   b(g,0x433934,0,y+.2,az+.45,X-x+1,.054,.08)
  }
  b(g,0x605142,1.8,3.12,0,.68,1.9,.65);b(g,0x968472,1.8,4.09,0,.8,.16,.78)
  b(g,0x302c29,1.8,4.18,0,.54,.025,.5)
  return g
 }
 if(key==='trees')tree(g,0,0,randomStream(42))
 else if(key==='fence')fence(g,0,0)
 else if(['wall','door','window'].includes(key)){
  b(g,key==='window'?0x67827e:0x966d47,0,.95,0,1,1.9,.16)
  for(const x of [-.47,.47])b(g,0x513b2a,x,.95,0,.08,2,.22)
  if(key==='door')b(g,0xd2aa5c,.3,1,.12,.08,.08,.08)
  if(key==='window')b(g,0x513b2a,0,1,.12,1,.075,.075)
 }else{
  b(g,({grass:0x747449,water:0x597577,stone:0x928979,road:0xa89579,path:0xab915a,plot:0x684834})[key]||0x785234,0,.05,0,1,key==='stone'?.48:.1,1)
  if(key==='rail')for(let x of [-.32,.32])b(g,0x363839,x,.14,0,.08,.1,1)
  if(['bridge','floor'].includes(key))for(let i=-2;i<3;i++)b(g,0x997757,i*.2,.14,0,.18,.1,1)
 }
 return g
}
