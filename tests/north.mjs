import assert from 'node:assert/strict'
import {restore,cell,routeTo,blocked} from '../src/grid.js'
import {expeditions,beginExpedition,finishExpedition,nextStop,expireExpeditions} from '../src/outlands.js'
import {roamAction,stepRoam,validPickup,trafficGap} from '../src/roam.js'
import {save,load} from '../src/sim.js'
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
const s=restore()
Object.assign(s,{power:30,water:1,wood:0,energy:90})
Object.assign(s.bag,{parts:1,veg:1,seeds:1})
for(const m of expeditions){
 for(let i=0;i<3;i++){
  const c=nextStop(s,m)
  assert(routeTo(s,c,true))
  assert(beginExpedition(s,cell(c.x,c.z)))
  assert(s.task,s.message)
  assert(save(s));const a=load().task
  finishExpedition(s,a);finishExpedition(s,a);s.task=null
  assert.equal(s.north[m.id].stage,i+1)
 }
 assert.equal(nextStop(s,m),null)
 assert.equal(s.north[m.id].wins,1)
}
assert.equal(s.wood,2);assert.equal(s.power,65);assert.equal(s.bag.parts,2)
s.day++
const m=expeditions[0],stop=m.stops[0]
beginExpedition(s,stop);finishExpedition(s,s.task);s.task=null
s.minute+=31;expireExpeditions(s)
assert.equal(s.north.N01.stage,-1);assert(!nextStop(s,m))
s.day++;assert(nextStop(s,m))
delete s.pickup;assert(save(s))
const v=restore(load())
assert(validPickup(v.pickup))
assert(!blocked(v,47,20))
Object.assign(v,{x:47,z:20})
roamAction(v,'e');assert(v.pickup.inside)
stepRoam(v,1,new Set(['w','a']))
assert(v.pickup.yaw>0)
assert(v.pickup.fuel<100)
assert(save(v));assert(load().pickup.inside)
const p=v.pickup
Object.assign(p,{x:50,z:19.5,yaw:0,steer:0,speed:0})
stepRoam(v,2,new Set(['w']),[{position:{x:50,z:25},userData:{kind:'pickup'}}])
assert(p.hp<100&&p.speed===0)
v.bag.veg=v.bag.parts=1
roamAction(v,'r');roamAction(v,'l')
assert.equal(p.hp,100);assert.equal(p.fuel,100)
assert.equal(v.bag.parts+v.bag.veg,0)
assert.equal(trafficGap(v,{x:48,z:22,dir:1,half:2}),0)
roamAction(v,'e');assert(!p.inside)
assert(!blocked(v,v.x,v.z))
assert(save(v));assert(!save({...v,pickup:{...p,hp:-1}}))
console.log('Five expeditions, expiry, retry, save migration, steering, crash, repairs, fuel, traffic and parking passed')

for(const key of ['a','d']){
 const game=restore(),p=game.pickup
 p.inside=true
 for(let i=0;i<200;i++){
  const keys=new Set(['w'])
  if(i>84&&Math.abs(p.yaw)<1.4)keys.add(key)
  assert.equal(stepRoam(game,1/60,keys),'')
 }
 assert(Math.abs(p.x-49)>5)
}
console.log('Highway exit clear in both directions')

const old=restore()
delete old.pickup
old.x=49;old.z=19
const migrated=restore(old)
assert(!blocked(migrated,49,19))
assert(save(migrated))
