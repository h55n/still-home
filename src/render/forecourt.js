import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {randomStream} from '../blocks.js'
import {kit,bake,mat,palette} from './finish.js'
import {shop} from './shop.js'
import {pumps} from './pumps.js'
import {verge} from './verge.js'

const {box:b,cyl,tube,sign}=kit
const pi=Math.PI
function panel(i,r){
 const g=new T.Group()
 // Local normal +Z faces the interior. Sections either side of the entrance.
 for(const [x,w] of i===2?[[-1.775,3.45],[2.275,2.45]]:[[0,7]]){
  b(g,'cream',x,1.26,0,w,2.52,.185)
  b(g,'paint',x,.37,.095,w,.72,.019)
  b(g,'dark',x,.062,.11,w,.105,.03)
  b(g,'red',x,2.41,.095,w,.11,.022)
  b(g,'red',x,2.41,-.095,w,.11,.02)
  for(let j=0;j<30;j++){
   const h=.04+r()*.29
   b(g,'earth',x+(r()-.5)*w,h/2,.107,.019+r()*.09,h,.007)
  }
 }
 if(i===2){
  for(const x of [-.05,1.05])b(g,'steel',x,1,0,.082,2,.208)
  b(g,'cream',.5,2.25,0,1.22,.5,.19)
  b(g,'steel',.5,2.02,0,1.22,.056,.21)
 }
 b(g,'cap',0,2.53,0,7.15,.07,.224)
 for(let j=-3;j<=3;j++){
  b(g,'steel',j,1.25,-.12,.06,2.5,.06)
  b(g,'rust',j+.025,1.22,-.153,.014,.17,.008)
  cyl(g,'steel',j,2.575,.03,.023,.02)
 }
 tube(g,'black',[[-3.34,2.31,.15],[-1,2.12,.21],[1.82,2.19,.24],[3.45,2.26,.14]],.014)
 if(i===0||i===3)sign(g,i===0?'VALE  OIL   /   09':'PARTS   •   SERVICE',0,2.05,.141,2.51,.37)
 g.rotation.y=-i*pi/2
 g.position.set(3.5*Math.sin(i*pi/2),0,-3.5*Math.cos(i*pi/2))
 return bake(g)
}
function paving(g,r){
 const ground=new T.PlaneGeometry(52,48,130,120);ground.rotateX(-pi/2)
 const {position:v,uv}=ground.attributes
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i)
  const rise=T.MathUtils.smoothstep(Math.max(Math.abs(x)-10,Math.abs(z)-11),0,6)
  v.setY(i,-.078+(z< -5||z>5.38&&z<10||x< -7||x>9?0:rise)*(.44+.33*Math.sin(x*.7+z*.4)))
  uv.setXY(i,x,z)
 }
 ground.computeVertexNormals()
 const turf=new T.Mesh(ground,mat('earth'));turf.receiveShadow=true;g.add(turf)
 b(g,'asphalt',-5,-.055,.5,2.7,.108,5.6)
 for(const x of [-6.16,-3.84])b(g,'paper',x,.012,.5,.066,.009,5.24)
 b(g,'asphalt',1.9,-.055,.36,14.52,.11,10.45)
 b(g,'asphalt',0,-.048,7.565,51,.111,4.23)
 for(let i=-16;i<17;i++){
  for(const z of [7.505,7.625])b(g,'weed',i*1.5,.012,z,1.46,.009,.064)
  b(g,'paper',i*1.5,.012,5.59,1.42,.009,.056)
  if(i%2===0)b(g,'paper',i*.47,.012,4.58,.68,.014,.052)
 }
 b(g,'concrete',0,.012,0,7.34,.15,7.34)
 for(let ix=0;ix<14;ix++)for(let j=0;j<14;j++){
  if((ix===4&&j===6)||(ix===6&&j===11))continue
  b(g,(ix+j)%2?'paper':'tile',ix*.5-3.25,.094,j*.5-3.25,.494,.022,.494)
 }
 for(let i=0;i<120;i++){
  const x=r()*14-5,z=r()*12-4.6
  if(Math.abs(x)<3.7&&Math.abs(z)<3.7)continue
  const points=[[x,.016,z]]
  for(let j=0;j<4;j++)points.push([x+r()*.28,.016,z+.18*(j+1)])
  tube(g,'tar',points,.005+r()*.006)
 }
 for(let i=0;i<850;i++){
  const x=r()*18-7,z=r()*15-5.5
  const inner=Math.abs(x)<3.46&&Math.abs(z)<3.46
  if(inner&&r()<.75)continue
  const radius=.013+r()**3*.116
  const o=cyl(g,['tar','earth','dark','rust','rock','black'][i%6],x,inner?.108:.017,z,radius,.008+r()*.017)
  o.scale.x=.4+r()*.9;o.scale.z=.4+r()*.6;o.rotation.y=r()*pi
 }
 for(let i=-28;i<29;i++)b(g,'wood',i*.68,-.01,-8.5,.21,.14,2.44)
 for(const z of [-8.5-.754,-8.5+.754]){
  b(g,'steel',0,.118,z,40,.125,.073)
  b(g,'paint',0,.067,z,40,.019,.153)
 }
}
function meshFence(g){
 for(const [start,end] of [[-4,-1],[.08,4.08]]){
  const z=5.28
  for(let i=start;i<=end+.01;i+=2){
   cyl(g,'paint',i,.9,z,.04,1.8);cyl(g,'rust',i,.17,z,.046,.14)
   cyl(g,'steel',i,1.8,z,.055,.035)
  }
  for(const y of [.12,1.7])tube(g,'steel',[[start,y,z],[end,y,z]],.018)
  for(let i=start-1.6;i<end;i+=.15)for(const d of [1,-1]){
   const u=Math.max(i,start),v=Math.min(end,i+1.57)
   if(u+.02>=v)continue
   const y=x=>d===1?.12+x-i:1.69-x+i
   tube(g,'paint',[[u,y(u),z],[v,y(v),z]],.003)
  }
 }
 for(const x of [-1.15,.13]){
  for(const z of [3.7,4.6,5.36]){
   cyl(g,'steel',x,.46,z,.018,.92);cyl(g,'rust',x,.05,z,.07,.08)
  }
  tube(g,'paint',[[x,.75,3.6],[x,.91,3.73],[x,.91,5.32],[x,.76,5.44]],.022)
 }
}
function pools(g,r){
 const shapes=[]
 for(const [x,z,w,d] of [[-1.45,9.2,1.04,.54],[11.23,.64,1.46,.9],[4.42,1.74,.87,1.04],[7.26,3.31,1.4,.64],[2.1,4.42,1.08,.48],[-3,6.28,1.88,.5],[6.86,-2.33,.79,1.42],[-4.38,-1,.69,1.32],[.8,8.68,1.61,.32]]){
  const pts=[]
  for(let i=0;i<47;i++){
   const a=i*2*pi/47,k=.71+.31*r()+.12*Math.sin(3*a)
   pts.push(new T.Vector2(x+w*k*Math.cos(a),-z+d*k*Math.sin(a)))
  }
  shapes.push(new T.ShapeGeometry(new T.Shape(pts)))
 }
 const mirror=new Reflector(mergeGeometries(shapes),{textureWidth:640,textureHeight:360,clipBias:.0002,multisample:0,color:palette.steel})
 mirror.rotation.x=-pi/2;mirror.position.y=.018;g.add(mirror)
 mirror.material.fragmentShader=mirror.material.fragmentShader.replace('texture2DProj( tDiffuse, vUv )','texture2D( tDiffuse, vUv.xy/vUv.w + vec2(.0007*sin(vUv.y*14.),.0011*cos(vUv.x*22.)) )').replace('blendOverlay( base.rgb, color )','base.rgb*.56+color*.16')
 mirror.name='Standing water'
 return mirror
}
export function forecourt(){
 const g=new T.Group();g.position.set(55,0,19)
 const r=randomStream(721),fixed=new T.Group(),room=new T.Group(),island=new T.Group()
 paving(fixed,r);meshFence(fixed);shop(room,kit);pumps(island,kit)
 room.position.y=.109;island.position.set(5.5,0,.05)
 const walls=Array.from({length:4},(_,i)=>panel(i,r))
 g.add(...walls)
 const lights=[]
 function source(x,y,z,color,strength,angle){
  const lamp=new T.SpotLight(palette[color],strength,6,angle,.69,1.58)
  lamp.position.set(x,y,z);lamp.target.position.set(x,.02,z+.04)
  lamp.castShadow=true;lamp.shadow.mapSize.set(512,512);lamp.shadow.bias=-.00055;lamp.shadow.normalBias=.018;lamp.shadow.radius=3
  g.add(lamp,lamp.target);lights.push(lamp)
 }
 for(const i of [-1,1]){
  const x=i*1.58,z=i*1.25
  b(fixed,'paint',x,2.38,z,1.31,.073,.095)
  tube(fixed,'amber',[[x-.6,2.31,z],[x+.6,2.31,z]],.046)
  for(const a of [-.6,.6]){
   tube(fixed,'steel',[[x+a,2.31,z],[x+a,2.37,z]],.039)
   tube(fixed,'black',[[x+a,2.39,z],[x+a,2.54,z]],.008)
  }
  source(x,2.21,z,'cream',34,1.29)
  source(5.5,2.73,.05+i*1.45,'fluor',96,1.28)
 }
 for(const [x,z] of [[-3.7,5.22],[8.51,-3.4]]){
  cyl(fixed,'steel',x,1.98,z,.052,3.96)
  cyl(fixed,'rust',x,.35,z,.099,.7)
  tube(fixed,'steel',[[x,3.94,z],[x,4.1,z+.84],[x,3.99,z+1.22]],.03)
  b(fixed,'dark',x,3.96,z+1.21,.37,.115,.71)
  b(fixed,'amber',x,3.88,z+1.21,.29,.073,.56)
  source(x,3.75,z+1.21,'gold',93,1.03)
 }
 for(const x of [-7,7]){
  cyl(fixed,'earth',x,2.42,-6.13,.085,4.84)
  b(fixed,'wood',x,4.56,-6.13,.1,.112,2.02)
 }
 for(const z of [-6.96,-6.18,-5.38]){
  tube(fixed,'black',[[-7,4.62,z],[-1,3.9,z],[7,4.62,z]],.016)
 }
 // Double-sided roadside enamel, chipped fascia and guide stripes.
 for(const x of [8.24,9.03])cyl(fixed,'paint',x,1.56,4.59,.039,3.12)
 b(fixed,'red',8.635,2.88,4.59,1.92,.83,.145)
 sign(fixed,'VALE OIL',8.635,2.88,4.666,1.81,.55)
 sign(fixed,'VALE OIL',8.635,2.88,4.514,1.81,.55,pi)
 g.add(bake(fixed),bake(room),bake(island))
 const mirror=pools(g,r)
 const measure=new T.Group()
 b(measure,'paper',.2,.609,-1.9,1,1,1)
 measure.visible=false;g.add(measure)
 verge(g,kit,mat)
 function update(yaw,day,wire){
  walls.forEach((wall,i)=>wall.visible=Math.cos((yaw+i*90)*pi/180)>0)
  lights.forEach(o=>o.visible=!day)
  mirror.visible=!wire
 }
 return {g,update,walls,lights,measure}
}
