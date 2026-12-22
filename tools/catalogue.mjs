import fs from 'node:fs'
import {model} from '../src/catalogue.js'
import {tuning} from '../src/config/tuning.ts'
fs.mkdirSync('src/catalog',{recursive:true})
for(const id of Object.keys(tuning.art.footprintTiles)){
 if(!/^(char|threat|env|fx)_/.test(id))continue
 const clip=id.slice(0,-3).split('_').slice(2).join('_')
 const [count,fps]=tuning.art.animation[clip]||[id.startsWith('env')?1:8,8]
 const frames=[],geometry=[]
 for(let i=0;i<count;i++){
  const o=model(id,i/count),parts=[]
  o.updateMatrixWorld()
  o.traverseVisible(m=>{
   if(!m.isMesh)return
   if(m.geometry.attributes.color){
    const geo=m.geometry
    if(!i)geometry.push(['position','color'].map(k=>Array.from(geo.attributes[k].array,v=>+v.toFixed(3))))
    parts.push([m.name,...m.matrixWorld.toArray().map(v=>+v.toFixed(4))])
   }else parts.push([m.material.color.getHex(),...m.matrixWorld.toArray().map(v=>+v.toFixed(4))])
  })
  frames.push(parts)
 }
 fs.writeFileSync('src/catalog/'+id+'.json',JSON.stringify({id,fps,geometry,frames}))
}
