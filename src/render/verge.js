import {broadleaf,sapling} from './foliage.js'
import * as T from 'three'
import {randomStream} from '../blocks.js'

// Vegetation grows in the shoulders rather than in the ballast or the road.
// Seed is graphics-local. No view-dependent rotations, alpha cards or LOD swaps.
export function verge(g,kit,mat){
 const rand=randomStream(709331),tau=2*Math.PI
 const range=(lo,hi)=>lo+(hi-lo)*rand()
 const ground=-.07
 const pose=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
 const clumps=[],shrubs=[],wood=[],grass=[],heads=[]
 const bounds=(x,z,margin=0)=>(
  Math.abs(z+8.5)>1.45+margin &&
  (z<5.37-margin||z>9.75+margin) &&
  (x< -5-margin||x>9+margin||z< -5-margin||z>5.5+margin)
 )
 function instance(list,x,y,z,w,h,d,ry,tilt,col){
  pose.position.set(x,y,z);pose.scale.set(w,h,d)
  pose.rotation.set(tilt,ry,tilt*.38,'YXZ')
  pose.updateMatrix()
  list.push([pose.matrix.clone(),col])
 }
 function limb(x,y,z,a,b,c,width){
  dir.set(a-x,b-y,c-z)
  pose.position.set((x+a)/2,(y+b)/2,(z+c)/2)
  pose.scale.set(width,dir.length(),width)
  pose.quaternion.setFromUnitVectors(up,dir.normalize())
  pose.updateMatrix()
  wood.push([pose.matrix.clone(),'earth'])
 }
 // One continuous curled taper per stalk. Each square metre of a patch
 // contains 260 individually oriented blades, distributed in small tufts.
 const blade=new T.BufferGeometry()
 blade.setAttribute('position',new T.Float32BufferAttribute([
  -.5,0,0, .5,0,0, -.29,.62,.065, .29,.62,.065, 0,1,.35
 ],3))
 blade.setAttribute('uv',new T.Float32BufferAttribute([0,0,.03,0,0,.29,.03,.29,.015,.49],2))
 blade.setIndex([0,1,2,2,1,3,2,3,4]);blade.computeVertexNormals()
 const patches=[
  [-5.94,-.45,.84,5.34],[-7.52,2.2,.81,3.08],[-9.88,-2,.72,3.1],
  [-1.7,-5.89,4.64,.69],[5.57,-6.11,3.18,.81],
  [9.88,.26,.77,4.72],[12.33,3.46,1.49,1.88],
  [-4.76,10.41,4.62,.78],[5.68,10.27,4.11,.79]
 ]
 for(const [cx,cz,rx,rz] of patches){
  // Approximately elliptical patches with a rippled fringe.
  const count=Math.round(Math.PI*rx*rz*260)
  for(let i=0;i<count&&grass.length<22300;i+=5){
   const a=rand()*tau,r=Math.sqrt(rand())*(.96+.09*Math.sin(7*a)+.065*Math.cos(11*a))
   const x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a)
   if(!bounds(x,z,.075))continue
   const h=range(.17,.47)*(1.18-.4*r)
   const color=rand()<.13?'wheat':rand()<.56?'weed':'grass'
   for(let j=0;j<5;j++){
    const theta=rand()*tau,dx=x+.047*Math.cos(theta),dz=z+.047*Math.sin(theta)
    const length=h*range(.68,1.36)
    instance(grass,dx,ground-.024,dz,range(.016,.033),length,length,theta,range(-.26,.43),color)
    if(rand()<.017){
     instance(heads,dx,ground+length*.72,dz,.024,.085,.023,theta,.11,'wheat')
     limb(dx,ground,dz,dx,ground+length*.72,dz,.005)
    }
   }
  }
 }
 // Tall stands stay back from the cutaway. Lower thorn bushes mark the fence.
 for(let i=0;i<37;i++){
  const a=tau*(i+rand()*.42)/37,r=range(12,18.5)
  const x=r*Math.cos(a),z=r*Math.sin(a)
  if(!bounds(x,z,1.04))continue
  const height=range(2.3,5.26),width=range(.85,1.62),lean=range(-.34,.34)
  limb(x,ground-.21,z,x+lean,height*.82,z+.13,.13)
  for(let j=0;j<5;j++){
   const angle=a+j*2.4,rad=width*(1-j*.18)
   const tx=x+lean+Math.cos(angle)*rad,tz=z+Math.sin(angle)*rad
   const y=height*(.62+j*.086)
   limb(x+lean*(.41+j*.09),y*.56,z+.07,tx,y,tz,.051)
   for(let k=0;k<3;k++){
    instance(clumps,tx+range(-.41,.41),y+range(-.24,.25),tz+range(-.42,.42),
      width*range(.4,.83),width*range(.32,.68),width*range(.42,.86),rand()*tau,range(-.42,.42),
      j===4?'sage':k===0?'green':'paint')
   }
  }
 }
 for(let i=0;i<135;i++){
  const x=range(-17,17),z=range(-17,17)
  if(!bounds(x,z,.38))continue
  const h=range(.26,.99)
  for(let j=0;j<6;j++){
   const angle=rand()*tau
   instance(shrubs,x+.3*Math.cos(angle),ground+h*range(.18,.66),z+.27*Math.sin(angle),
    h*range(.25,.74),h*range(.29,.68),h*range(.36,.67),angle,range(-.6,.6),j%3?'green':'sage')
  }
 }
 function install(geo,list,id,dual=false){
  if(!list.length)return
  const material=mat(id).clone()
  material.color.setScalar(1)
  if(dual)material.side=T.DoubleSide
  const mesh=new T.InstancedMesh(geo,material,list.length)
  for(const [i,[matrix,color]] of list.entries()){
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,mat(color).color)
  }
  mesh.name='Vale Oil · '+id
  mesh.castShadow=!dual;mesh.receiveShadow=true
  g.add(mesh)
 }
 install(blade,grass,'grass',true)
 install(new T.CylinderGeometry(.64,1,1,5,1,true),wood,'earth')
 install(broadleaf[0],clumps,'green')
 install(sapling,shrubs,'green')
 install(new T.OctahedronGeometry(1),heads,'wheat')
}
