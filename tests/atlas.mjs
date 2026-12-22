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
 await advance(1.7)
 await shot('highway')
 const fleet=()=>page.evaluate(()=>review.game.traffic.vehicles.map(v=>v.position.x))
 const positions=await fleet()
 assert.equal(positions.length,12)
 await key('m')
 await advance(1)
 assert.deepEqual(await fleet(),positions)
 const click=name=>page.getByRole('button',{name,exact:true}).click({timeout:4500})

 const terrain=page.locator('#vale-atlas .terrain')
 const base=await terrain.boundingBox()
 await click('Zoom in')
 const big=await terrain.boundingBox()
 assert(big.width>base.width*1.4)
 const x=base.x+base.width*.47,y=base.y+base.height*.48
 await page.mouse.move(x,y)
 await page.mouse.down()
 await page.mouse.move(x+80,y+25,{steps:7})
 await page.mouse.up()
 assert((await terrain.boundingBox()).x>big.x+60)
 await click('Locate player')
 assert(Math.abs((await terrain.boundingBox()).width-base.width*2)<2)
 await shot('map-locate')
 await click('Reset map')
 assert(Math.abs((await terrain.boundingBox()).width-base.width)<2)
 await click('Pine Cut')
 await page.getByRole('button',{name:'Logging winch'}).hover()
 await shot('map-preview')
 await click('Logging winch')
 await advance(50)
 const [u,v]=await page.evaluate(()=>[review.state().x,review.state().z])
 assert.equal(Math.max(Math.abs(u-10),Math.abs(v+5)),1)
 assert.deepEqual(errors,[])
 console.log('Zoom, drag, locate, fit, preview, waypoint navigation passed')
}finally{await browser?.close();server.close()}
