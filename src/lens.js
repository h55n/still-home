import {movingShadow,liveLight} from './live.js'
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
const occlusion=liveLight+`
uniform sampler2D cachedDepth;
uniform vec2 crop;
uniform vec3 shift;
void main(){
 float d=depthAt(v);
 vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
 vec2 slope=vec2(depthAt(v+dx)-depthAt(v-dx),depthAt(v+dy)-depthAt(v-dy))*.5;
 vec3 n=normalize(vec3(clamp(slope/(heightM*pixel.y),-3.,3.),1.));
 float occ=0.;
 vec2 dir=vec2(.866,.5);
 for(int i=0;i<8;i++){
  float radius=.25*(float(i)+1.)/8.;
  vec2 offset=dir*radius;
  float delta=d-depthAt(v+offset*pixel/(heightM*pixel.y));
  vec3 ray=vec3(offset,delta);
  float l=length(ray);
  occ+=max(0.,dot(n,ray)/max(.001,l)-.085)*(1.-smoothstep(.12,.325,l));
  dir=mat2(-.737,.676,-.676,-.737)*dir;
 }
 vec3 point=(worldFromClip*vec4(v*2.-1.,(d-nearM)*2./span-1.,1.)).xyz;
 // The walker, animated curtains and other live objects already received
 // their lighting. Apply the projected shadow only to cached receivers.
 float receiver=texture2D(cachedDepth,(v-.5)*crop+.5+shift.xy).r+shift.z;
 vec2 factors=abs(receiver-(d-nearM)/span)<.00018?lightingAt(point):vec2(1.,0.);
 gl_FragColor=vec4(max(.32,1.-occ*.405)*factors.x,factors.y,0.,1.);
}`
const bloom=`
void main(){
 vec3 sum=vec3(0.);
 for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2){
  vec2 q=v+vec2(x,y)*pixel*1.6;
  vec3 c=texture2D(imageTex,q).rgb*texture2D(aoTex,q).r;
  float lum=dot(c,vec3(.2126,.7152,.0722));
  sum+=c*max(lum-.85,0.)/max(lum,.001);
 }
 gl_FragColor=vec4(min(sum/4.,vec3(4.)),1.);
}`
// Only distant surfaces need a small aperture. Resolve directly at native
// resolution rather than filtering an intermediate image of the whole floor.
const finish=`

void main(){
 float distanceM=abs(depthAt(v)-focusM);
 const float focalLength=.02,bokehScale=1.65;
 float offsetM=max(0.,distanceM-7.5);
 float coc=min(4.,offsetM*sqrt(offsetM)*focalLength*bokehScale*5.)/(1080.*pixel.y);
 // Reserve disk taps for out-of-focus surfaces.
 vec2 light=texture2D(aoTex,v).rg;
 vec3 base=texture2D(imageTex,v).rgb;
 vec3 col=base*light.x+vec3(1.,.61,.29)*light.y*(.014+.24*base)+texture2D(bloomTex,v).rgb*.6;
 if(coc>.38){
  vec3 sum=vec3(0.);
  vec2 dir=vec2(.85,.36);

  for(int i=0;i<4;i++){
   sum+=texture2D(imageTex,v+pixel*dir*coc*.79).rgb;
   dir=vec2(-dir.y,dir.x);
  }
  col=mix(col,sum/4.,smoothstep(.38,1.4,coc));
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
  this.moving=movingShadow(scene)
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
  const pad=Math.ceil(.102*h)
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
  if(this.last!==this.key||Math.max(Math.abs(delta.x),Math.abs(delta.y))>limit){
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
  this.moving.render(r,cam)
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
 const ao=new T.WebGLRenderTarget(1,1,{format:T.RGFormat,depthBuffer:false})
 const bloomRT=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})

 const u={}
 for(const [key,value] of Object.entries({imageTex:null,depthTex:null,aoTex:ao.texture,bloomTex:bloomRT.texture,clock:0,focusM:60,span:camera.far-camera.near,nearM:camera.near,pixel:new T.Vector2(),heightM:15,aoScale:.5}))u[key]={value}
 const world=new WorldPass(scene,camera)
 const {shift,crop,zmap}=world.copy.material.uniforms
 Object.assign(u,world.moving.uniforms,{shift,crop,cachedDepth:zmap})
 scene.traverse(o=>{if(o.isLight)o.layers.enable(1)})
 composer.addPass(world)
 composer.addPass(new LensPass(u,occlusion,ao))
 composer.addPass(new LensPass(u,bloom,bloomRT))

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
   const scale=u.aoScale.value=high?.2:.16
   ao.setSize(Math.ceil(w*scale),Math.ceil(h*scale))
   bloomRT.setSize(Math.ceil(w/6),Math.ceil(h/6))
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
