import * as T from 'three'
const cube=new T.BoxGeometry(),mats=new Map()
export function block(g,c,x,y,z,w,h,d,angle=0){
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}))
 const b=new T.Mesh(cube,mats.get(c))
 b.scale.set(w,h,d);b.position.set(x,y,z);b.rotation.y=angle;g.add(b);return b
}
export function randomStream(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
// Flatten static architectural parts into one indexed, vertex-coloured surface.
export function batch(g){
 const xyz=[],n=[],rgb=[],ids=[],v=new T.Vector3(),normal=new T.Matrix3()
 g.updateMatrixWorld(true)
 g.traverse(o=>{
  if(!o.isMesh||!o.visible)return
  const geo=o.geometry,{position,normal:norm}=geo.attributes,base=xyz.length/3
  normal.getNormalMatrix(o.matrixWorld)
  const c=o.material.color||new T.Color(1,1,1)
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);xyz.push(v.x,v.y,v.z)
   if(norm)v.fromBufferAttribute(norm,i).applyNormalMatrix(normal)
   n.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b)
  }
  if(geo.index)for(const id of geo.index.array)ids.push(base+id)
  else for(let i=0;i<position.count;i++)ids.push(base+i)
 })
 const geo=new T.BufferGeometry()
 for(const [key,arr] of [['position',xyz],['normal',n],['color',rgb]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,3))
 geo.setIndex(ids)
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
 mesh.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 place;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nplace=(modelMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='varying vec3 place;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 st=place.xz;
    float grain=fract(sin(dot(floor(st*39.+place.y*23.),vec2(12.9898,78.233)))*43758.5453);
    float pattern=sin(st.x*2.1+sin(st.y*1.41))+cos(st.y*2.7+st.x)+sin(st.x*8.+st.y*5.);
    outgoingLight*=.91+grain*.16+pattern*(place.y<.02?.075:.021);
    outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.3,.6,.1))),.22);
    #include <opaque_fragment>
  `)
 }
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
