import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
const dir='screenshots/v5/'+process.argv[2]+'/'
fs.mkdirSync(dir,{recursive:true})
const page=await b.newPage({viewport:{width:1280,height:720}})
const errors=[];page.on('pageerror',e=>{errors.push(e);console.error(e.stack)})
page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
await page.goto(pathToFileURL('build/Still Home.html').href+'#review')
await page.waitForFunction(()=>!!window.review,null,{timeout:12000})
await page.evaluate(()=>{review.freeze?.();window.g=review.game;window.s=review.state()})
const shot=async(name,fn,arg)=>{
 if(fn)await page.evaluate(fn,arg)
 if(['placement','missions','loop'].includes(process.argv[2])&&!/^M0[134]-0/.test(name)){
  const raw=await page.evaluate(()=>{review.step(0);return g.renderer.domElement.toDataURL('image/jpeg',.89).split(',')[1]})
  fs.writeFileSync(dir+name+'.jpg',Buffer.from(raw,'base64'));return
 }
 await page.evaluate(()=>review.step(0))
 await page.screenshot({path:dir+name+'.jpg',quality:91,timeout:20000})
}
if(process.argv[2]==='room'){
 await page.evaluate(()=>{review.reset();window.s=review.state();s.stage=1})
 await shot('cottage')
 await shot('grid',()=>{g.grid.visible=true})
 await shot('detail',()=>{g.grid.visible=false;g.rig.setZoom(1.5)})
}
if(process.argv[2]==='placement'){
 for(let i=1;i<=5;i++){
  await shot('stage-'+i,stage=>{s.screen=null;s.stage=stage;s.walk=null;s.x=[0,22,59,38,21,24][stage];s.z=[0,21,21,37,23,19][stage];g.grid.visible=false;g.rig.setZoom(1)},i)
  await shot('stage-'+i+'-grid',()=>g.grid.visible=true)
  await shot('stage-'+i+'-detail',()=>{g.grid.visible=false;g.rig.setZoom(1.5)})
 }
 await shot('preview',()=>{s.x=23;s.z=23;s.face=[1,0];review.action('b')})
}
if(process.argv[2]==='missions'){
 const index=[]
 for(let i=0;i<28;i++){
  const m=await page.evaluate(i=>{
   review.reset();window.s=review.state()
   const m=review.jobs[i];s.day=m.days[0];s.wood=3;s.bag.parts=2;s.plots[2].crop='Carrot';s.plots[2].growth=100
   if(i===8)s.run.carry='water'
   if(i===27)s.run.fixed=true
   if(m.after)s.progress[m.after]=3
   return m
  },i)
  for(let n=0;n<4;n++){
   const title=n?m.steps[n-1]:m.cue
   await shot(m.id+'-'+n,([i,n])=>{
    const m=review.jobs[i],c=review.nextAt(s,m)
    if(n===0||c){
     const [dx,dz]=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,-1],[-1,1],[1,-1]].find(([x,z])=>!review.blocked(s,c.x+x,c.z+z))
     s.x=c.x+dx;s.z=c.z+dz;s.face=[-dx,-dz];s.run.yaw=Math.atan2(...s.face)
    }
    if(n){
     s.selection=i>=18&&i<=20&&n===1?i-18:0
     if(!review.startJob(s,c))throw Error(m.id+' '+n+' '+s.message)
     review.processJob(s,1.5)
     if(s.progress[m.id]!==n)throw Error(m.id+' '+s.message)
    }
   },[i,n])
   index.push('**'+m.id+' · '+m.title+' · '+title+'**  \n!['+m.id+']('+m.id+'-'+n+'.jpg)')
  }
 }
 await shot('failure',()=>{review.reset();window.s=review.state();s.day=3;s.minute=1200;s.progress.M04=1;s.x=24;s.z=20;review.deadlines(s);if(s.progress.M04!==-1)throw Error('expiry')})
 for(const order of [[0,2,3],[0,1]]){
  await shot('route-'+order.join('-'),ids=>{
   review.reset();window.s=review.state()
   for(const i of ids)for(let j=0;j<3;j++){
    const c=review.nextAt(s,review.jobs[i]);s.x=c.x;s.z=c.z+1
    review.startJob(s,c);review.processJob(s,2)
   }
   s.x=22;s.z=21
  },order)
 }
 fs.writeFileSync(dir+'stages.md',index.join('\n\n'))
}
if(process.argv[2]==='watch'){
 const readings=[]
 for(const [name,x,z,dx,dz,k,time] of [['sleep',25,19,0,-1,'e',10],['meal',22,19,-1,0,'e',2],['work',19,18,0,-1,'e',6],['repair',24,20,1,0,'e',1.5],['fight',60,22,0,1,' ',.85]]){
  await page.evaluate(([name,x,z,dx,dz,k])=>{
   review.reset();window.s=review.state()
   Object.assign(s,{x,z,minute:name==='sleep'?1260:540,face:[dx,dz],water:5})
   s.run.yaw=Math.atan2(dx,dz);s.bag.parts=1
   if(name==='meal')s.plate='supper'
   if(name==='fight')s.run.foe.active=true
   review.action(k)
   if(!s.task&&!s.run.action)throw Error(name+' action failed')
  },[name,x,z,dx,dz,k])
  for(let i=0;i<=2;i++){
   await shot(name+'-'+i,seconds=>{if(seconds)review.simulate(seconds)},i?time/2:0)
   readings.push(await page.evaluate(([name,t])=>({name,t,day:s.day,time:s.minute,hunger:s.hunger,foe:s.run.foe.hp,fixed:s.run.fixed}),[name,i*time/2]))
  }
 }
 for(const h of [8,12,15,18,19,20]){
  await shot('night-'+h,h=>{if(h===8){review.reset();window.s=review.state();s.x=22;s.z=24}
   review.simulate((h*60-s.minute)*5+.01)},h)
 }
 fs.writeFileSync(dir+'timing.json',JSON.stringify(readings,null,2))
}
if(process.argv[2]==='journey'){
 const {journey}=await import('./journey.mjs')
 await page.evaluate(journey)
 const log=[]
 for(let i=0;i<60;i++){
  const n=await page.evaluate(()=>{
   const {value,done}=driver.next()
   const p=review.state()
   return {value,done,day:p.day,minute:p.minute,health:p.health,held:p.held,screen:p.screen||'world',outcome:p.outcome}
  })
  if(n.done)break
  if(!process.argv.includes('--fast')&&(!n.value.startsWith('summary-')||n.value==='summary-1')){
   n.frameMs=await page.evaluate(()=>{
    const start=performance.now();review.step(0);g.renderer.getContext().finish()
    return performance.now()-start
   })
   await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished)))
   await page.screenshot({path:dir+n.value+'.jpg',quality:91})
  }
  log.push(n);console.log(n.value,n.health)
  fs.writeFileSync(dir+'route.json',JSON.stringify(log,null,2))
 }
}

if(process.argv[2]==='endings'){
 for(const type of ['pass','local','silent','death']){
  await page.evaluate(type=>{
   review.reset();window.s=review.state()
   s.progress.M28=3;Object.assign(s,{day:30,minute:1260,x:25,z:19,face:[0,-1],call:type,outsideKey:true,made:true,ira:true})
   if(type==='pass')Object.assign(s.progress,{M22:3,M23:3,M24:3})
   if(type==='death'){s.health=0;review.simulate(.2);review.simulate(2.1)}
   else{review.action('e');review.simulate(10.01);review.simulate(1)}
   review.step(0)
  },type)
  await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished)))
  await shot(type)
  if(type!=='death')await shot(type+'-last',()=>review.simulate(11))
 }
 await shot('before',()=>{review.reset();window.s=review.state();s.day=6;s.minute=540;s.age=60;s.run.fixed=true;s.thirst=100;s.hunger=100;s.energy=100})
 await page.evaluate(()=>{review.simulate(48*60*5+.001);review.save(s)})
 await page.reload();await page.waitForFunction(()=>!!window.review)
 await page.evaluate(()=>{review.freeze();window.s=review.state();window.g=review.game})
 await shot('after')
 console.log(await page.evaluate(()=>[s.screen,s.day,s.minute,s.health,s.lost,s.visitor]))
}

if(errors.length)throw errors[0]
if(process.argv[2]==='atlas'){
 for(let stage=1;stage<=5;stage++){
  const ids=stage===1?'G':stage===2?'FGHI':'ABCDEFGHIJKLMNO'
  const result=await page.evaluate(({stage,ids})=>{
   review.reset();window.s=review.state();s.stage=stage
   const sheets=[0,1].map(()=>{const a=document.createElement('canvas');a.width=640*Math.min(ids.length,5);a.height=360*Math.ceil(ids.length/5);return a})
   for(const [index,id] of [...ids].entries()){
    const at=id.charCodeAt(0)-65
    s.x=at%5*16+7;s.z=Math.floor(at/5)*14+6
    for(let j=0;j<2;j++){
     g.grid.visible=!!j;review.step(0)
     const ctx=sheets[j].getContext('2d')
     const x=index%5*640,y=Math.floor(index/5)*360
     ctx.drawImage(g.renderer.domElement,x,y,640,360)
     ctx.fillStyle='#20231eda';ctx.fillRect(x,y,170,24)
     ctx.fillStyle='#fff2d1';ctx.font='14px sans-serif'
     ctx.fillText(id+' · door '+(at%5*16+6)+','+(Math.floor(at/5)*14+8),x+12,y+17)
    }
   }
   return sheets.map(a=>a.toDataURL('image/jpeg',.89).split(',')[1])
  },{stage,ids})
  result.forEach((url,j)=>fs.writeFileSync(dir+'stage-'+stage+(j?'-grid':'')+'.jpg',Buffer.from(url,'base64')))
 }
}
}finally{await b.close()}
