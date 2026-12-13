import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1100,height:700}})
 p.setDefaultTimeout(150000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,220))})
 await p.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await p.click('[data-act=new]')
 await p.evaluate(()=>{Object.assign(review.state(),{day:2,minute:284,power:0,lights:false,grid:0});review.ui.toast('')})
 await p.waitForTimeout(500)
 const shot=name=>p.screenshot({path:'screenshots/checks/'+name+'.jpg',quality:90})
 await shot('0444')
 const failure=p.locator('#graphicsFailure')
 for(let type of ['exception','black']){
  await p.evaluate(type=>{
   let game=review.game
   window.old=game.render
   game.render=()=>{if(type==='exception')throw Error('Test draw exception')
    const gl=game.renderer.getContext();gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}
  },type)
  await failure.waitFor({state:'visible'})
  let a=await p.evaluate(()=>review.state())
  await shot(type)
  await p.waitForTimeout(1300)
  assert.deepEqual(a,await p.evaluate(()=>review.state()))
  await p.evaluate(()=>review.game.render=window.old)
  await failure.waitFor({state:'hidden'})
  await p.waitForFunction(m=>review.state().minute>m,a.minute)
  await shot(type+'-recovered')
  console.log('Paused and recovered',type,a.minute)
 }
 // Use a controlled scenario after the recovery tests to check every low label
 // and to measure two active days through the in-game rest action.
 await p.evaluate(()=>{Object.assign(review.state(),{health:11,hunger:13,energy:16,morale:17,thirst:19})})
 await p.waitForSelector('.vitals .low')
 assert.equal(await p.locator('.low em').count(),5)
 await shot('low')
 await p.keyboard.press('Escape')
 await p.click('[data-act=settings]')
 for(const [k,v] of Object.entries({frequency:'Rare',difficulty:'Gentle',length:'50',scale:'125'}))await p.selectOption('[data-pref='+k+']',v)
 await p.check('[data-pref=contrast]')
 await shot('accessibility')
 await p.keyboard.press('Escape');await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>review.state().settings.length),50)
 await shot('accessible-hud')
 await p.evaluate(()=>{
  const s=review.state()
  Object.assign(s,{x:-3.71,z:1.93,thirst:100,health:100,energy:100,morale:70,hunger:100,power:80,grid:100,lights:true,minute:0,day:1})
  Object.assign(s.settings,{length:45,difficulty:'Standard',scale:100})
  review.ui.open('sofa')
  window.restDay=()=>{
   for(let i=0;i<8;i++)[...document.querySelectorAll('aside button')].find(b=>b.textContent.startsWith('Watch the sky')).click()
   review.ui.open('')
  }
 })
 for(let i=1;i<=2;i++){
  const level=await p.evaluate(()=>{review.ui.open('sofa');restDay();return review.state().thirst})
  assert.ok(Math.abs(level-(100-i*50))<.001)
  await p.waitForTimeout(450);await shot('hydration-'+i)
 }
 await p.evaluate(()=>{
  const s=review.state()
  Object.assign(s,{day:9,x:-4.1,z:-2.81,minute:540,power:100,grid:100,lights:true,found:['store'],water:10})
  Object.assign(s.bag,{veg:17,flour:2,jars:2})
  review.ui.open('stove')
 })
 await shot('meals')
 for(const meal of ['Garden soup','Garden salad','Root hash','Winter stew','Skillet cakes','Bake the old loaf']){
  assert.equal(await p.evaluate(name=>{
   const el=[...document.querySelectorAll('aside button')].find(b=>b.textContent.startsWith(name))
   if(!el||el.disabled)return false
   const prior=review.state().minute;el.click()
   return review.state().minute>prior
  },meal),true)
 }
 await p.keyboard.press('Escape')
 const supported=await p.evaluate(()=>{
  window.gpu=review.game.renderer.getContext().getExtension('WEBGL_lose_context')
  gpu?.loseContext()
  return !!gpu
 })
 if(supported){
  await failure.waitFor({state:'visible'})
  await shot('context-lost')
  const a=await p.evaluate(()=>review.state())
  await p.waitForTimeout(800)
  assert.deepEqual(a,await p.evaluate(()=>review.state()))
  await p.evaluate(()=>gpu.restoreContext())
  await failure.waitFor({state:'hidden'})
  await shot('context-restored')
  console.log('Context recovery passed')
 }
 console.log('Settings, low labels, hydration and six meals passed')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
