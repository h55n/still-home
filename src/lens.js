import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {Pass, FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// Orthographic depth is linear. Keep distance and sample offsets in metres.
const vertexShader='varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const header=`varying vec2 v;
uniform sampler2D imageTex, depthTex, aoTex, bloomTex;
uniform vec2 pixel;
uniform float heightM,focusM,clock,span,nearM,exposure,aoScale;
float depthAt(vec2 p){return texture2D(depthTex,p).x*span+nearM;}
`
class LensPass extends Pass {
 constructor(uniforms,body,target){
  super()
  this.needsSwap=false
  this.target=target
  this.quad=new FullScreenQuad(new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:header+body,depthWrite:false,depthTest:false,toneMapped:false}))
 }
 render(r,write,read){
  const u=this.quad.material.uniforms
  u.imageTex.value=read.texture;u.depthTex.value=read.depthTexture
  r.setRenderTarget(this.target||null);this.quad.render(r)
 }
}
const occlusion=`
void main(){
 float d=depthAt(v);
 vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
 vec2 slope=vec2(depthAt(v+dx)-depthAt(v-dx),depthAt(v+dy)-depthAt(v-dy))*.5;
 vec3 n=normalize(vec3(clamp(slope/(heightM*pixel.y),-3.,3.),1.));
 float occ=0.;
 vec2 dir=vec2(.866,.5);
 for(int i=0;i<12;i++){
  float radius=.25*(float(i)+1.)/12.;
  vec2 offset=dir*radius;
  float delta=d-depthAt(v+offset*pixel/(heightM*pixel.y));
  vec3 ray=vec3(offset,delta);
  float l=length(ray);
  occ+=max(0.,dot(n,ray)/max(.001,l)-.085)*(1.-smoothstep(.12,.325,l));
  dir=mat2(-.737,.676,-.676,-.737)*dir;
 }
 gl_FragColor=vec4(max(.32,1.-occ*.27),0.,0.,1.);
}`
const bloom=`
void main(){
 vec3 sum=vec3(0.);
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
  vec2 q=v+vec2(x,y)*pixel*2.;
  vec3 c=texture2D(imageTex,q).rgb*texture2D(aoTex,q).r;
  float lum=dot(c,vec3(.2126,.7152,.0722));
  sum+=c*max(lum-.85,0.)/max(lum,.001);
 }
 gl_FragColor=vec4(min(sum/9.,vec3(4.)),1.);
}`
const resolve=`
void main(){

 float ao=texture2D(aoTex,v).r;
 vec3 halo=vec3(0.);
 vec2 shift=pixel*3.65;
 halo=texture2D(bloomTex,v+shift).rgb+texture2D(bloomTex,v-shift).rgb+
 texture2D(bloomTex,v+vec2(shift.x,-shift.y)).rgb+texture2D(bloomTex,v+vec2(-shift.x,shift.y)).rgb;
 gl_FragColor=vec4(texture2D(imageTex,v).rgb*ao+halo*(.6/4.),1.);
}`
// Full-resolution focus plane, mip-assisted disk taps for the foreground and distant foliage.
const finish=`
uniform sampler2D lit;
void main(){
 float distanceM=abs(depthAt(v)-focusM);
 const float focalLength=.02,bokehScale=3.;
 float coc=min(8.,pow(max(0.,distanceM-4.3),1.48)*focalLength*bokehScale*5.)/(1080.*pixel.y);
 // Sample in-focus surfaces from the native HDR image. The filtered
 // pyramid is used only for disk taps that span more than one pixel.
 vec3 col=texture2D(imageTex,v).rgb*texture2D(aoTex,v).r + texture2D(bloomTex,v).rgb*.6;
 if(coc>.38){
  vec3 sum=vec3(0.);
  vec2 dir=vec2(1.,0.);
  float lod=clamp(log2(coc*.37),0.,3.6);
  for(int i=0;i<6;i++){
   sum+=textureLod(lit,v+pixel*dir*coc*sqrt((float(i)+.5)/6.),lod).rgb;
   dir=mat2(-.737,.676,-.676,-.737)*dir;
  }
  col=mix(col,sum/6.,smoothstep(.38,1.4,coc));
 }
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 vec2 p=v*2.-1.;
 gl_FragColor.rgb*=1.-.3*smoothstep(.32,1.88,dot(p,p));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+fract(clock)*71.,vec2(.06711056,.00583715))))-.5;
 gl_FragColor.rgb+=grain*.019;
}`
// Cache the opaque terrain and cottage with a small overscan margin. The moving layer
// still depth-tests against the rendered world, including the cutaway.
class WorldPass extends RenderPass {
 constructor(scene,camera){
  super(scene,camera)
  this.world=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
  this.anchor=new T.Vector3()
  this.copy=new FullScreenQuad(new T.ShaderMaterial({vertexShader,uniforms:{
   shift:{value:new T.Vector3()},crop:{value:new T.Vector2()},colour:{value:this.world.texture},zmap:{value:this.world.depthTexture},phase:{value:0}
  },fragmentShader:`varying vec2 v;uniform sampler2D colour,zmap;uniform float phase;uniform vec3 shift;uniform vec2 crop;
   void main(){
    vec2 uv=(v-.5)*crop+.5+shift.xy;
    vec4 base=texture2D(colour,uv);
    if(base.a<.05){
     uv.x+=.00092*sin(phase*1.8+v.x*19.+v.y*4.);
     base=texture2D(colour,uv);
    }
    gl_FragColor=vec4(base.rgb,1.);
    gl_FragDepth=texture2D(zmap,uv).r+shift.z;
   }`}))
 }
 setSize(w,h){
  const pad=Math.ceil(.082*h)
  this.world.setSize(w+pad*2,h+pad*2)
  this.copy.material.uniforms.crop.value.set(w/this.world.width,h/this.world.height)
  this.last=null
 }
 render(r,write,read){
  const cam=this.camera,mask=cam.layers.mask
  // With a fixed orthographic basis a camera translation is an exact UV
  // translation plus one constant offset in the linear depth buffer.
  const {shift,crop}=this.copy.material.uniforms
  const delta=shift.value.subVectors(cam.position,this.anchor).applyQuaternion(cam.quaternion.clone().invert())
  const limit=cam.top*2*(1/crop.value.y-1)*.49
  if(this.last!==this.key||delta.length()>Math.min(1.08,limit)){
   this.anchor.copy(cam.position);delta.set(0,0,0)
   const right=cam.right,top=cam.top
   cam.right=right/crop.value.x;cam.left=-cam.right
   cam.top=top/crop.value.y;cam.bottom=-cam.top
   cam.updateProjectionMatrix()
   cam.layers.set(0);this.clear=true
   super.render(r,write,this.world)
   cam.right=right;cam.left=-right;cam.top=top;cam.bottom=-top;cam.updateProjectionMatrix()
   this.last=this.key
  }
  delta.x*=crop.value.x/(2*cam.right);delta.y*=crop.value.y/(2*cam.top);delta.z/=cam.far-cam.near
  r.setRenderTarget(read)
  this.copy.render(r)
  cam.layers.set(1);this.clear=false
  super.render(r,write,read)
  cam.layers.mask=mask
 }
}
export function lens(renderer,scene,camera){
 const composer=new EffectComposer(renderer)
 composer.readBuffer.depthTexture=new T.DepthTexture(1,1)
 const ao=new T.WebGLRenderTarget(1,1,{format:T.RedFormat,depthBuffer:false})
 const bloomRT=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
 const lit=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const u={}
 for(const [key,value] of Object.entries({imageTex:null,depthTex:null,aoTex:ao.texture,bloomTex:bloomRT.texture,lit:lit.texture,clock:0,focusM:60,span:camera.far-camera.near,nearM:camera.near,pixel:new T.Vector2(),heightM:15,aoScale:.5}))u[key]={value}
 const world=new WorldPass(scene,camera)
 scene.traverse(o=>{if(o.isLight)o.layers.enable(1)})
 composer.addPass(world)
 composer.addPass(new LensPass(u,occlusion,ao))
 composer.addPass(new LensPass(u,bloom,bloomRT))
 composer.addPass(new LensPass(u,resolve,lit))
 const end=new LensPass(u,finish)
 end.quad.material.toneMapped=true
 composer.addPass(end)
 renderer.info.autoReset=false
 return {
  invalidate(){world.last=null},
  resize(high){
   const {width:w,height:h}=renderer.domElement
   composer.setPixelRatio(1);composer.setSize(w,h)
   u.pixel.value.set(1/w,1/h)
   const scale=u.aoScale.value=high?.25:.2
   ao.setSize(Math.ceil(w*scale),Math.ceil(h*scale))
   bloomRT.setSize(Math.ceil(w/6),Math.ceil(h/6));lit.setSize(Math.ceil(w/2),Math.ceil(h/2))
  },
  draw(time,focus,revision){
   world.copy.material.uniforms.phase.value=time
   world.key=[revision,camera.top].join('|')
   camera.updateMatrixWorld()
   u.clock.value=time;u.heightM.value=camera.top-camera.bottom
   u.focusM.value=-focus.clone().applyMatrix4(camera.matrixWorldInverse).z
   renderer.info.reset();composer.render()
  }
 }
}
