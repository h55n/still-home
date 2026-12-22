import * as T from 'three'
import {palette} from './finish.js'

// The output is sRGB. Keep shade variations on a ray from black to a
// single approved swatch. Expand the small fixed list at shader creation.
const swatches=Object.values(palette).map(hex=>{
 const rgb=[hex>>16,(hex>>8)&255,hex&255]
 return 'shade(c,vec3('+rgb.map(v=>(v/255).toFixed(7)).join(',')+'),best,error);'
}).join('\n')
// All compositing is done in linear HDR until the output pass.
export function finishFrame(renderer,cam){
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1
 const target=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
 const sceneColor=target(),h=target(),v=target()
 sceneColor.depthBuffer=true;sceneColor.depthTexture=new T.DepthTexture(1,1)
 const tri=new T.BufferGeometry()
 tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 const scene=new T.Scene(),opts={tilt:true,bloom:true,wire:false,grain:true}
 const uniforms={village:{value:false},src:{value:null},px:{value:new T.Vector2()},glow:{value:v.texture},depthMap:{value:sceneColor.depthTexture},axis:{value:new T.Vector2()},extract:{value:false},tilt:{value:true},bloom:{value:true},grain:{value:true},tick:{value:0}}
 const material=(body,toneMapped=false)=>new T.ShaderMaterial({toneMapped,uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position,1.);}',
  fragmentShader:'varying vec2 uv0;uniform sampler2D src; uniform vec2 px;'+body})
 const blur=material(`
 uniform vec2 axis;
 uniform bool extract;
 void main(){
  vec3 c=vec3(0.);float total=0.;
  for(int i=-6;i<=6;i++){
   float weight=exp(-.11*float(i*i));
   vec3 a=texture2D(src,uv0+float(i)*axis).rgb;
   if(extract)a*=smoothstep(.85,1.8,max(max(a.r,a.g),a.b));
   c+=a*weight;total+=weight;
  }
  gl_FragColor=vec4(c/total,1.);
 }`)
 const grade=material(`
 void shade(vec3 c,vec3 ink,inout vec3 best,inout float error){
  float level=dot(c,ink)/dot(ink,ink);
  if(level>1.)return;
  vec3 diff=c-ink*level;
  float score=dot(diff,diff);
  if(score<error){best=ink*level;error=score;}
 }
 uniform sampler2D glow,depthMap;
 uniform bool tilt,bloom,grain,village;
 uniform float tick;
 float random(vec2 p){return fract(52.982*fract(.06711*p.x+.005838*p.y+tick*.002));}
 float depth(vec2 uv){return 140./(140.-texture2D(depthMap,uv).x*139.);}
 void main(){
  vec2 uv=uv0,d=uv-.5;
  float radius=tilt?smoothstep(.15,.47,abs(d.y))*(village?4.5:9.):0.;
  vec3 a=texture2D(src,uv).rgb;
  if(radius>.06){
   vec3 sum=vec3(0.);
   int taps=village?8:18;
   for(int i=0;i<taps;i++){
    float ang=float(i)*2.39996;
    vec2 off=vec2(cos(ang),sin(ang))*sqrt((float(i)+.5)/float(taps));
    sum+=texture2D(src,uv+off*radius*px).rgb;
   }
   a=mix(a,sum/float(taps),smoothstep(.06,1.8,radius));
  }
  vec2 shift=px*d*dot(d,d)*4.;
  if(radius<1.){
   a.r=texture2D(src,uv+shift).r;
   a.b=texture2D(src,uv-shift).b;
  }
  // Pair opposite taps so a sloped street does not occlude itself. Keep
  // contact shading at a constant apparent size across browser resolutions.
  float z=depth(uv),oc=0.;
  for(int i=0;i<4;i++){
   if(village&&i>=2)break;
   vec2 dir=vec2(cos(float(i)*.7854),sin(float(i)*.7854));
   vec2 delta=dir*px*max(1.5,(i%2==0?.0038:.008)/px.y);
   vec2 dz=z-vec2(depth(uv+delta),depth(uv-delta));
   vec2 weight=1.-smoothstep(vec2(.32),vec2(.85),abs(dz));
   float valley=dot(dz,weight);
   oc+=smoothstep(.015,.185,valley);
  }
  a*=1.-oc*(village?.19:.12)*(1.-.7*smoothstep(1.,4.,radius));
  if(bloom)a+=texture2D(glow,uv).rgb*.6;
  float lum=dot(a,vec3(.2126,.7152,.0722));
  a=mix(a,vec3(lum),.22*(1.-smoothstep(.0,.4,lum)));
  if(village){
   float sun=smoothstep(.08,.72,lum);
   a*=mix(vec3(.989,1.005,1.055),vec3(1.032,1.01,.978),sun);
   a+=vec3(.0021,.0031,.0043)*smoothstep(.03,.48,d.y);
  }
  a*=1.-.42*smoothstep(.065,.49,dot(d,d));
  a=max(vec3(0.),a-vec3(.0016));
  gl_FragColor=vec4(a,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=vec3(.004,.014,.032)*(1.-smoothstep(0.,.18,lum));
  if(grain)gl_FragColor.rgb+=(random(gl_FragCoord.xy)-.5)*.022;
  if(village)return;
  vec3 c=clamp(gl_FragColor.rgb,0.,1.);
  vec3 best=vec3(1.,1.,241./255.);
  float error=4.;
  ${swatches}
  // Keep the green cast on the ground even at the centre of a tube pool.
  if(c.g>max(c.r,c.b)+.04 && c.g<.98)
   best=vec3(99.,152.,104.)/255.*pow(c.g,.78);
  else if(c.r>c.b+.12 && c.r>c.g && c.r<.98 && c.g>c.r*.76)
   best=vec3(200.,178.,141.)/255.*pow(c.r,1.07);
  else if(c.b>c.r*1.45 && c.b>c.g*1.18 && c.b<.52)
   best=vec3(31.,53.,100.)/255.*min(1.,c.b*2.45);
  gl_FragColor.rgb=mix(c,best,.26);
 }`,true)
 const plane=new T.Mesh(tri,blur);plane.frustumCulled=false;scene.add(plane)
 const wire=new T.MeshStandardMaterial({wireframe:true,color:0xc8b28d,emissive:0x464e4a})
 let scale=1,frames=0,total=0
 function sample(dt){
  if(dt<=0||document.hidden)return
  // A run of very slow frames needs an earlier response than a brief
  // shader compilation. Restore quality gradually to avoid oscillation.
  total+=Math.min(.1,dt)
  if(++frames<20||frames<90&&total/frames<.032)return
  const mean=total/frames
  if(mean>.023)scale=Math.max(.625,scale-(mean>.05?.25:.125))
  else if(mean<.0175)scale=Math.min(1,scale+.125)
  frames=total=0
 }
 function draw(world,time,village=false){
  uniforms.village.value=village
  if(opts.wire){world.overrideMaterial=wire;renderer.render(world,cam);world.overrideMaterial=null;return}
  const w=Math.round(renderer.domElement.width*scale),ht=Math.round(renderer.domElement.height*scale)
  sceneColor.setSize(w,ht);h.setSize(Math.ceil(w/3),Math.ceil(ht/3));v.setSize(h.width,h.height)
  renderer.setRenderTarget(sceneColor);renderer.render(world,cam)
  uniforms.px.value.set(1/w,1/ht)
  if(opts.bloom&&!village){
   plane.material=blur
   uniforms.src.value=sceneColor.texture;uniforms.extract.value=true;uniforms.axis.value.set(3/w,0)
   renderer.setRenderTarget(h);renderer.render(scene,cam)
   uniforms.src.value=h.texture;uniforms.extract.value=false;uniforms.axis.value.set(0,3/ht)
   renderer.setRenderTarget(v);renderer.render(scene,cam)
  }
  uniforms.src.value=sceneColor.texture;uniforms.tick.value=time
  for(const key of ['tilt','bloom','grain'])uniforms[key].value=opts[key]
  if(village)uniforms.bloom.value=false
  plane.material=grade;renderer.setRenderTarget(null);renderer.render(scene,cam)
 }
 return {draw,opts,sample,get constrained(){return scale<.8}}
}
