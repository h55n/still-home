import {box,ball,cyl,group,batch,shade} from './kit.js'
// Pip has claimed the rug. Bedside scraps become a small gallery as the walk opens up.
export function keepsakes(inside,shell,scene){
 const cat=group(inside),body=group(cat),head=group(cat),tail=group(cat)
 cat.position.set(-2.68,.199,1.22)
 const fur='#d18845',milk='#ffe0ab',dark='#713d27'
 shade(cat,0,.007,0,1.62,1.05)
 ball(body,0,.16,0,.39,.202,.217,fur)
 for(let i=-2;i<=2;i++)ball(body,i*.11,.25,0,.034,.118-Math.abs(i)*.02,.189,dark)
 for(let k of [-1,1])ball(body,.31,.082,k*.134,.17,.066,.075,milk)
 head.position.set(.29,.32,.045)
 ball(head,0,0,0,.19,.19,.2,fur)
 for(let k of [-1,1]){
  cyl(head,-.033,.173,k*.116,.006,.091,.175,fur,4)
  ball(head,.168,.017,k*.081,.014,.015,.037,'#231c1a')
  ball(head,.176,-.05,k*.037,.047,.048,.057,milk)
 }
 ball(head,.22,-.027,0,.018,.022,.028,'#58322a')
 tail.position.set(-.29,.111,0)
 for(let i=0;i<10;i++)ball(tail,-.17*Math.sin(i*.38),0,i*.042,.065,.063,.07,i===9?milk:i%3?fur:dark)
 for(const o of [body,head,tail])batch(o)
 cat.traverse(o=>{o.layers.set(1);o.castShadow=false})
 const solar=group(shell),collector=group(scene)
 solar.position.set(2.8,4.53,2.16);solar.rotation.x=.41
 box(solar,0,0,0,4.35,.1,2.17,'#aca38a')
 for(let i=0;i<8;i++)for(let j=0;j<4;j++)box(solar,i*.53-1.855,.063,j*.52-.78,.512,.04,.5,'#20354a')
 batch(solar)
 cyl(collector,3.37,.6,5.5,.54,.47,1.2,'#4f6967',20)
 for(let i=0;i<5;i++)cyl(collector,3.37,.09+i*.272,5.5,.56,.56,.04,'#a39878',20)
 batch(collector)
 const collection=[]
 for(let i=0;i<6;i++){
  const a=group(inside);collection.push(a)
  a.position.set(1.51,2.35-(i%2)*.68,-3.85+Math.floor(i/2)*.76)
  box(a,0,0,0,.07,.59,.65,'#e8d6b7')
  box(a,.045,.04,0,.03,.42,.51,['#846c60','#898e7d','#67808b'][i%3])
  ball(a,.065,.106,.096,.018,.063,.063,'#ffce89')
  for(let j=0;j<4;j++)ball(a,.06,-.124,j*.104-.156,.018,.048+(j+i)%3*.04,.092,'#334338')
  batch(a)
 }
 return (s,t)=>{
  body.scale.y=1+.055*Math.sin(t*2.7)
  head.rotation.z=Math.cos(t*.92)*.066+(s.pipDay===s.day?.19:-.3)
  head.rotation.y=-.44+Math.sin(t*.74)*.17;tail.rotation.y=Math.sin(t*1.9)*.25
  solar.visible=!!s.solar;collector.visible=s.capacity>12
  collection.forEach((o,i)=>o.visible=i<s.found.length)
 }
}
