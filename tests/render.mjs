import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {tuning} from '../src/config/tuning.ts'
const dir='screenshots/gates/verify/'
fs.mkdirSync(dir,{recursive:true})
const forbidden=/PerspectiveCamera|OrbitControls|MapControls|TrackballControls|PointerLockControls|\b(?:cam|camera)\.(?:position|rotation|lookAt|quaternion|fov|zoom\s*=)|new (?:THREE|T)\.OrthographicCamera/
for(const f of fs.readdirSync('src',{recursive:true})){
 if(!/\.(ts|js)$/.test(f)||f.endsWith('isoCamera.ts'))continue
 assert.doesNotMatch(fs.readFileSync('src/'+f,'utf8'),forbidden,f)
}
const listed=fs.readdirSync('src/catalog')
assert.deepEqual(listed.map(f=>f.split('.')[0]).sort(),Object.keys(tuning.art.footprintTiles).sort())
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const url=pathToFileURL('build/Still Home.html').href+'#review'
 await p.goto(url)
 await p.waitForFunction(()=>!!window.review)
 await p.evaluate(()=>review.freeze())
 await p.keyboard.press('Enter')
 const result=await p.evaluate(()=>{
  const g=review.game,r=g.rig
  review.step(0)
  const heights=[],copies=[]
  g.player.userData.pose('idle',0,0)

  const pos=g.player.position.clone()
  for(const [u,v] of [[.16,.19],[.84,.19],[.16,.84],[.84,.84]]){
   const [x,z]=r.pick(u,v)
   g.player.position.set(x+.5,0,z+.5);g.player.updateMatrixWorld(true)
   let min=Infinity,max=-Infinity
   const pt=pos.clone()
   g.player.traverseVisible(o=>{
    if(!o.isMesh)return
    const a=o.geometry.attributes.position
    for(let i=0;i<a.count;i++){
     pt.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
     const y=g.project(pt.x,pt.y,pt.z)[1]
     min=Math.min(min,y);max=Math.max(max,y)
    }
   })
   heights.push(+(max-min).toFixed(3))
   const copy=g.player.clone();copies.push(copy);g.scene.add(copy)
  }
  g.player.position.copy(pos)
  g.player.visible=false
  r.check();g.renderer.render(g.scene,r.cam)
  const capture=g.renderer.domElement.toDataURL('image/jpeg',.92)
  for(const o of copies)g.scene.remove(o)
  g.player.visible=true
  const roundtrip=r.pick(.5,.5)
  r.setZoom(4);r.check();const max=r.zoom()
  r.setZoom(-1);r.check()
  return {capture,heights,percent:heights[0]/10.8,max,min:r.zoom(),roundtrip,orthographic:r.cam.isOrthographicCamera}
 })
 fs.writeFileSync(dir+'corners.jpg',Buffer.from(result.capture.split(',')[1],'base64'))
 delete result.capture
 console.log(result)
 assert(result.orthographic&&result.max===1.5&&result.min===1)
 assert(Math.max(...result.heights)-Math.min(...result.heights)<=1)
 assert(Math.abs(result.percent-10.7)<.35)
 assert.deepEqual(result.roundtrip,[22,21])
 for(const [keys,z] of [[['a','s'],25],[['d','w'],21]]){
  await p.evaluate(([keys])=>{
   for(let i=0;i<4;i++){
    const k=keys.map(key=>new KeyboardEvent('keydown',{key}))
    // Dispatch the two-key chord in the same tick.
    k.forEach(e=>window.dispatchEvent(e))
    keys.forEach(key=>window.dispatchEvent(new KeyboardEvent('keyup',{key})))
    review.simulate(1)
   }
  },[keys])
  const here=await p.evaluate(()=>[review.state().x,review.state().z])
  assert.deepEqual(here,[22,z])
  await p.evaluate(()=>review.step(0))
  await p.screenshot({path:dir+'porch-'+z+'.jpg'})
 }
 const original=JSON.parse(fs.readFileSync('tests/legacy.json'))
 await p.evaluate(raw=>localStorage.setItem('still-home.v1',raw),JSON.stringify(original))
 await p.reload();await p.waitForFunction(()=>!!window.review)
 await p.evaluate(()=>review.freeze())
 const s=await p.evaluate(()=>review.state())
 for(const k of ['day','minute','water','roof','seed','placed','plots','bag'])assert.deepEqual(s[k],original[k])
 await p.screenshot({path:dir+'legacy.jpg'})
 await p.evaluate(()=>{review.save(review.state());localStorage.setItem('still-home.v1','{')})
 await p.reload();await p.waitForFunction(()=>!!window.review)
 assert.equal(await p.evaluate(()=>review.state().screen),'recovered')
 await p.screenshot({path:dir+'backup.jpg'})
 assert.deepEqual(errors,[])
 fs.writeFileSync(dir+'audit.json',JSON.stringify({...result,legacyDay:s.day,legacyRoof:s.roof,assets:listed.length,errors},null,2))
}finally{await browser.close()}
