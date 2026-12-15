import {season} from './sim.js'
import {areas,names,cell} from './grid.js'
import {tuning} from './config/tuning.ts'
const icons={"use":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#f3e8cd\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n  <title>use</title>\n  <path d=\"M9 13V5a2 2 0 0 1 4 0v5l6 2q2 1 1 4l-2 5H9l-6-7q0-3 3-2l3 2\"/>\n</svg>\n","take":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#f3e8cd\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n  <title>take</title>\n  <path d=\"M12 2v10m-4-4 4 4 4-4M3 15v6h18v-6M7 17h10\"/>\n</svg>\n","place":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#f3e8cd\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n  <title>place</title>\n  <path d=\"M12 2 4 6l8 4 8-4Zm-8 4v8l8 4 8-4V6m-8 4v8M3 18l9 4 9-4\"/>\n</svg>\n","hit":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#f3e8cd\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n  <title>hit</title>\n  <path d=\"M4 14 9 9l2 2 4-4 3 3-4 4 2 2-5 5-7-7ZM3 3l3 3M12 2v3m10 9h-3M3 9h2\"/>\n</svg>\n","block":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#f3e8cd\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n  <title>block</title>\n  <path d=\"M12 2q4 3 9 3c0 9-3 13-9 17C6 18 3 14 3 5q5 0 9-3Zm0 5v10\"/>\n</svg>\n","throw":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#f3e8cd\" stroke-width=\"1.75\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n  <title>throw</title>\n  <path d=\"M3 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0Zm3-8q7-11 15 0M16 9h5V4M2 11l1-1\"/>\n</svg>\n"}
const labels={health:'Health',hunger:'Fullness',thirst:'Water',energy:'Energy',warmth:'Warmth',morale:'Morale',stamina:'Stamina'}
export function clock(s){
 const m=Math.floor(s.minute)
 return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
export function hud(){
 const box=document.createElement('section')
 box.id='hud';document.body.append(box)
 box.innerHTML='<header></header><footer><div id="stats"></div><aside></aside></footer>'
 const header=box.querySelector('header'),stats=box.querySelector('#stats')
 box.querySelector('aside').innerHTML=Object.keys(icons).map((id,i)=>'<div>'+icons[id]+'<span>'+['E','Q','B','Space','F','T'][i]+' '+id+'</span></div>').join('')
 let prev=''
 return (s,canvas)=>{
  box.hidden=!!s.screen
  const here=cell(s.x,s.z)
  box.style.width=canvas.clientWidth+'px';box.style.height=canvas.clientHeight+'px'
  const line='<strong>'+clock(s)+'</strong> Day '+Math.min(30,s.day)+' / 30　'+season(s)+'　'+s.weather+'　'+(1440/s.dayRate).toFixed(0)+'×'+
   '<em>'+names[areas.indexOf(here?.id)]+'　'+(s.run.canister?'Full can':s.run.carry||'')+'</em><b>'+(s.wound?s.wound+' · '+(s.treated?'bound':'injured'):s.warning||'')+'</b>'
  if(header.innerHTML!==line)header.innerHTML=line
  const html=Object.keys(labels).map(k=>'<div class="'+(s[k]<15?'low':'')+'">'+labels[k]+' <strong>'+Math.ceil(s[k])+'</strong><i style="--n:'+s[k]+'%"></i></div>').join('')
  if(html!==prev){stats.innerHTML=html;prev=html}
 }
}