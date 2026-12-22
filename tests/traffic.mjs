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
 await click('Vale Oil')
 await page.getByRole('button',{name:'Water pump',exact:true}).hover()
 await shot('atlas')
 await key('Escape')
 await click('Open map')
 await click('Bell Yard')
 await click('Entrance')
 await advance(1)
 await shot('crossing')
 await advance(19)
 const location=()=>page.evaluate(()=>[review.state().x,review.state().z])
 console.log('Bell Yard',await location())
 assert.deepEqual(await location(),[22,36])
 assert.notDeepEqual(await fleet(),positions)
 await page.evaluate(()=>{const s=review.state();s.minute=1300;Object.assign(s,{x:22,z:23});review.step(0)})
 await advance(2)
 await shot('truck-night')
 await key('m')
 await click('Wren')
 await click('Shortwave')
 await advance(15)
 const [x,z]=await location()
 assert.equal(Math.max(Math.abs(x-21),Math.abs(z-21)),1)
 assert.deepEqual(errors,[])
}finally{await browser?.close();server.close()}
