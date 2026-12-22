import assert from 'node:assert/strict'
import {jobs,eligible,nextAt,nearby,deadlines,prompt,startJob,processJob} from '../src/missions.js'
import {restore,routeTo,aim,stepTo,walk,facing} from '../src/grid.js'
import {tick,save,load} from '../src/sim.js'

const slots=new Map()
globalThis.localStorage={setItem:(k,v)=>slots.set(k,v),getItem:k=>slots.get(k)??null}
function ready(m){
 const s=restore()
 s.day=m.days[0]
 s.bag.parts=1;s.wood=2;s.grid=30;s.power=10;s.water=1;s.clean=45;s.morale=50;s.wet=40
 if(m.after)s.progress[m.after]=3
 if(m.id==='M09')s.run.carry='water'
 if(m.id==='M28')s.run.fixed=true
 return s
}
function go(s,m){
 const c=nextAt(s,m)
 const path=routeTo(s,c,true)
 assert(path,m.id+' route to '+c.name)
 for(const tile of path){
  stepTo(s,tile.x,tile.z)
  assert(s.walk,m.id+' walk to '+tile.x+','+tile.z)
  walk(s,s.walk.duration)
  processJob(s,0)
 }
 aim(s,c.x,c.z)
 assert.equal(facing(s),c)
 s.selection=nearby(s,c).indexOf(m)
 assert(s.selection>=0,m.id+' unavailable')
 assert(prompt(s,c))
 return c
}
function stage(s,m,alternate=false){
 const c=go(s,m)
 s.alternate=alternate
 assert(startJob(s,c))
 assert(s.work,m.id+' '+s.message)
 const duration=s.work.duration
 processJob(s,duration/2)
 assert(save(s),m.id+' mid-action save')
 const resumed=restore(load())
 assert.equal(resumed.work.id,m.id)
 processJob(resumed,duration/2)
 processJob(s,duration/2)
 assert.deepEqual(resumed.progress,s.progress)
 assert.deepEqual(resumed.bag,s.bag)
 assert.equal(s.work,null)
}
const effects=[
 s=>s.radio&&s.run.broadcast===1,
 s=>s.water===4&&!s.run.canister,
 s=>s.bag.veg===2&&s.bag.parts===2,
 s=>s.run.fixed&&s.bag.parts===0,
 s=>s.fuel===2&&s.wet===5,
 s=>s.bag.veg===6&&s.bag.seeds===6&&!s.plots[2].crop,
 s=>s.lights&&s.linen&&s.hook==='porch',
 s=>s.ira,s=>s.recipe&&!s.run.carry,s=>s.bag.parts===2,
 s=>s.drain&&s.wet===0&&s.clean===65,
 s=>s.guestChair&&s.morale===65,s=>s.filter,s=>s.cartOpen,
 s=>s.wood===5,s=>s.bag.seeds===7,s=>s.capacity===24&&s.gauge,
 s=>s.passReports&&s.power===30&&!s.bag.parts,
 s=>s.cartHome&&s.bag.flour===2,s=>s.cartHome&&s.bandages===2,s=>s.cartHome&&s.ira,
 s=>s.log[0].includes('Evidence'),s=>s.log[0].includes('Evidence'),
 s=>s.log[0].includes('Upper road confirmed'),s=>s.nell,
 s=>s.made&&!s.wood,s=>s.call==='pass',s=>s.outsideKey
]
assert.equal(jobs.length,effects.length)
for(const [i,m] of jobs.entries()){
 const s=ready(m)
 if(m.after){
  delete s.progress[m.after]
  assert(!eligible(s,m))
  s.progress[m.after]=3
 }
 for(let n=1;n<=3;n++){
  if(m.id==='M02'&&n===2)go(s,m)
  else stage(s,m,true)
  assert.equal(s.progress[m.id],n,m.id+' '+n)
  if(m.id==='M06'&&n===1){
   s.plots[2].moisture=0
   stage(s,m)
   assert.equal(s.water,0)
   assert.equal(s.plots[2].moisture,100)
   assert.equal(s.progress.M06,1)
   tick(s,28*60)
   assert.equal(s.plots[2].growth,100)
  }
  if(s.cart)assert.equal(jobs.filter(j=>['M19','M20','M21'].includes(j.id)&&eligible(s,j)).length,n===3?0:1)
 }
 assert(effects[i](s),m.id+' reward')
 assert(!eligible(s,m))
 const late=ready(m)
 stage(late,m)
 late.day=m.days[1]+1
 deadlines(late)
 assert.equal(late.progress[m.id],-1)
 assert(!eligible(late,m))
}
const water=jobs[1],s=ready(water)
stage(s,water)
s.run.canister=false;s.run.carry='';s.run.portions=0
assert.equal(nextAt(s,water).name,'water pump')
assert(startJob(s,go(s,water)))
assert(!s.work)
s.run.fetched=false
stage(s,water)
assert.equal(s.run.portions,3)
assert.equal(s.progress.M02,1)
const late=ready(jobs[3])
late.minute=1199
assert(startJob(late,go(late,jobs[3])))
late.minute=1200
processJob(late,2)
assert.equal(late.bag.parts,1)
assert(!late.run.fixed)
for(const m of jobs.slice(-2)){
 const state=ready(m)
 for(let i=0;i<3;i++)stage(state,m)
 if(m.id==='M27')assert.equal(state.call,'local')
 else assert.equal(state.outsideKey,false)
}
console.log('Passed 28 mission routes, rewards, prerequisites, mid-action saves, expiry, cart choices, refills and both final switches')
