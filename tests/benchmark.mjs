import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1920,height:1080}})
await p.goto(pathToFileURL(process.argv[2]==='native'?'.qa/native.html':'build/Still Home.html').href+'#review')
await p.waitForFunction(()=>window.review)
const data=await p.evaluate(async()=>{
 if(review.state().screen==='opening')review.action('enter')
 const next=()=>new Promise(requestAnimationFrame)
 for(let i=0;i<10;i++)await next()
 const frames=[];let last=await next()
 for(let i=0;i<40;i++){let t=await next();frames.push(t-last);last=t}
 return {state:review.state(),fps:40000/frames.reduce((a,b)=>a+b),p95:frames.sort((a,b)=>a-b)[37],size:[document.querySelector('canvas').width,document.querySelector('canvas').height]}
})
let label=process.argv[2]
if(label==='before')fs.writeFileSync('tests/legacy.json',JSON.stringify(data.state))
delete data.state;console.log(data);fs.writeFileSync('screenshots/gates/'+label+'.json',JSON.stringify(data))
}finally{await b.close()}
