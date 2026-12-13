import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1024,height:576}})
 await page.addInitScript(()=>{
  const callbacks=[]
  window.requestAnimationFrame=fn=>callbacks.push(fn)
  let now
  window.advance=()=>{
   now=(now??performance.now())+1000/24
   callbacks.splice(0).forEach(f=>f(now))
  }
 })
 page.setDefaultTimeout(180000);await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await page.evaluate(()=>{document.querySelector('[data-act=new]').click();for(let i=0;i<25;i++)advance()})
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-pix_fmt','yuv420p','-crf','18','-movflags','+faststart','screenshots/Walk.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(ff,'close')
 for(let i=0;i<230;i++){
  const [z,data]=await page.evaluate(i=>{
   if([24,91,134,201].includes(i))for(const key of (i<100?'as':'wd'))window.dispatchEvent(new KeyboardEvent(i===24||i===134?'keydown':'keyup',{key}))
   advance()
   return [review.state().z,document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]]
  },i)
  if(i===91||i===201){console.log('z',z);assert.ok(i===91?z>10:z<1.1)}
  if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
 }
 ff.stdin.end();assert.equal((await done)[0],0)
}finally{await browser.close()}
