import * as T from 'three'

// The cached colour pass contains the stationary lights. Project the live
// walker's actual joint geometry from the dominant source every frame.
export function movingShadow(scene){
 const sunCam=new T.OrthographicCamera(-1.55,1.55,1.55,-1.55,.05,12)
 const bulbCam=new T.PerspectiveCamera(70,1,.04,14)
 const target=new T.WebGLRenderTarget(192,192,{depthTexture:new T.DepthTexture(192,192)})
 target.depthTexture.compareFunction=T.LessEqualCompare
 target.depthTexture.minFilter=target.depthTexture.magFilter=T.LinearFilter
 const material=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
 const position=new T.Vector3(),matrix=new T.Matrix4(),world=new T.Matrix4(),center=new T.Vector3()
 const uniforms={blockers:{value:target.depthTexture},shadowVP:{value:matrix},worldFromClip:{value:world},
  lamp:{value:new T.Vector4()},shadowWeight:{value:0}}
 const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
 const lamps=scene.children.filter(o=>o.isPointLight&&o.castShadow)
 const lantern=scene.getObjectByName('Pack lamp')
 return {uniforms,render(r,eye){
  const root=scene.getObjectByName('Walker')
  center.copy(root.position);center.y+=.8
  world.multiplyMatrices(eye.matrixWorld,eye.projectionMatrixInverse)
  uniforms.lamp.value.copy(position.setFromMatrixPosition(lantern.matrixWorld))
  uniforms.lamp.value.w=lantern.intensity
  let strongest=null,level=sun.intensity*.45
  for(const light of lamps){
   const d=light.position.distanceTo(center)
   const amount=light.intensity*Math.max(0,1-(d/light.distance)**4)**2/Math.max(.5,d*d)
   if(amount>level&&light.position.y>center.y+.42){strongest=light;level=amount}
  }
  const cam=strongest?bulbCam:sunCam
  if(strongest){
   cam.position.copy(strongest.position)
   cam.fov=2*Math.atan2(1.2,center.distanceTo(cam.position))*180/Math.PI
   cam.updateProjectionMatrix()
  }else cam.position.subVectors(sun.position,sun.target.position).setLength(5).add(center)
  cam.lookAt(center);cam.layers.set(2);cam.updateMatrixWorld()
  matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  uniforms.shadowWeight.value=strongest?.49:.35
  const previous=scene.overrideMaterial
  try{
   scene.overrideMaterial=material
   r.setRenderTarget(target);r.clear();r.render(scene,cam)
  }finally{scene.overrideMaterial=previous}
 }}
}

// Deferred contribution for cached surfaces, using the same inverse-square
// law and smooth finite range as Three's point lights. No screen-space radius.
export const liveLight=`
 uniform highp sampler2DShadow blockers;
 uniform mat4 shadowVP,worldFromClip;
 uniform vec4 lamp;
 uniform float shadowWeight;
 vec2 lightingAt(vec3 p){
  vec2 factors=vec2(1.,0.);
  vec4 q=shadowVP*vec4(p,1.);
  if(all(lessThan(abs(q.xyz),vec3(q.w)))){
   vec3 uv=q.xyz/q.w*.5+.5;
   float visible=texture(blockers,uv-vec3(0.,0.,.002));
   factors.x=1.-shadowWeight*(1.-visible);
  }
  vec3 ray=lamp.xyz-p;
  float d2=dot(ray,ray);
  if(lamp.w>0. && d2<36.){
   float cutoff=1.-d2*d2/1296.;
   float light=lamp.w*cutoff*cutoff/max(.25,d2);
   factors.y=light*max(.0,ray.y*inversesqrt(max(.01,d2)));
  }
  return factors;
 }`
