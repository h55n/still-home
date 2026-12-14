// Drive the same inputs and collision checks as a player, without waiting for real-time draws.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 page.on('pageerror',e=>console.error(e))
 await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await page.waitForFunction(()=>window.review)
 const result=await page.evaluate(()=>{
  const {state,simulate,freeze,reset,nearest}=review
  freeze();reset()
  const s=state(),r=s.run,f=r.foe
  const send=(key,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key}))
  const tap=key=>{send(key,true);send(key,false)}
  const assert=(cond,why)=>{if(!cond)throw Error(why+' at '+[s.x,s.z,s.minute,nearest()?.id,s.health,r.action?.kind,f.hp,f.x,f.z])}
  function go(x,z){
   const dx=x-s.x,dz=z-s.z
   document.querySelector('canvas').dispatchEvent(new PointerEvent('pointermove',{buttons:1,movementX:Math.round((r.yaw-Math.atan2(dx,dz))/.005)}))
   send('Shift',true);send('w',true)
   for(let i=0;i<240;i++){
    const d=Math.hypot(s.x-x,s.z-z)
    if(d<.065)break
    simulate(Math.min(1/40,d/5.3))
   }
   send('Shift',false);send('w',false)
   assert(Math.hypot(s.x-x,s.z-z)<.08,'Route blocked to '+x+','+z)
  }
  function use(site,key='e'){
   if(site)assert(nearest()?.id===site,'Expected '+site)
   tap(key);assert(r.action,'No action '+key)
   for(let i=0;i<420&&r.action&&!r.dead;i++)simulate(1/40)
   assert(!r.dead,'Died')
  }
  use('radio');use('radio','r')
  go(1,2.6);go(4.25,2.6);use('bench')
  assert(r.fixed&&r.traded,'Trade or repair failed')
  go(0,2.6);go(0,11);go(10,13.6);go(10,19.55)
  for(let i=0;i<120&&Math.hypot(f.x-s.x,f.z-s.z)>1.65;i++)simulate(.025)
  for(let i=0;i<4&&f.hp;i++)use(null,' ')
  assert(!f.hp,'Encounter incomplete')
  use('pump');assert(r.canister,'No can')
  go(10,13.6);go(0,11);go(0,7.2);go(3.9,7.01)
  use('tank');assert(s.water===3,'No water')
  go(0,7.2);go(0,0);go(-.8,-2.62);go(-2.7,-2.62)
  use('sink');use(null,'q')
  go(-4.35,-2.62);use('pantry');use(null,'q')
  assert(s.thirst>98&&s.hunger>98,'Needs not restored')
  go(-.8,-2.62);go(-.8,1.05);go(-3.68,1.05)
  use('sofa');go(-.8,1.05);go(0,0);go(3.1,0);go(3.1,-1.19)
  use('bed')
  return [s.day,Math.floor(s.minute),s.held,s.breach,s.water,s.bag.veg]
 })
 console.log('Dawn after the first watch',result)
 assert.deepEqual(result,[2,420,1,false,2,1])
}finally{await browser.close()}
