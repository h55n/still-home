import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {block,batch,randomStream} from '../blocks.js'

// Alder Vale's little fleet. All dimensions are in metres, cab facing +Z.
const sides=[-1,1],half=Math.PI/2
const tyre=0x1d2021,trim=0x363936,steel=0x74746a,chrome=0xb0aa96,ivory=0xd0c3a3
const rust=0x84452f,glass=0x23343b,ochre=0xc58641,wood=0x98724e
const paints=[0x925144,0x536e71,0xb29262,0x47665c,0x894439,0x637482]
const round=new RoundedBoxGeometry(1,1,1,1,.078)
const cylinder=new T.CylinderGeometry(.5,.5,1,20)
const dome=new T.SphereGeometry(.5,20,10)
const axis=new T.Vector3(0,1,0)
function body(g,c,x,y,z,w,h,d){
 const part=block(g,c,x,y,z,w,h,d)
 part.geometry=round
 return part
}
function pipe(g,c,a,b,diam){
 const start=new T.Vector3(...a),end=new T.Vector3(...b)
 const dir=end.clone().sub(start),pos=start.lerp(end,.5)
 const p=block(g,c,pos.x,pos.y,pos.z,diam,dir.length(),diam)
 p.geometry=cylinder
 p.quaternion.setFromUnitVectors(axis,dir.normalize())
 return p
}

// One shared wheel mesh. Lug nuts and rim holes rotate with the sidewall.
let wheel
function rollingGear(){
 if(wheel)return wheel
 const g=new T.Group()
 pipe(g,tyre,[-.122,0,0],[.122,0,0],.72)
 pipe(g,0x292b2a,[-.129,0,0],[.129,0,0],.63)
 pipe(g,steel,[-.133,0,0],[.133,0,0],.45)
 pipe(g,trim,[-.139,0,0],[.139,0,0],.34)
 pipe(g,chrome,[-.143,0,0],[.143,0,0],.207)
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,s=Math.sin(a),c=Math.cos(a)
  block(g,0x272726,0,.355*c,.355*s,.236,.026,.055).rotation.x=a
  if(i%4)continue
  block(g,chrome,0,.141*c,.141*s,.285,.039,.035).rotation.x=a
 }
 wheel=batch(g)
 return wheel
}

function cabin(g,paint,front,back,pickup){
 const belt=pickup?1.09:1.29,top=pickup?1.75:2.03
 const screen=front-(pickup?.87:.18),rake=pickup?.31:.19
 const face=screen-rake,mid=(screen+back)/2
 body(g,paint,0,(belt+.51)/2,(front+back)/2,1.624,belt-.51,front-back)
 body(g,paint,0,.64,back+.29,1.652,.38,.49)
 if(pickup){
  body(g,paint,0,belt,front-.45,1.584,.088,.838).rotation.x=.046
  for(const side of sides)block(g,steel,side*.523,belt+.04,front-.45,.019,.019,.78).rotation.x=.046
 }
 // Recessed side windows, pillars, windscreen, wipers and a rain visor.
 body(g,glass,0,(top+belt)/2,(face+back)/2,1.548,top-belt,face-back)
 body(g,paint,0,(top+belt)/2,back+.047,1.602,top-belt,.115)
 block(g,glass,0,belt+.307,back-.014,1.139,.331,.018)
 body(g,paint,0,top+.028,(face+back)/2,1.673,.119,face-back+.161)
 block(g,chrome,0,top-.017,(face+back)/2,1.682,.026,face-back+.19)
 for(const side of sides){
  const x=side*.786
  pipe(g,paint,[x,belt,screen],[x,top,face],.073)
  block(g,paint,x,(belt+top)/2,back+.153,.035,top-belt,.117)
  block(g,trim,x,(belt+top)/2,face-.235,.024,top-belt,.032)
  block(g,ivory,side*.815,belt-.176,mid,.018,.099,screen-back-.059)
  block(g,trim,side*.824,belt-.09,back+.267,.025,.045,.176)
  block(g,trim,side*.817,belt-.346,back+.086,.016,.627,.012)
  block(g,steel,side*.786,.418,back+.301,.238,.09,.476)
  pipe(g,steel,[x,belt+.048,face],[side*.88,belt+.257,face+.05],.029)
  body(g,trim,side*.892,belt+.255,face+.055,.089,.208,.118)
  block(g,chrome,side*.892,belt+.255,face-.006,.071,.175,.011)
  pipe(g,tyre,[side*.71,belt+.064,screen+.006],[side*.155,belt+.152,screen-.022],.023)
  block(g,ochre,side*.673,top+.082,face+.036,.097,.042,.081)
 }
 const window=block(g,0x394c51,0,(belt+top)/2,(screen+face)/2,1.527,Math.hypot(top-belt,rake),.048)
 window.rotation.x=-Math.atan2(rake,top-belt)
 // Roof creases catch the low sun from either side.
 for(let i=-2;i<=2;i++)block(g,paint,i*.26,top+.089,(face+back)/2,.04,.018,(face-back)*.8)
 body(g,trim,0,.81,front,.91,.362,.064)
 for(let j=0;j<5;j++)block(g,steel,0,.671+j*.065,front+.041,.864,.022,.018)
 block(g,ivory,0,.87,front+.054,.16,.079,.014)
 body(g,steel,0,.502,front+.042,1.727,.161,.156)
 block(g,ochre,0,.505,front+.126,.346,.091,.016)
 for(const side of sides){
  body(g,trim,side*.609,.786,front,.294,.24,.068)
  block(g,ochre,side*.77,.814,front,.047,.117,.052)
 }
}

function boxBody(g,paint){
 body(g,0xbdb298,0,1.715,-.914,1.758,1.808,3.423)
 for(const side of sides){
  const x=side*.884
  for(const y of [.862,2.56])block(g,steel,x,y,-.914,.049,.078,3.404)
  for(const z of [-2.565,.746])block(g,chrome,x,1.706,z,.055,1.747,.083)
  block(g,paint,x,1.342,-.91,.025,.359,3.302)
  block(g,paint,x,1.616,-.91,.026,.071,3.302)
  for(let j=0;j<12;j++)block(g,chrome,x,1.704,-2.437+j*.274,.042,1.641,.021)
  block(g,steel,side*.208,1.706,-2.652,.037,1.625,.038)
  for(const y of [1.081,1.78,2.334])block(g,steel,side*.75,y,-2.634,.194,.063,.038)
  block(g,trim,side*.24,1.26,-2.682,.19,.04,.02)
 }
 for(let j=0;j<10;j++)block(g,chrome,0,2.621,-2.408+j*.33,1.672,.024,.032)
 block(g,trim,0,1.714,-2.63,.022,1.76,.024)
}

function tankBody(g,paint){
 const y=1.616
 pipe(g,chrome,[0,y,-2.356],[0,y,.568],1.607)
 for(const z of [-2.356,.568])block(g,steel,0,y,z,1.61,1.61,.543).geometry=dome
 for(const side of sides){
  block(g,paint,side*.803,y,-.91,.018,.205,2.892)
  pipe(g,steel,[side*.784,.85,-2.498],[side*.784,.85,.734],.109)
  for(const z of [-2.2,-.89,.396])block(g,steel,side*.611,1.035,z,.158,.389,.119)
  pipe(g,steel,[side*.255,2.493,-2.221],[side*.255,2.493,.346],.044)
  pipe(g,chrome,[side*.225,.92,-2.695],[side*.225,2.411,-2.695],.038)
 }
 for(const z of [-2.187,-.89,.384]){
  pipe(g,trim,[0,y,z-.038],[0,y,z+.038],1.638)
  pipe(g,steel,[0,y,z-.02],[0,y,z+.02],1.652)
 }
 block(g,steel,0,2.415,-.96,.531,.039,2.873)
 for(const z of [-1.632,-.21])pipe(g,paint,[0,2.424,z],[0,2.545,z],.394)
 for(let i=0;i<7;i++)pipe(g,steel,[-.223,.998+i*.21,-2.693],[.223,.998+i*.21,-2.693],.035)
 block(g,ochre,.5,1.635,-2.595,.227,.227,.04).rotation.z=.7854
}

function openBody(g,paint,pickup,index){
 const rear=pickup?-2.28:-2.61,end=pickup?-.407:.798,z=(rear+end)/2,len=end-rear
 for(let i=-4;i<=4;i++)block(g,pickup?steel:wood,i*.174,.806,z,.166,.105,len)
 for(const s of sides){
  body(g,paint,s*.808,1.028,z,.104,.486,len)
  block(g,steel,s*.808,1.282,z,.124,.044,len)
  for(let i=0;i<4;i++)block(g,trim,s*.862,1.029,rear+.07+i*(len-.14)/3,.031,.442,.045)
 }
 body(g,paint,0,1.032,rear,1.685,.464,.088)
 block(g,trim,0,1.18,rear-.05,.296,.059,.016)
 if(pickup){
  pipe(g,tyre,[-.336,.86,-.927],[-.336,1.065,-.927],.733)
  pipe(g,steel,[-.336,1.064,-.927],[-.336,1.074,-.927],.391)
  for(let i=0;i<2;i++){
   const x=.32-i*.578,cz=-1.656+i*.199
   body(g,i?wood:0x667353,x,1.123,cz,.54,.536,.728)
   for(const s of sides)block(g,trim,x+s*.17,1.399,cz,.043,.023,.707)
  }
 }else{
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const p=block(g,[wood,0x947053,0xb08e68][(i+j+index)%3],-.57+.226*i,.925+.129*j,z,.216,.123,3.16)
   p.position.z+=.024*Math.sin(4*i+j)
  }
  for(const cz of [-1.904,.143]){
   block(g,ochre,0,1.388,cz,1.41,.027,.079)
   for(const s of sides)pipe(g,ochre,[s*.69,1.39,cz],[s*.875,.806,cz],.053)
  }
 }
}

export function vehicle(kind,index=0){
 const g=new T.Group(),shell=new T.Group(),head=new T.Group(),tail=new T.Group()
 const pickup=kind==='pickup',front=pickup?2.262:2.618,rear=pickup?-2.28:-2.61
 const paint=paints[(index+['box','tank','pickup','flatbed'].indexOf(kind))%paints.length]
 const rng=randomStream(index+8941)
 g.name='Alder Vale '+kind+' '+index
 body(shell,trim,0,.553,0,1.353,.373,front-rear-.164)
 cabin(shell,paint,front,pickup?-.359:.883,pickup)
 if(kind==='box')boxBody(shell,paint)
 else if(kind==='tank')tankBody(shell,paint)
 else openBody(shell,paint,pickup,index)
 body(shell,steel,0,.469,rear-.042,1.727,.148,.152)
 block(shell,ochre,0,.502,rear-.121,.334,.084,.014)
 const axle=pickup?1.492:1.718,centres=[]
 for(const s of sides){
  for(const end of sides){
   const z=front-(pickup?.836:.847)
   const at=end>0?z:-axle
   centres.push([s*.724,.368,at])
   body(shell,paint,s*.789,.791,at,.221,.099,.729)
   for(const a of sides)block(shell,paint,s*.797,.673,at+a*.369,.191,.292,.081).rotation.x=a*.583
   block(shell,tyre,s*.741,.351,at-.44,.249,.371,.035)
   for(let i=0;i<9;i++){
    block(shell,rng()>.4?rust:steel,s*.901,.766+rng()*.057,at+rng()*.655-.327,.009,.012+rng()*.033,.027+rng()*.086)
   }
  }
  body(shell,trim,s*.653,.639,rear-.042,.343,.181,.099)
  body(head,ivory,s*.592,.784,front+.055,.218,.138,.046)
  body(tail,0xce3e48,s*.67,.641,rear-.103,.208,.113,.03)
  block(shell,ochre,s*.796,.641,rear-.103,.052,.106,.03)
  if(!pickup){
   body(shell,steel,s*.695,.523,0,.28,.34,1.419)
   for(const z of [-.47,.46])block(shell,trim,s*.8,.527,z,.091,.344,.064)
  }
 }
 const chassis=batch(shell)
 // Keep panel weathering in vehicle space, independent of the road beneath.
 const shader=chassis.material.onBeforeCompile
 chassis.material.onBeforeCompile=program=>{
  shader(program)
  program.vertexShader=program.vertexShader.replace('place=(modelMatrix*vec4(position,1.)).xyz;', 'place=position;')
 }
 chassis.material.customProgramCacheKey=()=>'vale-fleet'
 const wheels=rollingGear(),rolling=new T.InstancedMesh(wheels.geometry,wheels.material,4)
 rolling.castShadow=rolling.receiveShadow=true
 const headlights=batch(head),brakes=batch(tail)
 for(const lights of [headlights,brakes]){
  lights.castShadow=false
  lights.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.28})
 }
 headlights.material.emissive.set(0xffe2a1)
 brakes.material.emissive.set(0xce3e48)
 g.add(chassis,rolling,headlights,brakes)
 const matrix=new T.Matrix4()
 let last
 g.userData.drive=(distanceMetres,night,braking)=>{
  if(distanceMetres!==last){
   last=distanceMetres
   matrix.makeRotationX(distanceMetres/.368)
   for(let i=0;i<4;i++)rolling.setMatrixAt(i,matrix.setPosition(...centres[i]))
   rolling.instanceMatrix.needsUpdate=true
  }
  headlights.material.emissiveIntensity=night?3.4:.045
  brakes.material.emissiveIntensity=braking?4.2:night?.74:.05
 }
 g.userData.drive(0,false,false)
 return g
}
