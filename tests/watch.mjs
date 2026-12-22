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
for(const [day,rate] of [[1,12],[14,12],[15,9],[23,6]]){
 const p=restore();p.day=day;restore(p);life(p,1)
 assert(Math.abs(p.minute-420-24/rate)<.001)
}
console.log('Survival, backup, migration and all rates passed')
for(const mode of ['walk','run','light','loaded']){
 const s=restore()
 Object.assign(s,{x:59,z:20})
 s.run.lamp=mode==='light'
 if(mode==='run')s.walk={run:true}
 if(mode==='loaded'){s.run.canister=true;s.run.carry='water'}
 life(s,.1)
 assert.equal(s.run.foe.active,mode!=='walk',mode)
}
{
 const s=restore()
 s.run.canister=true;s.run.carry='water'
 const floor={x:22,z:20}
 interact(s,'q',floor);life(s,2)
 assert.equal(s.drops[0].portions,3)
 interact(s,'q',floor);life(s,2)
 interact(s,'q',{name:'sink'});life(s,2.1)
 assert.equal(s.run.portions,2)
 s.water=s.capacity-1
 interact(s,'e',{name:'cistern'});life(s,2)
 assert.equal(s.run.portions,1)
 assert.equal(s.water,s.capacity)
 interact(s,'q',floor);life(s,2)
 assert(save(s))
 const resumed=restore(load())
 interact(resumed,'q',floor);life(resumed,2)
 assert.equal(resumed.run.portions,1)
}
console.log('Quiet approach, running, lamp, can noise and partial loads passed')
