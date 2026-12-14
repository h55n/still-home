import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// All optical operations up to the final grade are in linear HDR. The camera
// can move between every pair of frames, so never reuse colour or depth.
const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
const header=`
varying vec2 v;
uniform sampler2D sceneTex,zTex,airTex,glowTex,blurTex;
uniform vec2 pixel;
uniform mat4 worldFromClip,clipFromWorld;
uniform vec3 eye,torch,axis;
uniform float focusM,clock,wet,power,nearM,farM,aperture;
float linearZ(float z){return nearM*farM/(farM-z*(farM-nearM));}
float depthAt(vec2 uv){return linearZ(texture2D(zTex,uv).x);}
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
`

// March only on wet, exposed asphalt and concrete. The reflected ray hits
// geometry in this frame's depth buffer. Fade at disocclusions and edges.
const atmosphere=`
vec3 reflectLight(vec3 p,vec3 ray,float jitter){
 if(wet<.5||abs(p.y)>.073) return vec3(0.);
 bool road=abs(p.z-13.)<3.;
 bool island=abs(p.x-10.)<6.&&abs(p.z-24.)<5.;
 if(!road&&!island)return vec3(0.);
 vec3 reflected=vec3(ray.x,-ray.y,ray.z);
 reflected.y+=.014*sin(p.z*58.+sin(p.x*14.))+.044*(jitter-.5);
 vec4 from=clipFromWorld*vec4(p,1.);
 vec4 delta=clipFromWorld*vec4(reflected,0.);
 float last=0.;
 for(int i=1;i<=16;i++){
   float n=float(i)+.75*jitter;
   float d=.075*n*n+.12;
   vec4 q=from+delta*d;
   vec2 uv=q.xy/q.w*.5+.5;
   if(q.w<.1||any(greaterThan(abs(uv-.5),vec2(.5))))break;
   float gap=q.w-depthAt(uv);
   if(gap>=0.){
     if(gap>1.5+.16*n)break;
     // Refine the crossing for narrow fixtures.
     for(int j=0;j<3;j++){
       float mid=(last+d)*.5;
       vec4 m=from+delta*mid;
       vec2 sampleUv=m.xy/m.w*.5+.5;
       if(m.w>depthAt(sampleUv)){d=mid;uv=sampleUv;}
       else last=mid;
     }
     float border=1.-smoothstep(.41,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
     float gloss=.10+.23*pow(1.-abs(ray.y),3.);
     float puddles=.72+.28*sin(p.x*2.5+sin(p.z*5.)+sin(p.z*1.8));
     return min(texture2D(sceneTex,uv).rgb,vec3(3.))*gloss*puddles*border;
   }
   last=d;
 }
 return vec3(0.);
}
void main(){
 float z=texture2D(zTex,v).r;
 vec4 p=worldFromClip*vec4(v*2.-1.,z*2.-1.,1.);
 vec3 pos=p.xyz/p.w,ray=normalize(pos-eye);
 float jitter=noise(gl_FragCoord.xy);
 vec3 glow=reflectLight(pos,ray,jitter);
 if(power>.001){
   // Integrate the visible section of the handheld beam, stopping at the
   // first opaque surface. Mie forward scatter is strongest along the beam.
   float stepM=min(length(pos-eye),length(torch-eye)+15.)/16.;
   float scatter=0.;
   for(int i=0;i<16;i++){
     vec3 r=eye-torch+ray*(stepM*(float(i)+jitter));
     float d=dot(r,axis);
     float radius=max(.01,d*aperture);
     float falloff=1.-smoothstep(.7,1.,length(r-d*axis)/radius);
     scatter+=falloff*smoothstep(.08,.45,d)*(1.-smoothstep(7.,15.,d))/(1.+.46*d*d);
   }
   glow+=vec3(.8,.89,1.)*scatter*power*stepM*.024;
 }
 gl_FragColor=vec4(glow,linearZ(z));
}`

const bloom=`
void main(){
 vec3 sum=vec3(0.);
 for(int y=-1;y<=1;y+=2)for(int x=-1;x<=1;x+=2){
   vec3 c=texture2D(sceneTex,v+vec2(x,y)*pixel).rgb;
   float lum=dot(c,vec3(.2126,.7152,.0722));
   sum+=min(c,vec3(6.))*smoothstep(.42,1.75,lum);
 }
 gl_FragColor=vec4(sum*.25,1.);
}`
const blur=`
uniform vec2 stride;
void main(){
 vec3 c=.227027*texture2D(blurTex,v).rgb;
 c+=.316216*(texture2D(blurTex,v+1.384615*stride).rgb+texture2D(blurTex,v-1.384615*stride).rgb);
 c+=.07027*(texture2D(blurTex,v+3.230769*stride).rgb+texture2D(blurTex,v-3.230769*stride).rgb);
 gl_FragColor=vec4(c,1.);
}`

const grade=`
void main(){
 vec2 p=v*2.-1.;
 float r2=dot(p,p);
 vec2 aberration=p*pixel*.68*r2;
 float depth=depthAt(v);
 // Thin lens circle of confusion tapers off across the focus plane.
 float coc=min(3.6,max(abs(1.-focusM/depth)-.115,0.)*3.2)/(900.*pixel.y);
 vec3 centre=texture2D(sceneTex,v).rgb;
 vec3 col=vec3(texture2D(sceneTex,v+aberration).r,centre.g,texture2D(sceneTex,v-aberration).b);
 if(coc>.42){
   vec2 dir=vec2(.94,.342)*coc;
   vec3 diffuseBlur=vec3(0.);
   for(int i=0;i<6;i++){
     diffuseBlur+=texture2D(sceneTex,v+pixel*dir).rgb;
     dir=mat2(.5,.866,-.866,.5)*dir;
   }
   col=mix(col,diffuseBlur/6.,.82*smoothstep(.42,1.5,coc));
 }
 vec4 air=texture2D(airTex,v);
 col+=air.rgb*(1.-smoothstep(.12,.65,abs(air.w-depth)/max(depth,.2)));
 col+=.28*texture2D(glowTex,v).rgb;
 float lum=dot(col,vec3(.2126,.7152,.0722));
 col=mix(vec3(lum),col,.77);
 col*=mix(vec3(.86,.964,1.08),vec3(1.),smoothstep(.005,.33,lum));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb*=1.-.45*smoothstep(.19,1.85,r2);
 float grain=noise(gl_FragCoord.xy+fract(clock)*91.)-.5;
 gl_FragColor.rgb+=grain*.026;
}`

export function lens(renderer,scene,cam){
 const hdr={type:T.HalfFloatType,depthBuffer:false}
 const world=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1)})
 const air=new T.WebGLRenderTarget(1,1,hdr),glow=new T.WebGLRenderTarget(1,1,hdr),temp=new T.WebGLRenderTarget(1,1,hdr)
 const uniforms={}
 for(const [key,value] of Object.entries({
  sceneTex:world.texture,zTex:world.depthTexture,airTex:air.texture,glowTex:glow.texture,blurTex:null,
  pixel:new T.Vector2(),stride:new T.Vector2(),focusM:2,clock:0,wet:0,power:0,nearM:cam.near,farM:cam.far,
  worldFromClip:new T.Matrix4(),clipFromWorld:new T.Matrix4(),eye:new T.Vector3(),
  torch:new T.Vector3(),axis:new T.Vector3(),aperture:.3
 }))uniforms[key]={value}
 const u=uniforms
 const pass=(body,toneMapped=false)=>new FullScreenQuad(new T.ShaderMaterial({
  uniforms,vertexShader,fragmentShader:header+body,depthWrite:false,depthTest:false,toneMapped
 }))
 const mist=pass(atmosphere),light=pass(bloom),soften=pass(blur),finish=pass(grade,true)
 const render=(quad,target)=>{renderer.setRenderTarget(target);quad.render(renderer)}
 const point=new T.Vector3()
 let lamp
 renderer.info.autoReset=false
 return {
  invalidate(){lamp=null;renderer.setRenderTarget(null)},
  resize(high){
   const {width:w,height:h}=renderer.domElement,scale=high?2:3
   world.setSize(w,h);air.setSize(Math.ceil(w/scale),Math.ceil(h/scale))
   for(const target of [glow,temp])target.setSize(Math.ceil(w/4),Math.ceil(h/4))
   u.pixel.value.set(1/w,1/h)
  },
  draw(time,focus,wet){
   renderer.info.reset()
   renderer.setRenderTarget(world);renderer.render(scene,cam)
   u.clipFromWorld.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   u.worldFromClip.value.copy(u.clipFromWorld.value).invert()
   u.eye.value.setFromMatrixPosition(cam.matrixWorld)
   u.focusM.value=Math.max(.1,-point.copy(focus).applyMatrix4(cam.matrixWorldInverse).z)
   u.nearM.value=cam.near;u.farM.value=cam.far
   u.wet.value=Number(!!wet);u.clock.value=time
   lamp??=scene.getObjectByName('Hand torch')
   u.power.value=lamp?.visible?Math.min(1.3,lamp.intensity/65):0
   if(u.power.value){
    lamp.getWorldPosition(u.torch.value)
    lamp.target.getWorldPosition(u.axis.value).sub(u.torch.value).normalize()
    u.aperture.value=Math.tan(lamp.angle)
   }
   render(mist,air)
   render(light,glow)
   u.stride.value.set(1.5/glow.width,0);u.blurTex.value=glow.texture
   render(soften,temp)
   u.stride.value.set(0,1.5/glow.height);u.blurTex.value=temp.texture
   render(soften,glow)
   render(finish,null)
  }
 }
}
