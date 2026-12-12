import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await page.click('[data-act=new]')
 const low=process.argv.includes('--low');console.log(await page.evaluate(async low=>{if(low)review.state().settings.quality='Low'
  const r=review.game.renderer,gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const next=()=>new Promise(requestAnimationFrame)
  for(let i=0;i<20;i++)await next()
  let start=await next(),prev=start,t=[]
  for(let i=0;i<90;i++){let now=await next();t.push(now-prev);prev=now}
  return {device:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),size:[gl.drawingBufferWidth,gl.drawingBufferHeight],fps:90000/(prev-start),p95:t.sort((a,b)=>a-b)[85],...r.info.render,...r.info.memory,saveBytes:new Blob([JSON.stringify(review.state())]).size}
 },low))
} finally {await browser.close()}
