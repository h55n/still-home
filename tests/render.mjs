import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(-1800));errors.push(m.text())}})
 page.on('pageerror',e=>{console.error(e);errors.push(e)})
 page.setDefaultTimeout(45000)
 await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
 await page.waitForFunction(()=>window.review&&!document.querySelector('#drawing'))
 await page.evaluate(()=>review.freeze())
 const set=(x,z,yaw,minute=1130)=>page.evaluate(([x,z,yaw,minute])=>{
  review.reset()
  let s=review.state()
  Object.assign(s,{x,z,minute});s.run.yaw=yaw
  if(review.blocked(x,z))throw Error('Blocked pose '+x+' '+z)
  review.step(.05)
 },[x,z,yaw,minute])
 const step=n=>page.evaluate(n=>{for(let i=0;i<n;i++)review.step(.1)},n)
 const key=k=>page.keyboard.press(k)
 async function shot(name){
  console.log(name,await page.evaluate(()=>[review.nearest()?.id,review.state().run.action?.kind,review.game.cam.userData]))
  await page.screenshot({path:'screenshots/survival/'+name+'.jpg',quality:94})
 }
 const unreachable=await page.evaluate(()=>{
  const {state,nearest,blocked,sites}=review,s=state()
  const seen=new Set(),visited=new Set(),points=[[0,4]]
  for(let i=0;i<points.length;i++){
   const [x,z]=points[i],key=x*1000+z
   if(visited.has(key)||Math.abs(x)>144||Math.abs(z)>132)continue
   visited.add(key)
   if(blocked(x/4,z/4))continue
   s.x=x/4;s.z=z/4;seen.add(nearest()?.id)
   points.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])
  }
  s.x=0;s.z=1
  return sites.filter(p=>!seen.has(p.id))
 })
 assert.deepEqual(unreachable,[])
 await step(2);await shot('wake')
 await set(-1.35,2.44,.13,460);await key('l');await key('e');await step(18);await shot('push')
 await set(0,10.6,Math.PI);await step(34);await shot('orbit')
 await set(1,13.55,1.57);await page.keyboard.down('w');await step(8);await shot('run')
 await page.keyboard.up('w')
 await set(.32,13.55,Math.PI/2)
 await page.evaluate(()=>Object.assign(review.state().run.foe,{x:-2.58,z:13.55,active:true}))
 await page.keyboard.down('w')
 await page.keyboard.down('Shift');await step(7);await shot('chase')
 assert.ok(await page.evaluate(()=>review.game.cam.userData.side>.85))
 await page.keyboard.up('Shift');await page.keyboard.up('w')
 await set(8,15.8,0)
 await page.evaluate(()=>Object.assign(review.state().run.foe,{x:6.95,z:16.38,active:true}))
 await key('Space');await step(5);await shot('hit')
 assert.equal(await page.evaluate(()=>review.state().run.foe.hp),1)
 await set(10,19.97,0)
 await key('e');await step(14)
 assert.ok(await page.evaluate(()=>review.state().run.canister))
 await page.evaluate(()=>{const s=review.state();Object.assign(s,{x:3.85,z:6.72});s.run.yaw=2.28})
 await step(28);await key('e');await step(10);await shot('delivery')
 assert.ok(await page.evaluate(()=>review.state().run.delivered&&review.state().water===3))
 await set(-1.2,2.45,0,1050)
 await key('r');await step(15)
 assert.equal(await page.evaluate(()=>review.state().run.carry),'part')
 await page.evaluate(()=>{const s=review.state();Object.assign(s,{x:4.31,z:2.79});s.run.yaw=Math.PI})
 await step(12);await key('l');await key('e');await step(16);await shot('repair')
 assert.ok(await page.evaluate(()=>review.state().run.fixed&&!review.state().run.carry))
 await set(3.18,-1.23,Math.PI,1240)
 await key('e');await step(42);await shot('sleep')
 assert.equal(await page.evaluate(()=>review.state().run.action?.kind),'sleep')
 const dry=await page.evaluate(()=>{
  const {scene,cam,renderer}=review.game,rain=scene.getObjectByName('Precipitation')
  // Render only rain. The camera frustum stays below each roof and inside its walls.
  for(const o of scene.children)o.visible=o===rain
  scene.background.set(0)
  cam.fov=64;cam.aspect=1;cam.far=2.25;cam.updateProjectionMatrix()
  renderer.setSize(256,256,false)
  const gl=renderer.getContext(),pixels=new Uint8Array(256*256*4)
  return [[0,0],[-23,2],[-11,24],[20,24],[10,24],[6,13]].map(([x,z])=>{
   rain.material.uniforms.player.value.set(x,z)
   let sum=0
   cam.position.set(x,2.5,z);cam.lookAt(x,0,z+.001)
   for(let i=0;i<5;i++){
    rain.material.uniforms.t.value=i*.17
    renderer.render(scene,cam)
    gl.readPixels(0,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    for(let p=0;p<pixels.length;p+=4)if(pixels[p]>0)sum++
   }
   return sum
  })
 })
 console.log('Rain samples, four interiors, canopy and road',dry)
 assert.deepEqual(dry.slice(0,5),[0,0,0,0,0]);assert.ok(dry[5]>0)
 await page.reload();await page.waitForFunction(()=>window.review)
 assert.equal(await page.evaluate(()=>review.state().run.action?.kind),'sleep')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
