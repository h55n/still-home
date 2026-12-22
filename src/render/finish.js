import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {randomStream} from '../blocks.js'
export const palette={void:0x01050a,black:0x050a0d,dark:0x12151d,tar:0x1c2323,rim:0x1f3564,steel:0x3f3e43,paint:0x464e4a,earth:0x4e4635,green:0x486756,fluor:0x639868,sage:0x7a946f,wood:0x987d61,cream:0xb2926c,paper:0xc8b28d,tile:0xb0a084,gold:0xe2bb5c,rust:0x8b4540,red:0xce3e48,weed:0x9c8a55,grass:0xb4a164,wheat:0xcbb774,cloth:0x676249,rock:0x8e886f,white:0xfffff1}
const r=randomStream(214)
const maps={}
function surface(seed){
 if(maps[seed])return maps[seed]
 const N=512,fields=Array.from({length:7},(_,i)=>Float32Array.from({length:(4<<i)**2},()=>r()-.5))
 const heights=new Float32Array(N*N)
 for(let i=0;i<N*N;i++){
  let v=0
  for(let j=0;j<7;j++){
   const n=4<<j,x=(i%N)*n/N,y=(i>>9)*n/N,a=x|0,b=y|0,k=x-a,h=y-b,f=fields[j]
   const next=(a+1)%n,u=(b+1)%n
   v+=((f[b*n+a]*(1-k)+f[b*n+next]*k)*(1-h)+(f[u*n+a]*(1-k)+f[u*n+next]*k)*h)*(1-j*.085)
  }
  heights[i]=v+r()*.32
 }
 const textures=[0,1,2].map(kind=>{
  const pixels=new Uint8ClampedArray(N*N*4)
  for(let i=0;i<N*N;i++){
   const v=heights[i],x=heights[(i+1)%heights.length],y=heights[(i+N)%heights.length]
   const level=kind===0?221+v*43:204+v*72
   pixels.set(kind===1?[128+(v-x)*72,128+(v-y)*72,252,255]:[level,level,level,255],i*4)
  }
  const tex=new T.DataTexture(new Uint8Array(pixels.buffer),N,N)
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  return tex
 })
 return maps[seed]={map:textures[0],normalMap:textures[1],roughnessMap:textures[2]}
}
const materials={}
export const sightline={value:new T.Vector3(0,-100,0)}
export function stationCloth(){
 const m=mat('paper').clone()
 m.color.set(palette.white);m.vertexColors=true;m.onBeforeCompile=mat('paper').onBeforeCompile
 return m
}
export function mat(id){
 if(typeof id!=='string')return id
 if(materials[id])return materials[id]
 const metal=['steel','paint','rust','red','dark','black'].includes(id)
 const glass=id==='glass',lit=id==='fluor'||id==='amber',wet=id==='wet'
 const color=palette[id]??palette[({glass:'sage',amber:'gold',wet:'tar',concrete:'rock',asphalt:'steel',cap:'rim'})[id]]
 if(color===undefined)throw Error(id)
 const m=new T.MeshStandardMaterial({color,...surface(metal?1:0),metalness:metal?.48:wet?.36:0,roughness:glass?.1:metal?.56:wet?.13:id==='asphalt'?.41:.92})
 m.name=id;m.normalScale.setScalar(wet?.22:metal?.47:1)
 if(glass){m.transparent=true;m.opacity=.28;m.depthWrite=false}
 if(lit||id==='cap'){m.emissive.set(color);m.emissiveIntensity=lit?7:.95}
 // Approximate diffuse bounce from the two store strips and the pump island.
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 lot;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
   vec4 pLot=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    pLot=instanceMatrix*pLot;
   #endif
   lot=(modelMatrix*pLot).xyz-vec3(55.,0.,19.);`)
  shader.uniforms.sightline=sightline
  shader.fragmentShader='uniform vec3 sightline; varying vec3 lot;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   // Only remove material between the lens and the actor, in a narrow capsule.
   #ifndef USE_COLOR
   vec3 actor=(viewMatrix*vec4(sightline,1.)).xyz;
   if(actor.z < -vViewPosition.z-.42 && lot.y>.27){
    vec2 screen=-vViewPosition.xy*actor.z/(-vViewPosition.z)-actor.xy;
    screen.y-=clamp(screen.y,-.49,.49);
    float stipple=fract(dot(floor(gl_FragCoord.xy),vec2(.25,.625)));
    if(length(screen)<.46+.17*stipple)discard;
   }
   #endif
   float room=1.-smoothstep(3.42,4.08,max(abs(lot.x),abs(lot.z)));
   float island=1.-smoothstep(1.,4.15,length(vec2(lot.x-5.5,max(abs(lot.z)-1.35,0.))));
   float bounce=0.34+0.66*(1.-smoothstep(.5,4.6,min(length(lot.xz-vec2(1.58,1.25)),length(lot.xz+vec2(1.58,1.25)))));
   vec3 sky=vec3(.0137,.0356,.1275);
   float facing=max(0.,inverseTransformDirection(normal,viewMatrix).y);
   outgoingLight+=smoothstep(2.6,3.15,lot.y)*(sky*(.036+.17*facing)+diffuseColor.rgb*.61);
   outgoingLight+=diffuseColor.rgb*(room*bounce*vec3(.63,.415,.236)+island*(1.-smoothstep(2.72,3.12,lot.y))*vec3(.125,.32,.14));
   #include <opaque_fragment>`)
 }
 materials[id]=m
 return m
}
function mesh(g,id,geometry,x,y,z,angle){
 const o=new T.Mesh(geometry,mat(id));o.position.set(x,y,z);o.rotation.y=angle
 o.castShadow=!['glass','amber','fluor'].includes(id);o.receiveShadow=true;g.add(o);return o
}
export function mapped(geo){
 const {position:v,normal:n,uv}=geo.attributes
 for(let i=0;i<v.count;i++){
  const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i))
  uv.setXY(i,a>b&&a>c?v.getZ(i):v.getX(i),b>c&&b>a?v.getZ(i):v.getY(i))
 }
 return geo
}
const shapes=new Map()
function box(g,id,x,y,z,w,h,d,angle=0){
 const key=[w,h,d].join()
 if(!shapes.has(key))shapes.set(key,mapped(new RoundedBoxGeometry(w,h,d,1,Math.min(.007,w*.24,h*.24,d*.24))))
 return mesh(g,id,shapes.get(key),x,y,z,angle)
}
function cyl(g,id,x,y,z,r,h){
 return mesh(g,id,mapped(new T.CylinderGeometry(r*.985,r,h,16)),x,y,z,0)
}
function tube(g,id,path,r){
 const curve=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)))
 return mesh(g,id,new T.TubeGeometry(curve,path.length===2?1:path.length*4,r,7,false),0,0,0,0)
}
function sign(g,text,x,y,z,w,h,yaw=0){
 const c=document.createElement('canvas');c.width=Math.max(512,Math.ceil(w*512));c.height=Math.max(256,Math.ceil(h*512))
 const ctx=c.getContext('2d');ctx.fillStyle='#12151d';ctx.fillRect(0,0,c.width,c.height)
 ctx.fillStyle='#c8b28d';ctx.font='bold '+Math.round(c.height*.78)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,c.width/2,c.height*.54,c.width*.93)
 const m=mat('paper').clone();m.onBeforeCompile=mat("paper").onBeforeCompile;m.map=new T.CanvasTexture(c);m.map.colorSpace=T.SRGBColorSpace;m.color.set(palette.white)
 return mesh(g,m,new T.PlaneGeometry(w,h),x,y,z,yaw)
}
export const kit={box,tube,cyl,sign}
export function bake(root){
 const groups=new Map()
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert()
 root.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  if(!groups.has(m))groups.set(m,[])
  const geom=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  groups.get(m).push(geom)
 })
 root.clear()
 for(const [material,arr] of groups){
  const o=mesh(root,material,mergeGeometries(arr),0,0,0,0)
  o.castShadow=!material.transparent&&!['fluor','amber'].includes(material.name)
  arr.forEach(a=>a.dispose())
 }
 return root
}
