import {chromium} from 'playwright-core'
import {writeFileSync,mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1024,height:576}})
 page.setDefaultTimeout(180000);await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await page.waitForFunction(()=>window.review)
 await page.waitForTimeout(1200)
 const clip=await page.evaluate(async()=>{
  const canvas=document.querySelector('canvas'),stream=canvas.captureStream(30)
  const rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:4800000})
  let chunks=[],frames=0
  rec.ondataavailable=e=>chunks.push(e.data)
  let end=new Promise(done=>rec.onstop=()=>done())
  const press=(keys,down)=>{for(let key of keys)window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key}))}
  const walk=async(keys,goal)=>{
    press(keys,true)
    for(let i=0;i<600&&!goal(review.state());i++){
     await new Promise(requestAnimationFrame);frames++
    }
    press(keys,false)
    if(!goal(review.state()))throw Error('Route stopped '+review.state().x+','+review.state().z)
  }
  rec.start()
  const rest=ms=>new Promise(ok=>setTimeout(ok,ms))
  await rest(950)
  await walk('w',s=>s.z>=10)
  const outside=review.state().z
  await rest(1600)
  await walk('s',s=>s.z<=1.4)
  const inside=review.state().z
  await rest(1200)
  rec.stop();await end
  const url=await new Promise(ok=>{let fr=new FileReader();fr.onload=()=>ok(fr.result);fr.readAsDataURL(new Blob(chunks))})
  return {frames,outside,inside,data:url.split(',')[1]}
 })
 assert.ok(clip.outside>=10&&clip.inside<2)
 console.log('Walk verified',clip.frames,'movement frames',clip.outside,clip.inside)
 mkdirSync('.qa',{recursive:true});writeFileSync('.qa/walk.webm',Buffer.from(clip.data,'base64'))
}finally{await browser.close()}
