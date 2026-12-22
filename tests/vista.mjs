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

 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,440))}})
 const button=name=>page.getByRole('button',{name,exact:true})
 const click=name=>button(name).click({timeout:5000})
 await page.waitForTimeout(450);await shot('v7-start')
 await click('Large text')
 await page.locator('.welcome button').first().click({timeout:5000});await advance(1.7)
 await shot('v7-large')
 await key('Escape');await advance(0);await click('Large text');await key('Escape');await advance(0)
 await key('m');await advance(0)
 const input=page.locator('#vale-atlas input')
 await input.pressSequentially('water pump',{timeout:4000})
 assert.equal(await input.inputValue(),'water pump')
 await page.locator('#vale-atlas .found').first().click({timeout:5000})
 await shot('v7-search')
 assert.match(await page.locator('#vale-atlas .places [aria-current]').textContent(),/Water pump/)
 await click('Reset map')
 await shot('v7-overview')
 await key('Escape')
 await key('j');await advance(0);await page.waitForTimeout(350);await shot('v7-journal')
 await key('Escape')
 for(const [day,minute,weather,name] of [[2,480,'Clear','morning'],[16,980,'Clear','autumn'],[23,705,'Snow','snow'],[6,1100,'Fog','fog'],[1,1270,'Storm','storm']]){
  await page.evaluate(args=>Object.assign(review.state(),args),{day,minute,weather})
  await advance(.7);await shot('v7-'+name)
 }
 assert.deepEqual(errors,[])
}finally{await browser?.close();server.close()}
