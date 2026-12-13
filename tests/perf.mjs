import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 page.setDefaultTimeout(200000);await page.goto(pathToFileURL(process.argv.includes('--before')?'.qa/baseline/build/Still Home.html':'build/Still Home.html').href+'#review')
 await page.click('[data-act=new]')
 const low=process.argv.includes('--low')
 const sustained=process.argv.includes('--sustained')

 for(let trial=0;trial<(process.argv.includes('--repeat')?3:1);trial++){
 const reading=await page.evaluate(async ({low,sustained})=>{
  const s=review.state();Object.assign(s,{x:0,z:1,minute:1100})
  if(low)review.state().settings.quality='Low'
  const r=review.game.renderer,gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const next=()=>new Promise(requestAnimationFrame)
  for(let i=0;i<(sustained?120:20);i++)await next()
  async function sample(frames,update){
  let start=await next(),prev=start,t=[]
  for(let i=0;i<frames;i++){update?.(i);let now=await next();t.push(now-prev);prev=now}
  return {fps:1000*frames/(prev-start),p95:t.sort((a,b)=>a-b)[Math.floor(frames*.95)],max:t.at(-1)}
  }
  const still=await sample(sustained?900:120)
  function keys(str,type){for(const key of str)window.dispatchEvent(new KeyboardEvent(type,{key}))}
  let out=true,maxZ=0
  keys('as','keydown')
  const walk=await sample(sustained?900:300,()=>{
   const z=review.state().z
   maxZ=Math.max(maxZ,z)
   if(out&&z>=10){keys('as','keyup');keys('wd','keydown');out=false}
   if(!out&&z<=1.2){keys('wd','keyup');keys('as','keydown');out=true}
  })
  keys('aswd','keyup')
  if(maxZ<10||!document.querySelector('#graphicsFailure').hidden)throw Error('Incomplete traversal')
  return {still,walk,maxZ,device:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),size:[gl.drawingBufferWidth,gl.drawingBufferHeight],...r.info.render,...r.info.memory,saveBytes:new Blob([JSON.stringify(review.state())]).size}
 },{low,sustained})
 console.log(JSON.stringify(reading))
 }
} finally {await browser.close()}
