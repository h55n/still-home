import {build} from 'esbuild'
import fs from 'node:fs'
const result=await build({entryPoints:['src/main.js'],bundle:true,loader:{'.mp3':'dataurl','.wav':'dataurl','.woff2':'dataurl'},write:false,minify:true,outdir:'build',legalComments:'inline'})
const code=ext=>result.outputFiles.find(f=>f.path.endsWith(ext))?.text||''
fs.mkdirSync('build',{recursive:true})
fs.writeFileSync('build/Still Home.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Still Home • Alder Vale</title><style>body{margin:0;overflow:hidden;background:#101820}canvas{display:block}#ui[hidden]{display:none!important}${code('.css')}</style><body><div id="drawing" role="status" style="position:fixed;inset:0;display:grid;place-items:center;background:#102022;color:#efd9b1;font:18px Plex,sans-serif;z-index:15;pointer-events:none">Opening the cottage…</div><canvas></canvas><div id="ui"></div><script>${code('.js').replaceAll('</script','<\\/script')}</script></body></html>`)
fs.copyFileSync('node_modules/three/LICENSE','build/Three-LICENSE.txt')

fs.copyFileSync('node_modules/@fontsource-variable/ibm-plex-sans/LICENSE','build/Plex-LICENSE.txt')
