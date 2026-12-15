import fs from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {tuning} from '../src/config/tuning.ts'
const ids=Object.keys(tuning.art.footprintTiles),files=fs.readdirSync('src/catalog')
const names=ids.map(id=>files.find(f=>f.split('.')[0]===id))
if(names.includes(undefined)||files.length!==420)throw Error(ids.filter((_,i)=>!names[i])+' '+files.length)
const dir='screenshots/gates/assets/'
fs.mkdirSync(dir,{recursive:true})
const js=(await build({entryPoints:['tools/showcase.js'],write:false,bundle:true,minify:true})).outputFiles[0].text
fs.writeFileSync('.qa/sheets.html','<body style="margin:0;background:#1e2322"><script>'+js+'</script>')
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage()
page.on('pageerror',console.error)
await page.goto(pathToFileURL('.qa/sheets.html').href)
for(const cat of [...new Set(ids.map(id=>id.split('_')[0])),'motion']){
 const list=cat==='motion'?Object.keys(tuning.art.animation).flatMap(clip=>Array.from({length:6},(_,i)=>['char_player_'+clip+'_01',i/5])):ids.filter(id=>id.startsWith(cat+'_')).map(id=>{
 const file=names[ids.indexOf(id)],raw=fs.readFileSync('src/catalog/'+file)
 if(cat==='ui')return [id,file.endsWith('svg')?'data:image/svg+xml;base64,'+raw.toString('base64'):'Aa']
 if(cat==='voice'||cat==='audio')return [id,Array.from({length:130},(_,j)=>raw.readInt16LE(44+2*Math.floor((raw.length-46)*j/260))/32768)]
 return [id,.42]
 })
 const url=await page.evaluate(args=>window.sheet(...args),[cat,list])
 fs.writeFileSync(dir+cat+'.jpg',Buffer.from(url.split(',')[1],'base64'))
 console.log(cat,list.length)
}
fs.writeFileSync(dir+'index.json',JSON.stringify(names,null,2))
}finally{await browser.close()}
