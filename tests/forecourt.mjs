import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const dir='screenshots/v5/'
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1100));errors.push(m.text())}else if(m.type()==='info')console.log(m.text())})
 await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await page.waitForFunction(()=>!!window.review,null,{timeout:20000})
 await page.evaluate(()=>{
  review.freeze();review.reset()
  window.g=review.game;window.s=review.state()
  Object.assign(s,{x:55,z:19,minute:1330,weather:'Clear'})
  s.run.foe.x=59;s.run.foe.z=22
  g.rig.setZoom(1);g.proof.clock=0
  window.draw=()=>review.step(0)
  draw()
 })
 async function shot(name,opts={}){
  const b64=await page.evaluate(opts=>{
   Object.assign(g.post.opts,{wire:false,tilt:true,bloom:true},opts)
   g.proof.day=opts.day??0
   draw()
   return g.renderer.domElement.toDataURL().split(',')[1]
  },opts)
  fs.writeFileSync(dir+name+'.png',Buffer.from(b64,'base64'))
  console.log(name)
 }
 const audit=[]
 for(let i=0;i<4;i++){
  const yaw=45+i*90
  const proof=await page.evaluate(i=>{
   if(i)g.rig.turn()
   draw()
   const {rig,station,project}=g
   const hit=[]
   for(let x of [52,55,57,60])for(let z of [16,19,22,25]){
    const [u,v]=project(x,0,z)
    const [a,b]=rig.pick(u/1920,v/1080)
    if(x!==a||z!==b)hit.push([x,z,a,b])
   }
   const footprint=rig.distance*2*Math.tan(rig.cam.fov*Math.PI/360)*rig.cam.aspect
   const walls=station.walls.map((a,j)=>a.visible?['north','east','south','west'][j]:null).filter(Boolean)
   const widths=[-1,1].map(k=>{
    const a=rig.yaw()*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
    const ends=[-3.5,3.5].map(t=>project(56.5+k*4*s+t*c,0,20.5+k*4*c-t*s))
    return Math.abs(ends[0][0]-ends[1][0])
   })
   return {yaw:rig.yaw(),pitch:-rig.cam.rotation.x*180/Math.PI,fov:rig.cam.fov,hit,footprint,walls,widths,sources:station.lights.length}
  },i)
  console.log(proof)
  assert.equal(proof.yaw,yaw);assert.equal(proof.hit.length,0);assert.equal(proof.walls.length,2);assert(Math.abs(proof.footprint-26)<1);assert(proof.widths[1]>proof.widths[0])
  audit.push(proof)
  await shot('yaw-'+yaw)
  if(process.argv.includes('--quick'))break
 }
 if(!process.argv.includes('--quick')){
  await page.evaluate(()=>g.rig.turn())
  await shot('daylight',{day:1})
  await shot('wireframe',{wire:true,day:1})
  await shot('tilt-off',{tilt:false})
  await shot('bloom-off',{bloom:false})
  await page.evaluate(()=>g.rig.setZoom(1.5))
  await shot('close')
  await page.evaluate(()=>{g.station.measure.visible=true;g.proof.focus=[55,17.4];g.rig.turn(3)})
  await shot('scale',{day:1,tilt:false})
  await page.evaluate(()=>{g.station.measure.visible=false;g.proof.focus=null;g.rig.turn()})
  await page.evaluate(()=>g.rig.setZoom(1))
  const bench=await page.evaluate(async()=>{
   const next=()=>new Promise(requestAnimationFrame)
   const frame=()=>{draw();g.renderer.getContext().finish()}
   g.proof.day=0;g.post.opts.tilt=true;g.proof.clock=0;frame()
   const a=g.project(55,0,19)
   g.proof.clock=20;frame()
   const b=g.project(55,0,19)
   for(let i=0;i<6;i++){frame();await next()}
   const times=[]
   let start=await next(),last=start
   for(let i=0;i<60;i++){
    g.proof.clock+=1/60;review.step(1/60)
    const now=await next();times.push(now-last);last=now
   }
   const gl=g.renderer.getContext(),ext=gl.getExtension("WEBGL_debug_renderer_info");return {gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):"unavailable",fps:60000/(last-start),p95:times.sort((a,b)=>a-b)[56],drift:Math.hypot(b[0]-a[0],b[1]-a[1]),resolution:[g.renderer.domElement.width,g.renderer.domElement.height]}
  })
  console.log(bench)
  fs.writeFileSync(dir+'audit.json',JSON.stringify({audit,bench},null,2))
 }
 assert.equal(errors.length,0)
}finally{await browser.close()}
