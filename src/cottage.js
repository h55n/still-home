import * as T from 'three'
import {block as b,batch,randomStream} from './blocks.js'

const trim=0xf0d9ad,cedar=0x955938,dark=0x433631,ivy=0x465c43
const clay=new T.CylinderGeometry(.55,.39,1,14),rim=new T.CylinderGeometry(.52,.52,1,14),blade=new T.SphereGeometry(.5,5,4)
function pot(g,x,y,z,r){
 b(g,0xbd673c,x,y+.16,z,.32,.32,.32).geometry=clay
 b(g,0xe19057,x,y+.32,z,.37,.056,.37).geometry=rim
 for(let i=0;i<12;i++){
  const a=i*2.39
  const leaf=b(g,[ivy,0x7e973d,0x497445][i%3],x+.17*Math.sin(a),y+.42+r()*.27,z+.17*Math.cos(a),.11,.44,.08,a)
  leaf.geometry=blade;leaf.rotateX(.4+r()*.8)
 }
}

export function cottage(g,sides){
 const r=randomStream(305)
 // Staggered, worn oak boards over dark joists. Keep the rug above the finish.
 b(g,dark,6.5,-.083,5.5,8.26,.14,6.22)
 const grain=randomStream(773)
 for(let row=0;row<31;row++){
  const z=2.5+row*.2
  let start=2.4
  while(start<10.59){
   const end=Math.min(10.6,start+(start===2.4?.54+grain()*1.8:1.8+grain()*1.6))
   const width=end-start
   b(g,[0xa36948,0x995e40,0xa46c4a,0xb67b50,0x985f45][Math.floor(grain()*5)],(start+end)/2,-.025,z,width-.009,.054,.194)
   if(width>.25)for(const dx of [.05,width-.05])b(g,dark,start+dx,.003,z,.012,.004,.014)
   start=end
  }
 }
 for(const x of [2.4,10.6])b(g,cedar,x,.02,5.5,.105,.086,6.29)
 for(const z of [2.4,8.6])b(g,cedar,6.5,.02,z,8.26,.086,.103)
 // The front step and the drying garden are both in the cutaway.
 const herb=randomStream(803)
 for(const x of [4.67,8.2]){
  for(let i=0;i<8;i++){
   const a=i*2.4,h=.58+herb()*.24
   const u=x+.18*Math.sin(a),v=9.13+.17*Math.cos(a)
   b(g,ivy,u,h/2,v,.015,h,.015)
   b(g,i%2?0xd58e47:0xf2ce83,u,h,v,.105,.086,.105).geometry=blade
  }
 }
 for(let i=0;i<8;i++)b(g,i%2?0x886347:0xbb9568,6.5,.087,9.18+i*.065,1.17,.015,.063)
 for(const x of [6.02,6.98])b(g,dark,x,.098,9.41,.036,.01,.51)
 // A worn flagstone path along the beds, and stakes with seed labels.
 for(let i=0;i<13;i++){
  const z=3.16+i*.475
  b(g,[0x807b69,0x938979,0x776f5d][i%3],11.44+herb()*.11,.002,z,.76,.055,.445,herb()*.17-.085).geometry=rim
 }
 for(let j=0;j<5;j++){
  b(g,cedar,12.92,.29,3.21+j,.032,.43,.035)
  b(g,trim,12.92,.458,3.21+j,.158,.095,.032)
  b(g,[0x975734,0x7e8332,0x4b6d3f][j%3],12.92,.465,3.23+j,.107,.027,.01)
 }
 for(const y of [.83,1.37,1.82]){
  b(sides[1],cedar,10.34,y,6.42,.3,.07,1.57)
  for(let i=0;i<6;i++){
   const z=5.82+i*.238,h=.18+.09*herb()
   b(sides[1],i%2?0x4c6451:0x9a532b,10.29,y+.03+h/2,z,.174,h,.174).geometry=clay
   b(sides[1],trim,10.29,y+.035+h,z,.166,.033,.166).geometry=rim
   b(sides[1],trim,10.201,y+.11,z,.017,.071,.098)
  }
 }
 // Woven runner with bone-coloured fringe along the bedside.
 for(const [i,c] of [dark,trim,0x405860].entries())b(g,c,8.94,.009+i*.006,5.5,1.71-.125*i,.007,.68-.108*i)
 for(let i=0;i<5;i++)b(g,0xdfb868,8.37+i*.285,.03,5.5,.105,.007,.105,.785)
 for(const x of [8.04,9.84])for(let i=0;i<13;i++)b(g,trim,x,.009,5.21+i*.046,.105,.011,.016)
 // Built-in shelves, book spines and the blue enamel kitchen.
 for(const x of [3.46,4.48,7.6,8.6,9.6]){
  b(g,0x547473,x,.42,2.98,.986,.83,.59)
  b(g,0xc5935c,x,.875,2.98,1,.092,.66)
  for(const dx of [-.24,.24]){
   b(g,0x365253,x+dx,.45,3.285,.432,.68,.045)
   b(g,0x608380,x+dx,.45,3.32,.355,.57,.025)
   b(g,0xe5ba69,x+dx,.68,3.35,.106,.035,.05)
  }
 }
 for(const x of [3.48,4.48,8.54,9.54]){
  const wall=sides[0]
  for(const a of [-.49,.49])b(wall,dark,x+a,1.5,2.85,.055,1.17,.4)
  for(let j=0;j<3;j++){
   b(wall,cedar,x,1+j*.36,2.85,1,.046,.4)
   for(let k=0;k<7;k++){
    const h=.16+r()*.15,u=x-.39+k*.124
    b(wall,[0xb56845,0x355a52,0xd5b375,0x934d3e,0x465355][(k+j)%5],u,1+j*.36+h/2,2.94,.105,h,.197)
    b(wall,trim,u,1.07+j*.36,3.043,.075,.018,.008)
   }
  }
 }
 for(let j=0;j<4;j++)b(sides[3],cedar,2.88,.32+j*.43,6,.37,.06,1.85)
 for(let j=0;j<4;j++)for(let k=0;k<12;k++){
  const h=.19+r()*.18
  b(sides[3],[0xb5654a,0xc19d64,0x455758,0x804637][k%4],2.94,.35+j*.43+h/2,5.2+k*.14,.24,h,.115)
 }
 for(const [x,z] of [[3.1,4.4],[3.2,7.82],[9.88,7.8],[6.91,3.3],[8.2,9.1],[4.67,9.15]])pot(g,x,.02,z,r)
 // Planked porch and raised, individually edged planting beds.
 for(let j=0;j<9;j++)b(g,j%3?cedar:0xb67148,6.5,.04,8.67+j*.15,3.3,.08,.144)
 for(let j=0;j<5;j++){
  const z=3.5+j
  for(const a of [-1,1]){
   b(g,cedar,12.5+a*.51,.119,z,.064,.24,1)
   b(g,0xa67b50,12.5,.119,z+a*.47,1.05,.24,.06)
  }
  b(g,0x62412e,12.5,.082,z,1,.145,.95)
  for(let i=0;i<16;i++)b(g,i%3?0x513a30:0x8e6546,12.1+r()*.8,.17,z-.39+r()*.78,.068,.044,.083,r())
 }
 // Narrow cold frame at the back of the kitchen garden.
 for(const z of [1.22,1.94,2.66]){
  for(const a of [-1,1]){
   b(g,trim,12.4+a*.88,.69,z,.044,1.38,.055)
   b(g,trim,12.4+a*.44,1.58,z,.995,.05,.055).rotation.z=-a*.46
   for(let i=0;i<14;i++){
    const angle=i*2.4,dist=.09+.17*r()
    const sprig=b(g,[ivy,0x587d50,0x78964c][i%3],12.4+a*.48+dist*Math.sin(angle),.22+r()*.18,z+dist*Math.cos(angle),.13,.56,.08,angle)
    sprig.geometry=blade;sprig.rotateX(.24+r())
   }
  }
 }
 for(const x of [11.52,12.4,13.28])b(g,trim,x,x===12.4?1.8:1.36,1.94,.05,.049,1.5)

}

export function exterior(){
 const g=new T.Group()
 for(const a of [-1,1]){
  const x=6.5+a*4,z=5.5+a*3
  for(let i=0;i<11;i++){
   b(g,0x82908a,6.5,.1+i*.2,z,8.22,.186,.22)
   b(g,0x82908a,x,.1+i*.2,5.5,.22,.186,6.1)
  }
  for(const u of [3.98,8.99]){
   b(g,trim,u,1.28,z+a*.14,1.44,1.23,.1)
   b(g,0xffe4a4,u,1.28,z+a*.21,1.28,1.1,.07)
   b(g,dark,u,1.28,z+a*.25,.055,1.12,.04)
   b(g,trim,u,.65,z+a*.24,1.58,.084,.28)
  }
  for(let j=0;j<11;j++)b(g,0x7c8c84,x,2.22+.118*j,5.5,.18,.12,6.05-j*.54)
  const roof=b(g,0x39494b,6.5,2.86,5.5+a*1.74,8.9,.15,3.84)
  roof.rotation.x=a*.405
  for(let j=0;j<34;j++){
   const seam=b(g,0x536260,2.12+j*.265,2.96,5.5+a*1.74,.041,.066,3.84)
   seam.rotation.x=a*.405
  }
  for(const side of [-1,1])b(g,trim,6.5+side*4.46,2.87,5.5+a*1.74,.086,.2,3.84).rotation.x=a*.405
 }
 // Patched standing seams and a stepped brick flue.
 for(let i=0;i<14;i++){
  b(g,i%4?0x744434:0x97563a,3.58,2.84+i*.105,4.27,.46,.1,.47)
  b(g,0x50382b,3.58+(i%2?.106:-.106),2.84+i*.105,4.507,.012,.1,.01)
 }
 b(g,dark,3.58,4.32,4.27,.56,.127,.57)
 b(g,0x191a20,3.58,4.387,4.27,.36,.013,.37)
 for(let i=0;i<3;i++){
  const z=7.13+i*.125
  b(g,i%2?0x955339:0x995f3e,7.565+i*.265,3.017-(z-7.24)*.43,z,.208,.027,.67).rotation.x=.405
 }
 b(g,dark,6.5,1,8.68,1.28,2,.16)
 b(g,cedar,6.5,.96,8.77,1.04,1.92,.065)
 b(g,0xffdb88,6.5,1.45,8.81,.72,.64,.03)
 b(g,0x344547,6.5,2.09,9.23,3.39,.12,1.44).rotation.x=.14
 for(const x of [4.96,8.04])b(g,cedar,x,1,9.74,.105,2,.105)
 return batch(g)
}
