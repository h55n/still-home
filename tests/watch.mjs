import assert from 'node:assert/strict'
import {restore} from '../src/grid.js'
import {life,interact} from '../src/household.js'
import {save,load} from '../src/sim.js'
import fs from 'node:fs'
const map=new Map()
globalThis.localStorage={setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)}
map.set('still-home.v1',fs.readFileSync('tests/legacy.json','utf8'))
const s=restore(load())
assert.equal(s.version,2)
assert(save(s))
assert(save(s))
map.set('still-home.v1','broken')
assert.equal(load().x,22)
for(const win of [true,false]){
 const p=restore()
 Object.assign(p,{x:60,z:22,face:[0,1]});p.run.foe.active=true
 if(win){
  for(let i=0;i<2;i++){interact(p,' ');life(p,.85)}
  assert.equal(p.run.foe.hp,0)
 }else{life(p,14);assert(p.run.dead)}
}
for(const [day,rate] of [[1,120],[14,120],[15,45],[23,20]]){
 const p=restore();p.day=day;restore(p);life(p,1)
 assert(Math.abs(p.minute-420-24/rate)<.001)
}
console.log('Survival, backup, migration and all rates passed')
