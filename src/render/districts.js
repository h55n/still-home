import * as T from 'three'
import {block as b,randomStream} from '../blocks.js'

// Board colour, dado, floor and the trade practised at each premises.
const finishes={
 A:[0xc0aa7f,0x546046,0x826343,'orchard'],
 B:[0x99a9a8,0x355760,0x626a68,'pump'],
 C:[0x99978b,0x3d4746,0x6a6358,'switch'],
 D:[0x9a6952,0x503d33,0x746250,'freight'],
 E:[0xc4ae8d,0x784839,0x916e4e,'ranger'],
 F:[0xe3c077,0x766044,0x916344,'linen'],
 H:[0xe3c8a5,0x784e3a,0xad8f72,'bakery'],
 J:[0xb3bab1,0x415e5c,0xa8a28a,'clinic'],
 K:[0x8f9281,0x49554b,0x655d4d,'sluice'],
 L:[0xcbb390,0x72453e,0x886442,'hall'],
 M:[0x968677,0x3b5351,0x706458,'station'],
 N:[0xb38e69,0x674433,0x685d4b,'freight'],
 O:[0x988c83,0x4d4944,0x544e45,'switch']
}
const steel=0x45494a,dark=0x2b2b28,brass=0xc79b51,cream=0xd5c5a7,rust=0x914c36
const round=new T.CylinderGeometry(.5,.5,1,10),fruit=new T.SphereGeometry(.5,7,5)
function cyl(g,c,x,y,z,d,h){
 const p=b(g,c,x,y,z,d,h,d)
 p.geometry=round
 return p
}
function oval(g,c,x,y,z,w,h,d){
 const p=b(g,c,x,y,z,w,h,d)
 p.geometry=fruit
 return p
}
function pipe(g,c,x,y,z,d,h){
 const p=cyl(g,c,x,y,z,d,h)
 p.rotation.z=Math.PI/2
 return p
}
function desk(g,x,z,trim){
 for(const a of [-.34,.34])for(const u of [-.23,.23])b(g,trim,x+a,.35,z+u,.061,.71,.061)
 b(g,trim,x,.625,z,.81,.13,.498)
 b(g,0xad8962,x,.725,z,.89,.07,.64)
 b(g,brass,x,.623,z+.26,.18,.036,.04)
}

export function district(g,sides,id,m){
 const [paint,trim,base,trade]=finishes[id]
 const [l,n,r,s]=m.bounds,w=r-l+1,d=s-n+1
 const random=randomStream(1703+id.charCodeAt(0)*117)
 const warm='AEFL'.includes(id),tile='HJ'.includes(id)
 const h=warm?2.26:tile?2.42:2.62
 // Trade markers are riveted to the standing threshold at the left
 // jamb, so silhouettes survive even when both front walls cut away.
 const sign=new T.Group()
 sign.position.set(5.56,0,s+.52)
 g.add(sign)
 cyl(sign,steel,0,1,0,.081,2)
 for(const y of [.1,1.2,1.95])cyl(sign,brass,0,y,0,.137,.074)
 const colour={clinic:0x903a34,bakery:0xb77940,station:0x315968,orchard:0x546e3a}[trade]||trim
 b(sign,colour,0,1.48,0,.74,.69,.107)
 for(const y of [1.15,1.82])b(sign,brass,0,y,0,.81,.048,.136)
 for(const side of [-1,1]){
  const z=.066*side
  const line=(x,y,w,h,a=0)=>{b(sign,cream,x,1.48+y,z,w,h,.026).rotation.z=a}
  if(trade==='clinic'){line(0,0,.49,.155);line(0,0,.155,.49)}
  else if(trade==='orchard'||trade==='bakery'){
   line(0,0,.035,.44)
   for(const a of [-1,1])for(let j=0;j<3;j++)oval(sign,cream,a*.079,1.36+j*.121,z,.156,.069,.047).rotation.z=a*.52
  }else if(trade==='switch'){
   line(.037,.099,.082,.29,-.72);line(-.037,-.099,.082,.29,-.72);line(0,0,.21,.071)
  }else if(trade==='station'||trade==='freight'){
   for(const a of [-1,1])line(a*.112,0,.049,.47)
   for(let j=-1;j<2;j++)line(0,j*.128,.395,.044)
  }else if(trade==='pump'||trade==='sluice'){
   for(let j=-1;j<2;j++)for(const a of [-1,1])line(a*.106,j*.132,.23,.047,.38*a)
  }else{
   line(0,-.09,.34,.2)
   for(const a of [-1,1])line(a*.106,.109,.308,.07,-a*.66)
  }
 }
 // Staggered floorboards, quarry tiles or wide poured concrete bays.
 b(g,dark,l+w*.5,-.07,n+d*.5,w,.108,d)
 const pitch=warm?.193:tile?.415:1.41,run=warm?2.34:tile?.415:1.81
 const palette=[1,.88,.94,1.05].map(f=>new T.Color(base).multiplyScalar(f).getHex())
 for(let j=0;j<d/pitch;j++){
  const depth=Math.min(pitch,d-j*pitch)
  for(let i=0,start=0;start<w;i++){
   const len=Math.min(w-start,run*(i===0&&warm?.35+.64*random():1))
   const c=tile&&(i+j)%2?(id==='H'?0x775945:0x627976):palette[Math.floor(random()*4)]
   b(g,c,l+start+len*.5,-.009,n+j*pitch+depth*.5,Math.max(.001,len-.005),.018,Math.max(.001,depth-.004))
   start+=len
  }
 }
 if(warm){
  const x=l+w/2,z=n+d/2
  for(const [i,c] of [trim,cream,id==='F'?0x774736:0x3f5955].entries())b(g,c,x,.006+i*.004,z,2.32-.135*i,.008,1.92-.135*i)
  for(let k=-3;k<=3;k++)b(g,0xc49c68,x+k*.26,.021,z,.143,.009,.143,.785)
 }else if(!tile){
  for(let i=0;i<14;i++)for(const a of [-1,1])b(g,0xb29452,6.5+a*.71,.008,s+.21-i*.38,.086,.01,.302)
  for(const a of [-1,1])for(let j=0;j<7;j++)oval(g,0x463c30,l+1.5+random()*.5,.006,s-1.5+random()*.47*a,.14+random()*.68,.013,.15+random()*.34)
 }
 for(let i=0;i<45;i++){
  const x=l+1+random()*(w-2),z=n+1+random()*(d-2)
  b(g,i%6?0x584936:cream,x,.007,z,.02+random()*.108,.009,.033+random()*.05,random()*6)
 }
 const shell=(side,len)=>{
  const sideGroup=sides[side],u=new T.Group()
  sideGroup.add(u)
  u.position.set([l+.5,r+.5,r+.5,l+.5][side],0,[n+.5,n+.5,s+.5,s+.5][side])
  u.rotation.y=-side*Math.PI/2
  const parts=side===2?[[-.5,r-6-.52],[r-6+.52,len-.5]]:[[-.5,len-.5]]
  for(const [start,end] of parts){
   const length=end-start,mid=(start+end)/2
   if(length<=0)continue
   b(u,paint,mid,h*.5,0,length,h,.205)
   b(u,trim,mid,.453,0,length,.906,.222)
   for(const y of [.082,.91,h-.124])b(u,trim,mid,y,0,length,.084,.285)
   b(u,0x343d42,mid,h+.01,0,length,.065,.258)
   b(u,0x77808a,mid,h+.053,0,length,.022,.21)
   if(warm||tile){
    for(let x=start+.18;x<end;x+=tile?.32:.163)b(u,dark,x,.455,.112,.012,.8,.007)
    if(tile)for(const y of [.3,.6])b(u,dark,mid,y,.113,length,.013,.009)
   }else{
    const brick=id==='D'||id==='M'||id==='N'
    if(brick){
     for(let j=0;j<12;j++)b(u,0x604e43,mid,.974+j*.125,.105,length,.011,.008)
     for(let k=0;k<38;k++)b(u,0x694a39,start+random()*length,1.036+Math.floor(random()*11)*.125,.106,.011,.119,.006)
    }else for(let x=start+.17;x<end;x+=.171)b(u,0x76736b,x,h*.64,-.109,.058,h*.65,.045)
   }
   for(let x=start+.05;x<end;x+=1.68)b(u,trim,x,h*.5,0,.089,h,.295)
   for(let k=0;k<length*4;k++){
    const height=.04+random()*.26
    b(u,0x514339,start+random()*length,.12+height/2,.114,.019+random()*.037,height,.008)
   }
   if(length>1.7){
    const x=side===0?len*.5-1:mid
    const span=warm?1.36:1.55
    b(u,trim,x,1.56,0,span+.16,1.09,.29)
    for(const a of [-1,1]){
     for(const face of [-1,1]){
      b(u,0x536b70,x+a*span*.25,1.56,.15*face,span*.47,.913,.019)
      b(u,0x899a96,x+a*span*.25,1.814,.161*face,span*.455,.33,.008)
     }
     if(warm)for(let k=0;k<4;k++)cyl(u,k%2?0xad8457:0xccab80,x+a*(span*.5-.05*k),1.57,.212,.085,1.24)
    }
    b(u,trim,x,1.55,0,span,.042,.35)
    b(u,base,x,1.02,0,span+.25,.05,.51)
   }
  }
  if(side===2){
   const x=r-6
   for(const a of [-1,1])b(u,trim,x+a*.566,1,0,.107,2.08,.33)
   b(u,trim,x,(h+2)/2,0,1.21,h-2,.267)
   b(u,brass,x,.022,0,1.035,.042,.275)
  }
  if(side===1||side===3)tradeBay(u,trade,trim,len,random,side)
 }
 for(let i=0;i<4;i++)shell(i,i%2?d:w)
}
// Equipment stays in the wall footprint. Its parent disappears with the cut edge.
function tradeBay(g,trade,trim,len,r,side){
 const x=side===1?1.37:len-2.37
 if(['pump','sluice','switch'].includes(trade)){
  for(const a of [-1,1]){
   const u=x+a*.42
   if(trade==='switch'){
    b(g,steel,u,1.04,.27,.77,1.91,.29)
    b(g,trim,u,1.07,.43,.69,1.71,.028)
    for(let j=0;j<8;j++){
     b(g,dark,u,.48+j*.12,.461,.51,.08,.05)
     for(const dx of [-.14,0,.14])b(g,j%3?cream:rust,u+dx,.48+j*.12,.49,.054,.035,.04)
    }
   }else{
    cyl(g,trim,u,1.04,.34,.24,2.08)
    for(const y of [.25,1.07,1.82])cyl(g,steel,u,y,.34,.313,.061)
    const wheel=new T.TorusGeometry(.178,.021,5,13)
    const valve=b(g,rust,u,.95,.46,1,1,1);valve.geometry=wheel
    for(const angle of [0,1.57])b(g,rust,u,.95,.46,.348,.022,.024).rotation.z=angle
   }
   cyl(g,cream,u,1.6,.461,.222,.047).rotation.x=1.57
   b(g,dark,u,1.63,.49,.012,.089,.014).rotation.z=.58*a
  }
 }else if(['ranger','station','hall'].includes(trade)){
  b(g,trim,x,1.36,.19,1.72,1.1,.1)
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   const u=x-.62+.304*i,y=1.154+.43*j
   b(g,cream,u,y,.25,.264,.37,.012).rotation.z=r()*.13-.065
   for(let k=0;k<4;k++)b(g,steel,u,y+.116-k*.056,.259,.15+r()*.052,.016,.006)
  }
  if(trade==='station'){
   const u=side===1?len-2.25:1.25
   for(const [z,c,d] of [[.21,dark,.7],[.25,cream,.61]])cyl(g,c,u,1.66,z,d,.068).rotation.x=1.57
   for(const a of [.64,-1.26])b(g,dark,u-.107*Math.sin(a),1.66+.107*Math.cos(a),.293,.023,.23,.018).rotation.z=a
  }
  b(g,trim,x,.49,.32,1.75,.091,.35)
  for(const a of [-.64,.64])b(g,dark,x+a,.21,.33,.068,.45,.19)
 }else{
  const goods=trade==='bakery'||trade==='orchard'
  for(const a of [-.86,.86])b(g,trim,x+a,.958,.32,.065,1.915,.34)
  for(let j=0;j<4;j++){
   const y=.14+j*.48
   b(g,trim,x,y,.325,1.72,.055,.35)
   if(goods){
    for(let i=0;i<5;i++)oval(g,trade==='bakery'?0xc1833f:i%2?0x9c492f:0x849249,x-.64+.32*i,y+.135,.34,.263,.211,.23)
    b(g,0xa37949,x,y+.065,.484,1.69,.09,.025)
   }else if(trade==='linen'){
    for(let k=0;k<3;k++)for(const a of [-.41,.41])b(g,[cream,0x647675,0xb18b70][k],x+a,y+.102+k*.109,.32,.73,.11,.317,r()*.055)
   }else if(trade==='clinic'){
    for(let i=0;i<7;i++){
     const u=x-.69+i*.23
     cyl(g,i%2?0x5c4030:0x466263,u,y+.176,.31,.148,.302)
     cyl(g,cream,u,y+.157,.31,.151,.119)
     cyl(g,brass,u,y+.341,.31,.119,.044)
    }
   }else for(const a of [-.41,.41]){
    b(g,0x8c6949,x+a,y+.226,.32,.76,.375,.323)
    b(g,cream,x+a+.12,y+.233,.49,.242,.128,.022)
    b(g,steel,x+a-.188,y+.226,.49,.041,.386,.018)
   }
  }
 }
}

export function support(g,name,x,z){
 if(!['call sheet','guest book','ledger','train order','line key','bread tin','pass map','loaf','handset','bench token','warning pin','seed packet','seed jar'].includes(name))return 0
 desk(g,x,z,0x674733)
 if(name==='bread tin'||name==='loaf'){
  for(let i=0;i<2;i++)oval(g,0xc48745,x-.28+i*.245,.823,z-.202,.2,.133,.134)
 }
 return .76
}
