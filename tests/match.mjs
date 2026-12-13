import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
if(!['before','after'].includes(process.argv[2]))throw Error('Specify before or after')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}})
 p.on('pageerror',console.error)
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,2000))})
 await p.addInitScript(()=>{
   const q=[];window.requestAnimationFrame=fn=>q.push(fn)
   window.step=()=>q.splice(0).forEach(f=>f(100000+100*(window.frameNo=(window.frameNo||0)+1)))
 })
 p.setDefaultTimeout(120000);await p.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await p.evaluate(async()=>{
  document.querySelector('[data-act=new]').click()
  review.state().settings.motion=false
  review.ui.toast('')
  for(let i=0;i<12;i++)step()
  await document.fonts.ready
 })
 await p.screenshot({path:'screenshots/'+process.argv[2]+'.png'})
 console.log(await p.evaluate(()=>[review.state().minute,review.game.cam.position.toArray(),review.game.renderer.info.render]))
}finally{await browser.close()}
