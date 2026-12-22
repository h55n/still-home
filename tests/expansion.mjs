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

 await advance(1)
 await shot('wren5')
 await key('m');await shot('survey5');await key('m')
 const state=()=>page.evaluate(()=>review.state())
 for(let n=1;n<=3;n++){
  await key('j');await advance(0)
  await page.getByRole('button',{name:'North',exact:true}).click({timeout:5000})
  await page.getByRole('button',{name:/Timber drift/}).click({timeout:5000})
  await advance(n===1?24:n===2?2.75:5)
  const s=await state()
  console.log(s.x,s.z,s.face,s.minute,s.message)
  if(n===1)await shot('north5')
  await key('e');await advance(2.5)
  assert.equal((await state()).north?.N01?.stage,n,(await state()).message)
 }
 await shot('cut5')
 await page.evaluate(()=>review.save(review.state()))
 await page.reload();await page.waitForFunction(()=>!!window.review)
 await page.evaluate(()=>review.freeze())
 assert.equal((await state()).north.N01.stage,3)
 await key('Enter');await advance(0)
 await key('m');await advance(0)
 for(const name of ['Vale Oil','Pickup'])await page.getByRole('button',{name,exact:true}).click({timeout:5000})
 await advance(100)
 console.log('Map route to pickup', (await state()).x,(await state()).z)
 await advance(0);await shot('bay5')
 await key('e');await advance(0)
 assert((await state()).pickup.inside,(await state()).message)
 await page.keyboard.down('w');await advance(.92);await page.keyboard.up('w')
 await shot('drive5')
 assert((await state()).pickup.z>20)
 await key('k')
 await page.reload();await page.waitForFunction(()=>!!window.review)
 await page.evaluate(()=>review.freeze())
 assert((await state()).pickup.inside)
 await key('Enter')
 await page.keyboard.down(' ');await advance(1);await page.keyboard.up(' ')
 await key('e');await advance(.1)
 assert(!(await state()).pickup.inside,(await state()).message)
 await page.evaluate(()=>{const s=review.state();Object.assign(s,{x:23,z:21,minute:1199,breach:false});s.run.fixed=false;s.run.lamp=true})
 await advance(12)
 assert((await state()).breach)
 await key(']');await key(']');await shot('breach5')
 for(const [x,z,name] of [[21,-5,'weir'],[43,-4,'turbine'],[54,-5,'garden'],[75,-6,'slate']]){
  await page.evaluate(([x,z])=>Object.assign(review.state(),{x,z,minute:900}),[x,z])
  await shot(name+'5')
 }
 assert.deepEqual(errors,[])
}finally{await browser?.close();server.close()}
