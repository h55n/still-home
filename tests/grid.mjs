import assert from 'node:assert/strict'
import {restore,blocked,cells,cell,move,walk} from '../src/grid.js'
import {direction} from '../src/render/isoCamera.ts'
const s=restore(),q=[[s.x,s.z]],seen=new Set(),reachable=new Set()
for(const [x,z] of q){
 for(const i of [-1,0,1])for(const j of [-1,0,1]){
  const a=x+i,b=z+j,c=cell(a,b)
  if(!c)continue
  reachable.add(c)
  if(i*j===0&&!seen.has(c)&&!blocked(s,a,b)){seen.add(c);q.push([a,b])}
 }
}
assert.deepEqual([...cells.values()].filter(c=>c.name&&!reachable.has(c)),[])
assert.deepEqual(direction(0,1),[-1,-1])
for(const sign of [1,-1])for(let i=0;i<4;i++){move(s,-sign,-sign,false);walk(s,1)}
assert.deepEqual([s.x,s.z],[22,21])
console.log('Connected tiles',seen.size)
