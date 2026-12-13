import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const before=process.argv.includes('--before')
const dir='screenshots/light/'+(before?'before':'after')+'/'
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-750));errors.push(m.text().slice(-250))}})
 page.setDefaultTimeout(200000)
 await page.addInitScript(()=>{
   const q=[];window.requestAnimationFrame=fn=>q.push(fn)
   window.step=()=>q.splice(0).forEach(fn=>fn(100000+(window.i=(window.i||0)+1)*50))
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(node,...rest){
    if(node instanceof AudioDestinationNode){
     window.meter=this.context.createAnalyser()
     connect.call(this,meter)
    }
    return connect.call(this,node,...rest)
   }
 })
 await page.goto(pathToFileURL((before?'.qa/baseline/':'')+'build/Still Home.html').href+'#review')
 await page.mouse.click(1,1)
 await page.evaluate(async()=>{
  document.querySelector('[data-act=new]').click()
  review.state().settings.motion=false
  review.ui.toast('')
  await document.fonts.ready
  for(let i=0;i<8;i++)step()
 })
 const results={}
 const shot=async(name,x,z,minute,weather,extra={},steps=4)=>{
  results[name]=await page.evaluate(async({x,z,minute,weather,extra,steps})=>{
   const s=review.state(),g=review.game
   Object.assign(s,{x,z,minute,weather,heater:false,radio:false},extra)
   for(let i=0;i<steps;i++)step()
   if(!document.querySelector('#graphicsFailure').hidden)throw Error('draw failed')
   const lights=[],props={}
   g.scene.traverseVisible(o=>{
    if(o.isPointLight&&o.intensity)lights.push([o.name,...o.position.toArray(),o.intensity,o.decay])
    if(o.name)props[o.name]=[o.position.toArray(),o.rotation.toArray().slice(0,3),o.scale.toArray()]
   })
   await new Promise(r=>setTimeout(r,600))
   const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a)
   return {lights,props,near:g.scene.fog.near,far:g.scene.fog.far,rms:Math.sqrt(a.reduce((t,v)=>t+v*v,0)/a.length),mix:review.mix?.()}
  },{x,z,minute,weather,extra,steps})
  await page.screenshot({path:dir+name+'.jpg',quality:96})
  console.log(name,results[name].rms)
 }
 await shot('yard',0,9,1390,'Rain')
 await shot('road',0,13,1390,'Rain')
 await shot('clear',0,13,1390,'Clear')
 await shot('fog',0,13,1390,'Fog')
 await shot('snow',0,13,1390,'Snow')
 await shot('door',0,6.35,1390,'Rain',{},7)
 await shot('room',0,1,1390,'Rain',{},20)
 await shot('day',0,1,760,'Clear')
 await shot('storm',0,1,760,'Storm')
 await shot('fire',-3,-2,1390,'Storm',{heater:true,radio:true})
 await shot('settle',-3,-2,1390,'Storm',{heater:true,radio:true},8)
 await shot('dark',0,1,284,'Rain',{lights:false,power:0,grid:0})
 await page.evaluate(()=>Object.assign(review.state().settings,{music:0,ambient:0,ui:0,effects:0}))
 await shot('mute',0,1,284,'Rain',{},12)
 await page.waitForTimeout(1700)
 await shot('silence',0,1,284,'Rain')
 if(!before){
 // Follow a continuous walk at close range. The light's direction is fixed
 // while body position, limb pose and shadow all change.
 await page.mouse.wheel(0,-100)
 for(let i=0;i<5;i++)await page.mouse.wheel(0,-100)
 await page.evaluate(()=>{
   Object.assign(review.state(),{x:-1,z:13,weather:'Clear',minute:1380})
   for(let i=0;i<3;i++)step()
   for(const key of 'ds')window.dispatchEvent(new KeyboardEvent('keydown',{key}))
 })
 for(let i=0;i<3;i++){
  results['stride'+i]=await page.evaluate(()=>{
   for(let j=0;j<4;j++)step()
   const g=review.game
   if(!document.querySelector('#graphicsFailure').hidden)throw Error('failed close walking frame')
   const gl=g.renderer.getContext(),pixel=new Uint8Array(4)
   gl.readPixels(gl.drawingBufferWidth/2,gl.drawingBufferHeight/2,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   if(!Number.isFinite(g.cam.top)||g.cam.top!==4||!pixel.slice(0,3).some(n=>n>5))throw Error('bad zoom or dark centre: '+g.cam.top+' '+pixel)
   return {position:g.scene.getObjectByName('Walker').position.toArray(),top:g.cam.top,pixel:[...pixel]}
  })
  await page.screenshot({path:dir+'stride'+i+'.jpg',quality:96})
 }
 await page.keyboard.up('s');await page.keyboard.up('d')
 await shot('hearth',-3.8,-2.5,1390,'Storm',{heater:true,radio:true,power:70,grid:80,lights:true})
 await shot('shut',0,8,1390,'Rain',{},23)

 for(let i=0;i<6;i++)await page.mouse.wheel(0,100)
 // Render only the real precipitation mesh on black. Project each lit
 // pixel back to the floor to detect foreground streaks across a cutaway.
 results.mask=await page.evaluate(()=>{
  const {game:g,state}=review,{scene,cam,renderer:r}=g
  const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const pixels=new Uint8Array(w*h*4),counts=[]
  for(const [x,z,rx,rz,y] of [[0,0,6,4.5,.15],[-23,2,4,2.75,.1],[-11,24,4,2.75,.1],[20,24,4,2.75,.1]]){
   const s=state();Object.assign(s,{x,z,weather:'Storm'})
   step()
   const drops=scene.getObjectByName('Precipitation')
   const mask=cam.layers.mask
   drops.layers.enable(3);cam.layers.set(3)
   const c=cam.position,axes=cam.matrixWorld.elements
   let inside=0,outside=0
   for(let j=0;j<5;j++){
    drops.material.uniforms.t.value+=.127
    r.setRenderTarget(null);r.clear();r.render(scene,cam)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    for(let i=0;i<w*h;i++){
     if(!pixels[i*4+2])continue
     const u=((i%w+.5)*2/w-1)*cam.right,v=((Math.floor(i/w)+.5)*2/h-1)*cam.top
     const d=(y-c.y-u*axes[1]-v*axes[5])/axes[9]
     const dx=c.x-x+axes[0]*u+axes[4]*v+d*axes[8],dz=c.z-z+axes[2]*u+axes[6]*v+d*axes[10]
     if(Math.abs(dx)<rx&&Math.abs(dz)<rz)inside++
     else outside++
    }
   }
   drops.layers.disable(3);cam.layers.mask=mask
   counts.push({x,z,inside,outside})
  }
  return counts
 })
 console.log('Rain',results.mask)

 }
 fs.writeFileSync(dir+'readings.json',JSON.stringify(results,null,2))
 if(!before){
  assert.ok(results.mask.every(p=>!p.inside&&p.outside>0))
  assert.equal(results.room.mix.rain,0)
  assert.ok(results.road.mix.rain>0&&results.room.mix.roof>0&&results.room.mix.glass>0)
  assert.ok(results.silence.rms<.00001)
  assert.ok(results.fire.mix.kettle>0)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
