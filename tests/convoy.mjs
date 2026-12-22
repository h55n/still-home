import assert from 'node:assert/strict'
import {restore,routeTo,stepTo,walk} from '../src/grid.js'
import {calls,objective,startCall,expireCall,score,departure} from '../src/convoy.js'
import {save,load} from '../src/sim.js'
import {life} from '../src/household.js'
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
let s=restore()
for(const m of calls){
 Object.assign(s,{day:m.day,minute:420,energy:90,wood:4,bandages:4,power:70,health:100})
 s.bag.veg=6
 s.run.foe.hp=0
 restore(s)
 for(const n of [0,1]){
  const o=objective(s)
  assert.equal(o.n,n)
  const path=routeTo(s,o.c,true)
  assert(path,m.title)
  for(const c of path){
   stepTo(s,c.x,c.z,false)
   assert(s.walk,m.title)
   s.minute+=s.walk.duration*24/s.dayRate
   walk(s,s.walk.duration)
  }
  assert(startCall(s,objective(s)),m.title)
  assert(save(s));s=restore(load())
  life(s,2.3);expireCall(s)
  assert.equal(s.convoy[m.day],n+1,m.title)
 }
 assert(!objective(s))
}
console.log('30 calls, 60 reachable stages and mid-task reloads',score(s))
assert(departure(s).includes('aboard'))
s.call='local';assert(departure(s).includes('stayed'))
s.convoy={30:2};assert(departure(s).includes('could not'))
s=restore()
s.convoy={1:1};s.rescueUntil=430;s.minute=430
const morale=s.morale
expireCall(s);expireCall(s)
assert.equal(s.morale,morale-8);assert.equal(s.convoy[1],-1)
assert(save(s));assert.equal(load().convoy[1],-1)
console.log('Successful departure, local shelter, missed convoy and expiry passed')
