import {createServer} from 'node:http'
import fs from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const dir='screenshots/play/'
fs.mkdirSync(dir,{recursive:true})
const html=fs.readFileSync('build/Still Home.html')
const server=createServer((req,res)=>{
 res.setHeader('Content-Type','text/html; charset=utf-8')
 res.end(html)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
let browser
try{
 browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1120,height:700}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,500))})
 await page.goto('http://127.0.0.1:'+server.address().port+'/#review')
 await page.waitForFunction(()=>!!window.review)
 await page.evaluate(()=>review.freeze())
 const key=k=>page.keyboard.press(k)
 const advance=seconds=>page.evaluate(seconds=>{
   for(let i=0;i<Math.round(seconds*30);i++)review.simulate(1/30)
   review.step(0)
 },seconds)
 async function shot(name){
  await advance(0)
  console.log(name,await page.locator('#ui').textContent())
  await page.screenshot({path:dir+name+'.jpg',quality:90})
 }
 await key('Enter')
 await advance(8)
 const state=()=>page.evaluate(()=>review.state())
 const click=name=>page.getByRole('button',{name,exact:true}).click({timeout:5000})
 await key('m');await click('Wren');await click('Seed bed 1');await advance(18)
 const start=await state()
 assert.equal(Math.max(Math.abs(start.x-28),Math.abs(start.z-17)),1)
 await key('Tab');await advance(0);await shot('garden-seeds')
 await key('e');await advance(2)
 assert.equal((await state()).plots[0].crop,'Kale')
 assert.equal((await state()).bag.seeds,start.bag.seeds-1)
 await key('Escape');await advance(0)
 await click('Save checkpoint 1')
 await shot('checkpoints')
 await key('Escape');await advance(0)
 await key('m');await click('Wren');await click('Seed bed 2');await advance(9)
 await key('Tab');await key('e');await advance(2)
 assert.equal((await state()).plots[1].crop,'Carrot')
 await page.evaluate(()=>{
  const s=review.state()
  s.greenhouse=true
  Object.assign(s.plots[4],{crop:'Tomato',growth:100})
  s.plots[0].growth=s.plots[1].growth=100
  review.game.rig.setZoom(1.5)
  review.step(0)
 })
 await shot('kitchen-garden')
 await key('e');await advance(2)
 assert.equal((await state()).plots[1].crop,null)
 assert.ok((await state()).bag.veg>start.bag.veg)
 await key('Escape');await advance(0)
 await click('Load checkpoint 1');await click('Load checkpoint 1')
 await advance(0)
 const restored=await state()
 assert.equal(restored.plots[0].crop,'Kale')
 assert.equal(restored.bag.veg,start.bag.veg)
 assert.equal(restored.screen,null)
 console.log('Seasonal crops, harvesting and checkpoint restore passed')
 assert.deepEqual(errors,[])
}finally{await browser?.close();server.close()}
