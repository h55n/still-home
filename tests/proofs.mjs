import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
const dir='screenshots/gates/'+process.argv[2]+'/'
fs.mkdirSync(dir,{recursive:true})
const page=await b.newPage({viewport:{width:1280,height:720}})
page.on('pageerror',e=>console.error(e.stack))
page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
await page.waitForFunction(()=>!!window.review,null,{timeout:12000})
await page.evaluate(()=>{review.freeze?.();window.g=review.game;window.s=review.state()})
const shot=async(name,fn,arg)=>{
 if(fn)await page.evaluate(fn,arg)
 if(['placement','missions','loop'].includes(process.argv[2])){
  const raw=await page.evaluate(()=>{review.step(0);return g.renderer.domElement.toDataURL('image/jpeg',.89).split(',')[1]})
  fs.writeFileSync(dir+name+'.jpg',Buffer.from(raw,'base64'));return
 }
 await page.evaluate(()=>review.step(0))
 await page.screenshot({path:dir+name+'.jpg',quality:91,timeout:20000})
}
if(process.argv[2]==='room'){
 await shot('cottage')
 await shot('grid',()=>{g.grid.visible=true})
 await shot('detail',()=>{g.grid.visible=false;g.rig.setZoom(1.5)})
}
if(process.argv[2]==='placement'){
 for(let i=1;i<=5;i++){
  await shot('stage-'+i,stage=>{s.stage=stage;s.walk=null;s.x=[0,22,59,38,21,24][stage];s.z=[0,21,21,37,23,19][stage];g.grid.visible=false;g.rig.setZoom(1)},i)
  await shot('stage-'+i+'-grid',()=>g.grid.visible=true)
  await shot('stage-'+i+'-detail',()=>{g.grid.visible=false;g.rig.setZoom(1.5)})
 }
 await shot('preview',()=>{s.x=23;s.z=23;s.face=[1,0];review.action('b')})
}
}finally{await b.close()}
