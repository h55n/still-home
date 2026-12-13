import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
page.on('console',m=>{if(m.type()=='log')console.log(m.text());if(m.type()==='error'){console.log(m.text().slice(0,1200));errors.push(m.text())}})
page.on('pageerror',e=>{console.error(e);errors.push(e)})
page.setDefaultTimeout(120000)
await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
const wait=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
async function capture(name){
 await wait();await page.screenshot({path:'screenshots/'+name+'.jpg',quality:91});console.log(name)
}
await capture('title')
await page.click('[data-act=new]')
await page.evaluate(()=>review.state().settings.motion=false)
await page.evaluate(()=>review.ui.toast(''))
await capture('interior')
assert.equal(await page.evaluate(()=>document.fonts.check('500 16px Plex')),true)
const missed=await page.evaluate(()=>{
 const {blocked,sites,state,nearest}=review,s=state(),seen=new Set(),queue=[[0,4]],found=new Set()
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i],key=x*1000+z
  if(seen.has(key)||Math.abs(x)>144||Math.abs(z)>132)continue
  seen.add(key)
  if(blocked(x/4,z/4))continue
  s.x=x/4;s.z=z/4;found.add(nearest()?.id)
  queue.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])
 }
 s.x=0;s.z=1
 return sites.filter(p=>!found.has(p.id))
})
console.log('Unreachable sites',missed);assert.deepEqual(missed,[])
await page.keyboard.down('d');await wait();await page.keyboard.up('d')
assert.ok(await page.evaluate(()=>review.state().x>0))
await page.keyboard.press('b')
await page.click('[data-act=place-Chair]')
await page.keyboard.press('r')
await page.keyboard.press('ArrowRight')
await capture('furnish')
await page.keyboard.press('Enter')
await page.keyboard.press('Escape')
await page.click('[data-act=save]')
await page.reload()
await page.click('[data-act=continue]')
assert.equal(await page.evaluate(()=>review.state().placed.length),1)
for(const [name,x,z,minute,weather] of [['rain',2,8,1100,'Rain'],['day',0,9,820,'Clear'],['night',0,9,1390,'Clear'],['garden',9.7,2.6,900,'Clear'],['explore',10,27,1020,'Overcast'],['event',-3,6.7,899.999,'Storm']]){
 await page.evaluate(([x,z,minute,weather])=>{
 review.ui.toast('');const s=review.state();if(weather==='Storm')s.day=2;Object.assign(s,{x,z,minute,weather})
 if(x===9.7)s.plots.forEach((p,i)=>Object.assign(p,{crop:['Tomato','Kale','Kale','Carrot','Tomato'][i],growth:55+i*10}))
 },[x,z,minute,weather])
 await capture(name)
 if(name==='event')assert.equal(await page.evaluate(()=>review.state().event),'hollow')
}
console.log(await page.evaluate(()=>review.game.renderer.info.render))
assert.equal(errors.length,0)
}finally{await browser.close()}
