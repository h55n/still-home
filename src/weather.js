import * as T from 'three'
import {buildings} from './valley.js'

// Expand the dry footprints by the streak's maximum lateral travel. Reject
// whole instances, never individual vertices, even with oblique cameras.
const roofs=[
 [0,0,6.56,5.03,5.8], [0,5.55,2.59,1.23,3.46],
 [10,24,4.6,3.09,4.84], [9.8,-4.4,2.12,1.63,2.86],
 ...buildings.map(({x,z})=>[x,z,4.42,3.25,5.1])
]
const dryTest=roofs.map(([x,z,w,d,h])=>
 `if(y<${h} + .34 && all(lessThan(abs(xz-vec2(${x.toFixed(2)},${z.toFixed(2)})),vec2(${w},${d})+.18))) return true;`
).join('\n')

export function weatherFX(scene){
 let seed=91744
 const rng=()=> (seed=seed*16807%2147483647)/2147483647
 const u={sky:{value:new T.Color()},t:{value:0},player:{value:new T.Vector2()},snow:{value:0},storm:{value:0},mist:{value:0},tint:{value:new T.Color()},dust:{value:1}}
 function layer(count,vertex,fragment){
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const coords=new Float32Array(count*4)
  for(let i=0;i<coords.length;i++)coords[i]=rng()
  geo.setAttribute('seed',new T.InstancedBufferAttribute(coords,4));geo.instanceCount=count
  const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`attribute vec4 seed;varying vec2 st;varying float alpha;uniform vec2 player;uniform float t,snow,storm,dust;
   bool dry(vec2 xz,float y){${dryTest} return false;}
   void main(){
    vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
    vec3 up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
    st=uv;alpha=1.;${vertex}
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
   fragmentShader:`varying vec2 st;varying float alpha;uniform vec3 tint,sky;uniform float mist,snow,t;void main(){${fragment}}`})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat);mesh.layers.set(1);mesh.frustumCulled=false;scene.add(mesh);return mesh
 }
 const drops=layer(8000,`
 float speed=mix(9.+seed.w*5.,1.1+seed.w,snow);
 float y=fract(seed.z-t*speed/12.)*12.;
 float tilt=.13+storm*.29+.052*sin(t+seed.z);
 vec2 xz=mod(seed.xy*39.-player+vec2((12.-y)*tilt,0.)+19.5,39.)-19.5+player;
 if(dry(xz,y)){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 centre=vec3(xz.x,y,xz.y);
 float range=distance(centre,cameraPosition);
 float l=mix(.14+seed.w*.17+storm*.12,.04,snow);
 float w=mix(.009,.04,snow);
 vec3 p=centre+vec3(-tilt,1.,0.)*position.y*l+right*position.x*w;
 alpha=smoothstep(.68,2.5,range)*(1.-smoothstep(12.,19.,range))*(.065+seed.w*.11+.07*storm+.36*snow);
 `,`gl_FragColor=vec4(mix(sky,vec3(.92),snow),alpha*sin(st.y*3.14159)*(1.-abs(st.x*2.-1.)));`)
 const splash=layer(1300,`
 float age=fract(t*(1.4+seed.w)+seed.z);
 vec2 xz=mod(seed.xy*26.-player+13.,26.)-13.+player;
 float y=all(lessThan(abs(xz-vec2(10.,24.)),vec2(6.,5.)))?.063:.009;
 if(dry(xz,y)){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 p=vec3(xz.x,y,xz.y)+vec3(position.x,0.,position.y)*(.045+age*.16);
 alpha=(1.-age)*.16*(1.-smoothstep(9.,13.,distance(xz,player)));
 `,`float ring=1.-smoothstep(.02,.1,abs(length(st-.5)-.35));gl_FragColor=vec4(sky,alpha*ring);`)
 const haze=layer(72,`
 vec2 xz=mod(seed.xy*55.+vec2(t*.34,0.)-player+27.5,55.)-27.5+player;
 vec3 p=vec3(xz.x,.32+seed.w*.48,xz.y)+right*position.x*13.+vec3(0.,position.y*1.9,0.);
 float range=distance(cameraPosition.xz,xz);
 alpha=smoothstep(3.,9.,range)*(1.-smoothstep(20.,27.,range));
 if(dry(xz,.4))alpha=0.;
 `,`float f=1.-smoothstep(.0,.5,length(st-.5));gl_FragColor=vec4(tint,f*alpha*mist);`)
 const particles=layer(560,`
 vec2 xz=mod(seed.xy*12.-player+6.+vec2(t*.032,.09*sin(t*.5+seed.w*33.)),12.)-6.+player;
 vec3 centre=vec3(xz.x,seed.z*3.8+.09*sin(t*.56+seed.x*32.),xz.y);
 vec3 p=centre+(right*position.x+up*position.y)*(.006+.011*seed.w);
 float range=distance(cameraPosition,centre);
 alpha=dust*smoothstep(.32,1.3,range)*(1.-smoothstep(3.5,6.,range))*(.45+.39*sin(t+seed.z*81.));
 `,`gl_FragColor=vec4(.9,.86,.76,alpha*(1.-smoothstep(.0,.5,length(st-.5))));`)
 drops.name='Precipitation';splash.name='Rain ripples';particles.name='Dust';haze.name='Ground mist'
 haze.renderOrder=1;drops.renderOrder=2;particles.renderOrder=3
 return (s,t,cut,day,room)=>{
  const rain=s.weather==='Rain'||s.weather==='Storm'
  drops.visible=rain||s.weather==='Snow';splash.visible=rain
  u.t.value=t;u.player.value.set(s.x,s.z);u.snow.value=Number(s.weather==='Snow')
  u.storm.value=Number(s.weather==='Storm')
  u.sky.value.setRGB(.24+day*.31,.32+day*.26,.45+day*.21)
  u.tint.value.copy(scene.fog?.color??u.sky.value).multiplyScalar(1.7)
  u.mist.value=s.weather==='Fog'?.53:rain?.24:.115
  u.dust.value=s.run?.lamp||room||cut&&s.lights&&s.power>0&&s.grid>0?.25:.05+day*.09
 }
}
