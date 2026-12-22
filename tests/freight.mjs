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
 const choose=async title=>{
  await key('j')
  await advance(0)
  await page.getByRole('button',{name:'Freight',exact:true}).click({timeout:3000})
  await shot('dispatch')
  await page.getByRole('button',{name:title}).click({timeout:3000})
  await advance(4)
  assert.equal((await state()).haul.phase,'walk')
  await key('e');await advance(9)
  const h=(await state()).haul
  assert.equal(h.phase,'drive')
 }
 const start=await state()
 await choose(/bread run/i)
 await page.keyboard.down('w')
 await advance(2)
 await page.keyboard.up('w')
 await shot('driving')
 assert.ok((await state()).haul.speed>0)
 await key('k')
 await page.reload()
 await page.waitForFunction(()=>!!window.review)
 await page.evaluate(()=>review.freeze())
 await key('Enter')
 assert.equal((await state()).haul.phase,'drive')
 await page.evaluate(()=>{
  for(let i=0;i<300&&review.state().haul.phase==='drive';i++)review.simulate(1/30)
  review.step(0)
 })
 if((await state()).haul.phase!=='arrived'){
  await page.keyboard.down('w');await advance(.88);await page.keyboard.up('w');await advance(3)
 }
 await shot('unload')
 assert.equal((await state()).haul.phase,'arrived')
 await key('e');await advance(.1)
 const done=await state()
 assert.equal(done.dispatch.F01.ok,true)
 assert.equal(done.bag.flour,start.bag.flour+2)
 assert.equal(done.bag.veg,start.bag.veg-1)
 assert.equal(done.bandages,start.bandages+1)
 assert.equal(done.x,38)
 await shot('bakery')
 await page.evaluate(()=>{const s=review.state();s.bag.parts=1;review.step(0)})
 await key('j');await advance(0)
 await page.getByRole('button',{name:'Freight',exact:true}).click()
 await page.getByRole('button',{name:/Spare coupling/}).click()
 await advance(28)
 assert.equal((await state()).x,22)
 await key('e');await advance(8)
 await page.keyboard.down('w');await advance(14);await page.keyboard.up('w')
 await shot('damaged')
 assert.equal((await state()).haul.phase,'arrived')
 await key('e');await advance(.1)
 assert.equal((await state()).dispatch.F02.ok,false)
 assert.equal((await state()).bag.parts,0)
 assert.deepEqual(errors,[])
 console.log('Freight route, boarding, throttle, reload, successful unloading, failed delivery passed')
}finally{await browser?.close();server.close()}
