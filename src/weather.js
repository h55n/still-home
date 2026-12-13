import * as T from 'three'
export function weatherFX(scene){
 let seed=91744
 const rng=()=> (seed=seed*16807%2147483647)/2147483647
 const u={sky:{value:new T.Color()},t:{value:0},player:{value:new T.Vector2()},snow:{value:0},storm:{value:0},cut:{value:0},room:{value:new T.Vector4(0,0,6.55,5.1)},mist:{value:0},tint:{value:new T.Color()}}
 function layer(count,vertex,fragment){
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const coords=new Float32Array(count*4)
  for(let i=0;i<coords.length;i++)coords[i]=rng()
  geo.setAttribute('seed',new T.InstancedBufferAttribute(coords,4));geo.instanceCount=count
  const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`attribute vec4 seed;varying vec2 st;varying float alpha;uniform vec2 player;uniform vec4 room;uniform float t,snow,storm,cut;
   void main(){st=uv;alpha=1.;${vertex}gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec2 st;varying float alpha;uniform vec3 tint,sky;uniform float mist,snow,t;void main(){${fragment}}`})
  mat.forceSinglePass=true
  const mesh=new T.Mesh(geo,mat);mesh.layers.set(1);mesh.frustumCulled=false;scene.add(mesh);return mesh
 }
 const drops=layer(8000,`
 float speed=mix(9.+seed.w*5.,1.1+seed.w,snow);
 float y=fract(seed.z-t*speed/15.)*15.;
 float tilt=.13+storm*.29+.052*sin(t+seed.z);
 vec2 xz=mod(seed.xy*39.-player+vec2((15.-y)*tilt,0.)+19.5,39.)-19.5;
 float attenuation=clamp(1.+dot(xz,vec2(.017)),.47,1.4);
 xz+=player;
 // No sources within the revealed roof. Also suppress foreground drops
 // whose sightline crosses the floor or either wall of the cutaway.
 if(y<5.5&&((abs(xz.x+23.)<4.45&&abs(xz.y-2.)<3.3)||(abs(xz.x+11.)<4.45&&abs(xz.y-24.)<3.3)||(abs(xz.x-20.)<4.45&&abs(xz.y-24.)<3.3)))alpha=0.;
 vec2 local=xz-room.xy;
 vec2 margin=room.zw+vec2(.5,.42);
 if(abs(xz.x)<6.96 && abs(xz.y)<5.48 && (cut>.5||y<5.84-abs(xz.y)*.41))alpha=0.;
 if(cut>.5){
  vec2 ray=vec2(34.,38.)/31.;
  vec2 lo=(local-margin)/ray,hi=(local+margin)/ray;
  if(all(lessThan(abs(local),margin)) || max(max(lo.x,lo.y),0.)<min(min(hi.x,hi.y),y+.61)
    && min(hi.x,hi.y)>y-4.1) alpha=0.;
 }
 // Include the porch canopy, even when the roof meshes are hidden.
 if(abs(xz.x)<2.63&&abs(xz.y-5.55)<1.32&&(cut>.5||y<3.48))alpha=0.;
 if(alpha==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 float l=mix(.21+seed.w*.26+storm*.14,.056,snow)*attenuation;
 float w=mix(.021,.056,snow)*attenuation;
 vec3 p=vec3(xz.x-position.y*l*tilt,y+position.y*l,xz.y)+vec3(.745,0.,-.667)*position.x*w;
 alpha*=attenuation*(.076+seed.w*.12+.07*storm+.36*snow);
 `,`gl_FragColor=vec4(mix(sky,vec3(.92),snow),alpha*sin(st.y*3.14159)*(1.-abs(st.x*2.-1.)));`)
 const splash=layer(490,`
 bool deck=seed.w<.058;
 float x=(seed.x-.5)*(deck?4.:12.5),z=deck?5.55+seed.y*.91:(seed.y-.5)*9.88;
 float age=fract(t*(1.4+seed.w)+seed.z);
 float slope=deck?0.:.411;
 vec3 p=vec3(x,.0,z)+vec3(position.x,0.,position.y)*(.06+age*.142);
 p.y=(deck?.174:5.34-slope*abs(p.z))+age*.023;
 alpha=(1.-age)*.17*(deck?1.:1.-cut);
 `,`float ring=1.-smoothstep(.026,.102,abs(length(st-.5)-.35));gl_FragColor=vec4(.7,.83,1.,alpha*ring);`)
 const haze=layer(28,`
 vec2 xz=mod(seed.xy*63.+vec2(t*.34,0.)-player+31.5,63.)-31.5+player;
 vec3 p=vec3(xz.x,.27+seed.w*.47,xz.y)+vec3(position.x,0.,position.y)*vec3(18.,0.,8.);
 alpha=smoothstep(6.,10.,length(p.xz));
 `,`float f=1.-smoothstep(.0,.5,length(st-.5));gl_FragColor=vec4(tint,f*alpha*mist);`)
 drops.name='Precipitation'
 haze.renderOrder=1;drops.renderOrder=2
 return (s,t,cut,day,room)=>{
  if(room)u.room.value.set(room.x,room.z,4.4,3.23)
  else u.room.value.set(0,0,6.55,5.1)
  const rain=s.weather==='Rain'||s.weather==='Storm'
  drops.visible=rain||s.weather==='Snow';splash.visible=rain&&!cut
  u.t.value=t;u.player.value.set(s.x,s.z);u.snow.value=Number(s.weather==='Snow')
  u.storm.value=Number(s.weather==='Storm');u.cut.value=Number(!!room||cut)
  u.sky.value.setRGB(.4+day*.38,.55+day*.31,.83+day*.16).multiplyScalar(s.weather==='Storm'?.82:1)
  u.tint.value.setRGB(.12+day*.54,.19+day*.49,.3+day*.37)
  u.mist.value=s.weather==='Fog'?.57:rain?.15:.064
 }
}
