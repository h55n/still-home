import assert from 'node:assert/strict'
import {restore,blocked,cells,cell,move,walk,routeTo,stepTo} from '../src/grid.js'
import {jobs} from '../src/missions.js'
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
const stops=new Set(jobs.flatMap(m=>m.stops))
for(const target of stops){
 const player=restore(),path=routeTo(player,target,true)
 assert(path,'No route to '+target.name)
 for(const {x,z} of path){
  stepTo(player,x,z)
  assert(player.walk,'Route crossed a blocked corner at '+x+','+z)
  walk(player,player.walk.duration)
 }
 assert.equal(Math.max(Math.abs(target.x-player.x),Math.abs(target.z-player.z)),1)
}
assert.equal(routeTo(s,cell(21,21)),null)
assert.deepEqual(routeTo(s,cell(21,21),true),[])
console.log('Reached',stops.size,'distinct journal destinations')

const mapSites=[...cells.values()].filter(c=>c.name||c.tile==='d'||c.tile==='p'&&c.id==='G')
for(const site of mapSites){
 const path=routeTo(s,site,!!site.name||site.tile==='p')
 assert(path,'Missing map access to '+site.id+' '+(site.name||'door'))
}
console.log('Mapped entrances and fixtures',mapSites.length)
