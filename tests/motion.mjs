import {createServer} from 'node:http'
import fs from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const dir='screenshots/play/'
fs.mkdirSync(dir,{recursive:true})
const html=fs.readFileSync(process.argv[3]||'build/Still Home.html')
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

 const tag=process.argv[2]||'after'
 await advance(1)
 await shot('motion-'+tag)
 await page.evaluate(()=>{const s=review.state();Object.assign(s,{x:14,z:-3,minute:815,weather:'Clear'});review.step(0)})
 await page.keyboard.down('w')
 const samples=await page.evaluate(async()=>{
  const times=[],positions=[],s=review.state()
  for(let i=0;i<145;i++){
   const start=performance.now()
   if(i)review.game.post.sample?.(times[i-1]/1000)
   review.step(1/30)
   const g=review.game
   positions.push(g.player.position.clone().toArray())
   await new Promise(requestAnimationFrame)
   times.push(performance.now()-start)
  }
  const gl=review.game.renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
  return {times,positions,renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'WebGL'}
 })
 await page.keyboard.up('w')
 console.log('mean FPS',120000/samples.times.slice(25).reduce((a,b)=>a+b,0),samples.renderer)
 console.log('last 45 frames',45000/samples.times.slice(-45).reduce((a,b)=>a+b,0))
 const dx=samples.positions.slice(4,32).map(([x],j)=>Math.abs(x-samples.positions[j+3][0]))
 console.log('step variation',Math.max(...dx)-Math.min(...dx))
 if(!process.argv[3])assert(Math.max(...dx)-Math.min(...dx)<.0001)
 await shot('trees-'+tag)
 await key('m');await shot('atlas-'+tag)
 assert.deepEqual(errors,[])
}finally{await browser?.close();server.close()}
