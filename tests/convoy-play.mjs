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

 const state=()=>page.evaluate(()=>review.state())
 const call=async(seconds)=>{await key('c');await advance(seconds)}
 await key('Enter');await advance(1);await shot('v8-home')
 for(let i=0;i<4;i++)await key('=')
 await shot('v8-close')
 for(let i=0;i<5;i++)await key('-')
 await shot('v8-wide')
 await key('=');await call(5)
 assert.equal((await state()).progress.M01,3)
 await call(19);await shot('v8-battery')
 await call(1.5)
 console.log((await state()).convoy,(await state()).message)
 assert.equal((await state()).convoy[1],1)
 await call(2);await shot('v8-run');await advance(20)
 await call(2.3);await shot('v8-return')
 assert.equal((await state()).convoy[1],2)
 await key('j');await advance(0)
 await page.getByRole('button',{name:'Convoy',exact:true}).click({timeout:4000})
 await shot('v8-convoy')
 await key('Escape')
 await page.evaluate(()=>{const s=review.state();Object.assign(s,{day:2,minute:430});s.run.foe.active=false})
 await call(20);await call(1.6)
 assert.equal((await state()).convoy[2],1)
 await call(1);await shot('v8-escort');await advance(18)
 await call(2.5)
 const s=await state()
 console.log(s.x,s.z,s.message)
 assert.equal(s.convoy[2],2)
 await shot('v8-shelter')
 // Isolate the final day with a prepared crew and working radio chain.
 await page.evaluate(()=>{
   const s=review.state()
   Object.assign(s,{day:30,minute:430,dayRate:6,convoy:Object.fromEntries(Array.from({length:29},(_,i)=>[i+1,2]))})
   s.run.foe.hp=0
 })
 await call(6)
 if(!(await state()).convoy[30])await call(2)
 assert.equal((await state()).convoy[30],1)
 await call(25);await call(2.5)
 assert.equal((await state()).convoy[30],2)
 await shot('v8-flare')
 await page.evaluate(()=>{const s=review.state();s.day=31;s.minute=420;review.daylight(s,.03,30,1439)})
 await advance(5)
 assert.match((await state()).outcome,/aboard/)
 await shot('v8-ending')
 assert.deepEqual(errors,[])
}finally{await browser?.close();server.close()}
