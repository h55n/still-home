import {furnish} from '../src/furnish.js'
import {tuning} from '../src/config/tuning.ts'
import fs from 'node:fs'
for(const id of Object.keys(tuning.art.footprintTiles)){
 if(!/^(item|prop|food)_/.test(id))continue
 try{
 const g=furnish(id),parts=[]
 g.updateMatrixWorld()
 g.traverseVisible(o=>{if(o.isMesh)parts.push([o.material.color.getHex(),...o.matrixWorld.toArray().map(v=>+v.toFixed(4))])})
 fs.writeFileSync('src/catalog/'+id+'.json',JSON.stringify({id,parts}))
 }catch{console.log(id)}
}