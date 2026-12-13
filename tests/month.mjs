// Run the real offline file in an isolated browser. Only x/z are positioned
// by the harness. Clocks, weather, damage, needs and inventory use live actions.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const out='screenshots/checks/'
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1280,height:800}})
const errs=[],days=[]
p.on('pageerror',e=>errs.push(e.message))
p.on('console',m=>{if(m.type()==='error'){errs.push(m.text());console.log(m.text().slice(0,300))}})
p.setDefaultTimeout(150000)
const wait=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
const shot=async name=>{
 await wait()
 assert.equal(await p.locator('#graphicsFailure').isVisible(),false)
 await p.screenshot({path:out+name+'.jpg',quality:86})
}
const screen=()=>p.evaluate(()=>review.ui.screen())
const state=()=>p.evaluate(()=>review.state())
const key=k=>p.keyboard.press(k)
const click=a=>p.locator('[data-act="'+a+'"]').first().click()
const close=async(control=false)=>{
 if(control)await p.locator('header [data-act=back]').click()
 else await key('Escape')
 assert.equal(await screen(),'')
}
try{
 await p.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await click('new')
 await p.evaluate(()=>{
  const {game,sites,state,blocked,nearest}=review
  let real=game.render
  window.frames=0;window.dark=0
  game.render=(...args)=>{
   real(...args)
   const gl=game.renderer.getContext(),buf=new Uint8Array(4)
   frames++
   for(const i of [.5,.34,.67]){
    gl.readPixels(Math.floor(gl.drawingBufferWidth*i),Math.floor(gl.drawingBufferHeight*.48),1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
    if(buf[0]+buf[1]+buf[2]>6)return
   }
   dark++
  }
  const spots={}
  const s=state(),origin=[s.x,s.z]
  for(const a of sites){
   outer:for(let d=.85;d<2.1;d+=.12)for(let i=0;i<16;i++){
    const x=a.x+d*Math.sin(i*Math.PI/8),z=a.z+d*Math.cos(i*Math.PI/8)
    if(blocked(x,z))continue
    s.x=x;s.z=z
    if(nearest()?.id===a.id){spots[a.id]=[x,z];break outer}
   }
  }
  ;[s.x,s.z]=origin
  window.move=id=>{if(!spots[id])throw Error('No access '+id);[s.x,s.z]=spots[id]}
  window.press=key=>{for(const type of ['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(type,{key}))}
  window.button=start=>{
   const el=[...document.querySelectorAll('#overlay [data-act^="do-"]')].find(b=>b.textContent.startsWith(start))
   if(!el||el.disabled)throw Error(start+' unavailable in '+review.ui.screen()+' '+document.querySelector('aside')?.innerText)
   el.click()
  }
  window.use=(id,action)=>{
   if(id==='event')press('f')
   else {move(id);press('e')}
   if(review.ui.screen()!==id)throw Error('Wrong site '+id+' '+review.ui.screen())
   if(action)button(action)
   press('Escape')
   if(review.ui.screen())throw Error('Cannot close '+id)
  }
  review.ui.toast('')
 })
 await shot('01-rain-stats')
 assert.equal(await p.locator('.vitals span svg path').count(),5)
 assert.deepEqual(await p.locator('.vitals strong').allTextContents(),['Health','Fullness','Hydration','Energy','Morale'])
 assert.equal((await state()).settings.length,45)
 await key('e');assert.equal(await screen(),'radio');await shot('01-signal');await close(true)
 for(const [k,id] of [['i','bag'],['m','map'],['j','journal'],['h','home'],['b','build'],['f','event'],['Escape','pause']]){
  await key(k);assert.equal(await screen(),id);await shot('panel-'+id);await close(true)
  await key(k);await close()
 }
 await key('Escape');await click('settings');await shot('settings')
 await click('keys');await key('Escape');await key('Escape');await close()
 await p.evaluate(()=>use('bench','Restore old satchel'))
 for(const [id,x,z] of [['station',20,28.5],['neighbor',-23,6.45],['store',-11,28.5]]){
  await p.evaluate(([x,z])=>{Object.assign(review.state(),{x,z});review.ui.toast('')},[x,z])
  await p.evaluate(()=>{for(const key of 'wd')window.dispatchEvent(new KeyboardEvent('keydown',{key}))})
  await p.waitForFunction(z=>review.state().z<z-3.4,z,{timeout:12000})
  await p.keyboard.up('w');await p.keyboard.up('d')
  await p.waitForTimeout(650)
  assert.ok((await state()).seen.includes(id))
  await shot(id+'-interior')
  await p.evaluate(id=>{move(id);press('e')},id)
  assert.equal(await screen(),id);await shot(id+'-find')
  await p.evaluate(()=>button('Search'));await close(true)
 }
 await key('m');await shot('discovered');await close()
 await p.evaluate(()=>{use('plot0','Plant Carrot');if(review.state().plots[0].moisture<100)use('plot0','Water');use('stove','Garden soup');use('bed','Sleep');review.ui.toast('')})
 assert.equal((await state()).day,2)
 await shot('02-morning')
 await p.evaluate(()=>{use('bed','Rest until');move('radio');press('e')})
 await shot('02-warning');await close()
 await p.evaluate(()=>{use('sofa','Watch');use('sofa','Watch');review.ui.toast('');Object.assign(review.state(),{x:.1,z:7})})
 await p.waitForTimeout(800);await shot('02-approach')
 await p.evaluate(()=>{use('sofa','Read');review.ui.toast('')})
 assert.ok((await state()).breach)
 await shot('02-hit')
 await p.evaluate(()=>{move('bench');press('e')})
 await shot('02-damage')
 await p.evaluate(()=>button('Seal'));await close(true)
 assert.ok(!(await state()).breach)
 await shot('02-repair')
 await p.evaluate(()=>{use('bench','Strengthen');use('bench','Paint · Lake');use('bed','Sleep')})
 for(let day=3;day<=30;day++){
  const s=await state()
  assert.equal(s.day,day)
  days.push({day,weather:s.weather,health:s.health,roof:s.roof,held:s.held,last:s.lastEvent})
  console.log('Day',day,'health',s.health,'held',s.held)
  await p.evaluate(()=>review.ui.toast(''))
  await shot('day-'+String(day).padStart(2,'0'))
  if(day===30)break
  await p.evaluate(()=>{
   const s=review.state()
   if(s.day===3)for(let i=0;i<4;i++)use('pantry','Store seeds')
   if(s.plots[0].growth===100)use('plot0','Harvest')
   if(s.water<4)use('station','Collect')
   if(s.thirst<52)use('sink','Drink')
   if(s.power<38&&s.grid)use('power','Wind')
   if(!s.grid)use('power','Restore')
   if(s.hunger<50){
    if(!s.bag.flour)use('store','Gather')
    use('stove','Bake')
   }
   if(s.clean<50)use('sink','Wash')
   if(s.breach||s.roof<70){
    if(!s.bag.parts)use('station','Salvage')
    use('bench',s.breach?'Seal':'Patch')
   }
   if(s.day===s.nextNight&&s.minute<900)use('bed','Rest until')
   if(s.event)use('event','Wake')
   use('bed','Sleep')
  })
 }
 assert.ok((await state()).held>0)
 await key('j');await shot('30-journal');await close(true)
 await key('h');await shot('30-house');await close()
 await shot('30-before-save');await key('Escape');await click('quit');await shot('30-quit')
 await click('saveQuit')
 const saved=await state()
 await shot('30-title')
 const counts=await p.evaluate(()=>({frames,dark}))
 console.log('Frames',counts)
 assert.equal(await p.evaluate(()=>dark),0)
 await p.reload()
 await click('continue');await key('Escape')
 const loaded=await state()
 assert.ok(Math.abs(loaded.minute-saved.minute)<1)
 loaded.minute=saved.minute;assert.deepEqual(loaded,saved)
 await close();await shot('30-reloaded')
 assert.deepEqual(errs,[])
 fs.writeFileSync(out+'month.json',JSON.stringify({days,rendered:counts,identicalExceptClock:true,consoleErrors:errs},null,2))
 console.log('PASS saved house and 30 days')
} catch(e){
 console.log('Failed at',await screen(),(await state()).day)
 await p.screenshot({path:'.qa/failed.jpg'})
 throw e
}finally{await browser.close()}
