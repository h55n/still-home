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
// Mipmapped noise in world space avoids a fixed pixel grid at either lens.
export const wetness={value:0},weatherMotion={value:new T.Vector4()}
const samples=randomStream(1873)
// Independent channels for pore depth, XY surface slope and colour variation.
const noise=new T.DataTexture(Uint8Array.from({length:512*512*4},()=>samples()*256),512,512)
noise.wrapS=noise.wrapT=T.RepeatWrapping
noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter
noise.generateMipmaps=true;noise.needsUpdate=true
// Flatten static architectural parts into one indexed, vertex-coloured surface.
export function batch(g){
 // Allocate once. A streamed district used to keep both growing JS arrays
 // and their converted GPU buffers live during the same frame.
 const v=new T.Vector3(),normal=new T.Matrix3()
 let vertices=0,elements=0,base=0,index=0
 g.traverse(o=>{
  if(!o.isMesh||!o.visible)return
  vertices+=o.geometry.attributes.position.count
  elements+=o.geometry.index?.count??o.geometry.attributes.position.count
 })
 const xyz=new Float32Array(vertices*3),n=new Float32Array(vertices*3),rgb=new Float32Array(vertices*3)
 const ids=vertices<65535?new Uint16Array(elements):new Uint32Array(elements),faces=new Float32Array(vertices*4)
 g.updateMatrixWorld(true)
 g.traverse(o=>{
  if(!o.isMesh||!o.visible)return
  const geo=o.geometry,{position,normal:norm}=geo.attributes
  normal.getNormalMatrix(o.matrixWorld)
  const c=o.material.color||new T.Color(1,1,1)
  // UV distances to opposing edges in metres, ordered along the longest
  // edge so timber grain follows the board even when a prop is turned.
  if(geo===cube){
   const {x,y,z}=o.scale
   const {uv}=geo.attributes
   for(let i=0;i<24;i++){
    const a=Math.abs(i<8?z:x),b=Math.abs(i>=8&&i<16?z:y)
    const u=uv.getX(i),v=uv.getY(i)
    const j=(base+i)*4
    faces[j]=a>b?a*u:b*v;faces[j+1]=a>b?b*v:a*u
    faces[j+2]=(a>b?a:b)-faces[j];faces[j+3]=(a>b?b:a)-faces[j+1]
   }
  }
  for(let i=0;i<position.count;i++){
   if(geo.userData.foliage)faces[(base+i)*4+3]=-geo.userData.foliage
   const j=(base+i)*3
   v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld).toArray(xyz,j)
   if(norm)v.fromBufferAttribute(norm,i).applyNormalMatrix(normal)
   v.toArray(n,j);c.toArray(rgb,j)
  }
  if(geo.index)for(const id of geo.index.array)ids[index++]=base+id
  else for(let i=0;i<position.count;i++)ids[index++]=base+i
  base+=position.count
 })
 const geo=new T.BufferGeometry()
 for(const [key,arr] of [['position',xyz],['normal',n],['color',rgb]])geo.setAttribute(key,new T.BufferAttribute(arr,3))
 geo.setIndex(new T.BufferAttribute(ids,1))
 geo.setAttribute('panel',new T.BufferAttribute(faces,4))
 const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true}))
 mesh.material.onBeforeCompile=shader=>{
  shader.uniforms.climate=weatherMotion
  shader.vertexShader='uniform vec4 climate; attribute vec4 panel; varying vec4 faceMetres; varying vec3 place;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    faceMetres=panel;
    place=(modelMatrix*vec4(position,1.)).xyz;
    if(panel.w<0.){
      float gust=sin(place.x*.7+place.z*.31-climate.x*1.86);
      float flutter=sin(dot(place,vec3(2.3,4.7,1.9))-climate.x*4.7);
      transformed.xz+=vec2(1.,.36)*(-panel.w)*climate.y*(gust*.054+flutter*.014)*smoothstep(.25,3.1,place.y);
    }
  `)
  shader.uniforms.rainAmount=wetness
  shader.uniforms.wear={value:noise}
  shader.fragmentShader='uniform vec4 climate; uniform float rainAmount;uniform sampler2D wear; varying vec4 faceMetres; varying vec3 place;\n'+shader.fragmentShader.replace('#include <lights_phong_fragment>',`
    #include <lights_phong_fragment>
    vec2 st=place.xz+place.y*vec2(.79,.63);
    vec4 grit=texture2D(wear,st*.085)-.5;
    vec4 stains=texture2D(wear,st*.014)-.5;
    vec4 mottling=texture2D(wear,st*.003)-.5;
    vec2 edges=min(faceMetres.xy,faceMetres.zw);
    float edge=min(edges.x,edges.y);
    vec2 span=faceMetres.xy+faceMetres.zw;
    float rim=(1.-smoothstep(.0,.019,edge))*smoothstep(.02,.12,span.y);
    bool road=place.y>.029&&place.y<.039&&place.z>24.45&&place.z<28.68;
    vec3 base=diffuseColor.rgb;
    if(faceMetres.w<0.){
      // Sunlit tips and a cool shadow beneath the canopy.
      float tip=smoothstep(1.,4.2,place.y+.58*mottling.x);
      base*=mix(vec3(.63,.74,.84),vec3(1.35,1.22,.91),tip);
      base=mix(base,vec3(.39,.153,.044)*(.4+.76*tip),climate.z*smoothstep(-.25,.22,mottling.z)*step(.8,-faceMetres.w));
      base=mix(base,vec3(.51,.59,.64),climate.w*tip*(.64+.44*stains.r)*smoothstep(.27,.84,(normal*mat3(viewMatrix)).y));
    }
    float timber=step(base.g*1.18,base.r)*step(base.b*1.13,base.g)*step(.09,span.x);
    float dirt=.45*grit.x+.3*stains.x+.32*mottling.x;
    float pool=0.;
    float gloss=.007;
    vec2 slope=grit.yz*.20+stains.yz*.09;
    // A continuous pattern across the whole meadow. Do not highlight tile
    // edges on ground cells. The 8 mm recess distinguishes soil from floors.
    if(abs(place.y+.008)<.001 && abs((normal*mat3(viewMatrix)).y)>.99){
      bool turf=base.g>base.b*1.3 && base.g>base.r;
      float scatter=.62*mottling.g+.35*stains.r+.18*grit.w;
      float cover=smoothstep(-.23,.23,scatter);
      if(turf)base=mix(vec3(.082,.105,.049),vec3(.205,.187,.086),cover);
      else base*=.89+.21*cover;
      // Snow settles first on rough grass. Worn paths and the river
      // stay readable, and indoor boards never enter this ground pass.
      if(climate.w>0. && base.b<base.r){
        float drift=smoothstep(-.37,.15,scatter+stains.y*.22);
        base=mix(base,vec3(.52,.61,.68),drift*(turf?.93:.58));
        dirt*=.59;
      }
      slope*=1.42;
      gloss=.002;
      dirt+=.35*stains.b+.14*grit.w-.12*rainAmount;
    }else if(road){
      if(climate.w>0.){
        float verge=smoothstep(1.39,2.09,abs(place.z-26.565)+mottling.x*.38);
        base=mix(base,vec3(.48,.55,.64),verge*.8);
      }
      float basin=.33*stains.x+mottling.x+.07*grit.x;
      pool=rainAmount*smoothstep(.06,.15,basin);
      gloss+=rainAmount*(.016+.065*pool);
      slope*=1.3-1.18*pool;
      dirt-=rainAmount*.14;
    }else{
      // Long fibres, uneven board colour, rubbed corners and water lines.
      vec2 cut=faceMetres.xy;
      cut.y+=.016*mottling.y+.003*stains.y;
      vec4 fibre=texture2D(wear,cut*vec2(.009,.14)+span*.83)-.5;
      float streak=timber*(.55*fibre.r+.22*mottling.a+.074*sin(318.*cut.y+fibre.b*1.3));
      slope+=timber*fibre.yz*.16;
      gloss+=timber*.008+rim*.01;
      float vertical=1.-abs((normal*mat3(viewMatrix)).y);
      float damp=vertical*(1.-smoothstep(.01,.29+.23*stains.w,place.y));
      dirt=dirt*mix(1.,.5,smoothstep(.02,.22,place.y))+streak+rim*(.24+grit.w*.29)-damp*.39;
    }
    vec3 jitter=mat3(viewMatrix)*vec3(slope.x,stains.w*.12,slope.y);
    normal=normalize(normal+jitter);
    material.diffuseColor=base*clamp(.99+dirt,.37,1.68);
    material.specularColor=vec3(gloss);
    material.specularShininess=mix(13.+8.*grit.w,82.,pool);
  `).replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.3,.6,.1))),.12);
    // Reserve a single warm glass colour for the cottage shades and windows.
    if(distance(base,vec3(1.,.6654,.227))<.008)outgoingLight+=vec3(.92,.57,.19);
    if(road){
      vec3 V=normalize(vViewPosition);
      float fresnel=pow(1.-clamp(dot(normal,V),0.,1.),3.);
      float shine=rainAmount*(.07+.42*pool+fresnel*.58);
      vec3 sky=vec3(.17,.24,.32)*(.09+dot(reflectedLight.indirectDiffuse,vec3(2.4)));
      outgoingLight+=shine*(sky-reflectedLight.indirectDiffuse);
    }
    #include <opaque_fragment>
  `)
 }
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}
