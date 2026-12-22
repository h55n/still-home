import * as T from 'three'
import {randomStream} from '../blocks.js'

// Shoots grow in whorls around a shared twig. Each folded blade has a
// central vein and two independently lit flanks. The jagged edge is real
// geometry so silhouettes and shadow maps agree without opacity sorting.
function shoots(seed,pine=false,small=false){
 const rand=randomStream(seed),pos=[],uv=[],faces=[]
 function point(x,y,z){
  pos.push(x,y,z);uv.push(x+.33*y,z+.7*y)
  return pos.length/3-1
 }
 for(let j=0;j<(pine?(small?3:6):small?4:8);j++){
  const a=j*2.39996+rand()*.44,c=Math.cos(a),s=Math.sin(a)
  const y=pine?.18*rand():j*.093-.28
  const radius=pine?.82+.2*rand():.62+.35*rand()
  const rise=pine?-.74+.47*rand():.03+.41*rand()
  const width=pine?(small?.33:.22):small?.43:.335
  const length=pine?(small?3:6):small?2:5
  let last
  for(let i=0;i<=length;i++){
   const t=i/length
   const w=width*(.44+Math.sin(t*2.72))*(i%2?.52:1)
   const r=t*radius,h=y+rise*t+(pine?.25*t*t:Math.sin(t*3.14)*.16)
   const row=[]
   for(const side of [-1,0,1]){
    const v=side*w*(.65+.52*rand()),u=r+(i%2&&side?.063:0)
    row.push(point(c*u-s*v,h-Math.abs(v)*(.35+rand()*.46),s*u+c*v))
   }
   if(last)for(let k=0;k<2;k++){
    faces.push(last[k],last[k+1],row[k],row[k],last[k+1],row[k+1])
   }
   last=row
  }
 }
 if(!pine&&!small)for(let i=0;i<33;i++){
  const a=i*2.39,u=.42+.62*rand(),x=Math.cos(a)*u,z=Math.sin(a)*u,y=.82*rand()-.15
  const dx=.14*Math.cos(a),dz=.14*Math.sin(a)
  const v=point(x-dx,y,z-dz)
  point(x-dz*.66,y+.035,z+dx*.66)
  point(x+dx,y-.056,z+dz)
  point(x+dz*.66,y+.1,z-dx*.66)
  faces.push(v,v+1,v+2,v,v+2,v+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.userData.foliage=pine?.5:1
 geo.setIndex(faces);geo.computeVertexNormals()
 return geo
}
export const broadleaf=[shoots(778),shoots(543),shoots(714)]
export const sapling=shoots(460,false,true)
export const fir=[shoots(107,true),shoots(94,true)]
export const farFir=shoots(654,true,true)
