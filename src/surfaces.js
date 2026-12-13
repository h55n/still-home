import * as T from 'three'
// Periodic timber fibres with pits. All channels are linear data.
function field(wave=false){
 const n=256, data=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4),height=[]
 let seed=321
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let u=x*2*Math.PI/n,v=y*2*Math.PI/n
  const grain=v*26+Math.sin(u*2+Math.sin(v*5))*1.4+Math.sin(u*5+v*3)*.65
  height.push(wave?Math.sin(5*u+4*v)+.45*Math.sin(16*v-6*u)+.32*Math.sin(12*u+13*v):
   .4*Math.sin(grain)+.28*Math.sin(.5*grain)+random()*.66)
 }
 if(wave)for(let k=0;k<65;k++){
  const x=random()*n,y=random()*n
  for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){
   let d=Math.hypot(i,j)
   if(d<16)height[((Math.floor(y)+j+n)%n)*n+(Math.floor(x)+i+n)%n]+=Math.sin(d*1.15)*(1-d/16)
  }
 }
 for(let i=0;i<n*n;i++){
  let dx=height[i]-height[(i+1)%(n*n)],dy=height[i]-height[(i+n)%(n*n)]
  const norm=new T.Vector3(dx,dy,1).normalize()
  data.set([128+norm.x*126,128+norm.y*126,128+norm.z*126,255],4*i)
  rough.set([255,Math.min(255,212+height[i]*27),255,255],4*i)
 }
 return [data,rough].map(bytes=>{
  const m=new T.DataTexture(bytes,n,n);m.wrapS=m.wrapT=T.RepeatWrapping
  m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter;m.generateMipmaps=true;m.needsUpdate=true;return m
 })
}
const [normalMap,roughnessMap]=field(),[ripples]=field(true)
ripples.repeat.set(6,4)
export function textured(color,map){
 return new T.MeshStandardMaterial({color,map,normalMap,roughnessMap,roughness:.87,normalScale:new T.Vector2(.24,.29)})
}
export function rippled(mesh){
 mesh.material=new T.MeshPhysicalMaterial({color:'#37575b',normalMap:ripples,roughness:.14,clearcoat:.94,normalScale:new T.Vector2(.35,.35)})
 mesh.layers.set(1);mesh.userData.dynamic=true
}
export function surfaces(scene,base,shell){
 const exposed=new Set()
 const metal=new Set(['#343837','#383936','#3e4948','#3a4548','#404849','#374145','#496064','#b88a5c','#596059','#485d59'])
 for(const g of [base,shell])g.traverse(o=>{
  if(!o.isInstancedMesh||!o.material.isMeshStandardMaterial)return
  const m=new T.MeshPhysicalMaterial()
  T.MeshStandardMaterial.prototype.copy.call(m,o.material)
  m.defines={STANDARD:'',PHYSICAL:''}
  o.material=m;exposed.add(m)
 })
 const done=new Set()
 scene.traverse(o=>{
  let m=o.material
  if(!m?.isMeshStandardMaterial||done.has(m)||m.normalMap===ripples)return
  done.add(m)
  if(!m.normalMap){m.normalMap=normalMap;m.roughnessMap=roughnessMap;m.normalScale.setScalar(.18)}
  if(m.map?.image?.width===2048){m.normalMap=normalMap.clone();m.roughnessMap=roughnessMap.clone();m.normalMap.repeat.set(84,84);m.roughnessMap.repeat.set(84,84);return}
  if(!o.isInstancedMesh)return
  if(o.instanceColor){
   let colors=o.instanceColor,attr=new Float32Array(o.count)
   for(let i=0;i<o.count;i++)attr[i]=metal.has('#'+new T.Color().fromBufferAttribute(colors,i).getHexString())?.64:0
   // Use a per-instance flag without duplicating the shared geometry.
   const original=o.geometry
   const geo=new T.BufferGeometry();geo.index=original.index
   for(const [k,v] of Object.entries(original.attributes))geo.setAttribute(k,v)
   geo.setAttribute('patina',new T.InstancedBufferAttribute(attr,1));o.geometry=geo
   m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float patina; varying float alloy;\n'+shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
     alloy=patina;
     vec3 metres=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec2 size=abs(normal.y)>.7?metres.xz:(abs(normal.x)>.7?metres.zy:metres.xy);
     vNormalMapUv=vRoughnessMapUv=uv*max(vec2(.1),size/vec2(1.55,.84));
     vMapUv=vNormalMapUv;`)
    shader.fragmentShader='varying float alloy;\n'+shader.fragmentShader.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=max(metalnessFactor,alloy);')
   }
  }
 })
 return (wet,t)=>{
  for(const m of exposed){m.roughness=wet?.30:.87;m.clearcoat=wet?.38:0;m.clearcoatRoughness=.24}
  ripples.offset.set(t*.044,t*-.025);ripples.rotation=.04*Math.sin(t)
 }
}
