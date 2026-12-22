import {roomAt} from './valley.js'
// All sources are local oscillators or filtered, non-periodic sections of noise.
let snowFilter,ctx, white, bus, beds, music, ambient, effects
let step=0, clock=0, bird=2, thunder=5, drop=0, beat=0, bar=0, previous=null, lastUI=0.5
const random=(lo,hi)=>lo+Math.random()*(hi-lo)
const gain=(to,value=0)=>{
  const g=ctx.createGain()
  g.gain.value=value
  g.connect(to)
  return g
}
const smooth=(node,value,rate=0.12)=>node.gain.setTargetAtTime(value,ctx.currentTime,rate)
function noise(to,type,hz,q=0.65){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  src.buffer=white
  src.loop=true
  filter.type=type
  filter.frequency.value=hz
  filter.Q.value=q
  src.connect(filter).connect(to)
  src.start(ctx.currentTime,random(0,white.duration))
  return src
}
function init(){
  ctx=new AudioContext()
  const limit=ctx.createDynamicsCompressor()
  limit.threshold.value=-14
  snowFilter=ctx.createBiquadFilter()
  snowFilter.type='lowpass'
  snowFilter.frequency.value=20000
  snowFilter.connect(limit)
  limit.connect(ctx.destination)
  bus=gain(limit,0.85)
  music=gain(bus)
  ambient=gain(snowFilter,.0)
  effects=gain(snowFilter)
  white=ctx.createBuffer(1,Math.floor(ctx.sampleRate*4.75),ctx.sampleRate)
  const data=white.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=random(-1,1)
  beds={wind:gain(ambient),leaves:gain(ambient),rain:gain(ambient),roof:gain(ambient),glass:gain(ambient),kettle:gain(effects),static:gain(music),hum:gain(ambient)}
  noise(beds.wind,'lowpass',260)
  noise(beds.leaves,'bandpass',1250,0.5)
  noise(beds.rain,'highpass',1800)
  noise(beds.roof,'bandpass',540)
  noise(beds.glass,'bandpass',2430,3.8)
  noise(beds.kettle,'bandpass',3640,5.2)
  noise(beds.static,'bandpass',3100)
  const fridge=ctx.createOscillator()
  fridge.type='triangle'
  fridge.frequency.value=99
  fridge.connect(beds.hum)
  fridge.start()
}
function pulse(to,volume,life,attack=0.005,delay=0,pan=0){
  const stereo=ctx.createStereoPanner()
  stereo.pan.value=pan
  stereo.connect(to)
  const start=ctx.currentTime+delay, node=gain(stereo)
  node.gain.setValueAtTime(0,start)
  node.gain.linearRampToValueAtTime(volume,start+attack)
  node.gain.exponentialRampToValueAtTime(0.000001,start+life)
  return node
}
function tone(to,hz,end,level,life,delay=0,pan=0,type='sine',attack=0.006) {
  const osc=ctx.createOscillator(), now=ctx.currentTime+delay
  osc.type=type
  osc.frequency.setValueAtTime(hz,now)
  osc.frequency.exponentialRampToValueAtTime(end,now+life*0.5)
  osc.connect(pulse(to,level,life,attack,delay,pan))
  osc.start(now)
  osc.stop(now+life)
}
function rustle(to,frequency,level,duration,pan=0,attack=0.007){
  noise(pulse(to,level,duration,attack,0,pan),'bandpass',frequency,1.2).stop(ctx.currentTime+duration)
}
export function sound(s) {
  if(!globalThis.AudioContext)return
  if(!ctx)init()
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  const v=s?.settings?.ui ?? lastUI
  if(!v)return
  tone(bus,650,420,0.065*v,0.09)
  rustle(bus,1700,v*0.11,0.085)
}

// Four slow bars of suspended chords, small variations on the return.
const tune=[
  [50,57,64,66,69,0,66,64],[47,54,62,66,0,69,71,0],
  [43,50,59,62,66,0,62,59],[45,52,57,64,62,0,0,0],
  [50,57,64,66,69,74,0,73],[47,54,62,66,69,0,66,0],
  [43,50,59,62,64,0,62,0],[45,52,57,61,62,0,0,0]
].flat()
function radioNote(pan) {
  const midi=tune[bar%tune.length]
  if(bar%8===0)tone(music,440*2**((midi-81)/12),440*2**((midi-81)/12),0.078,4,0,pan,'triangle',0.075)
  if(midi) {
    const hz=440*2**((midi-69)/12)
    tone(music,hz,hz*0.999,0.117,2.35,0,pan,'triangle',0.025)
    tone(music,hz*2.002,hz*2,0.029,0.95,0,pan)
    tone(music,hz,hz,0.023,2,0.32,pan)
  }
  bar++
}
// Two moving stereo beds, shared across vehicles rather than per-truck audio graphs.
const motors=[]
function passing(s,cars,yaw,sheltered,paused){
 if(!cars)return
 const bearing=yaw*Math.PI/180
 const near=cars.map(car=>{
  const dx=car.position.x-s.x-.5,dz=car.position.z-s.z-.5
  return {dx,dz,d:Math.hypot(dx,dz),v:car.userData.speed}
 }).sort((a,b)=>a.d-b.d)
 for(let i=0;i<2;i++){
  if(!motors[i]){
   const pan=ctx.createStereoPanner(),level=gain(pan),engine=ctx.createOscillator()
   pan.connect(ambient);engine.type='triangle';engine.connect(level);engine.start()
   noise(level,'bandpass',275,.84)
   motors.push({level,pan,engine})
  }
  const {level,pan,engine}=motors[i],car=near[i]
  if(paused||!car||car.d>14){smooth(level,0);continue}
  const {dx,dz,d,v}=car
  pan.pan.setTargetAtTime(Math.tanh((dx*Math.cos(bearing)-dz*Math.sin(bearing))/5),ctx.currentTime,.16)
  engine.frequency.setTargetAtTime(44+v*9+i*3,ctx.currentTime,.13)
  smooth(level,(sheltered?.035:.122)*(1-d/14)**2*(.36+.15*v))
 }
}
export function listen(s,dt,walking,paused,cars,yaw) {
  lastUI=s.settings.ui ?? 0.5
  if(!ctx || ctx.state!=='running')return
  const home=s.world?s.x>18&&s.x<26&&s.z>16&&s.z<22:Math.abs(s.x)<6 && Math.abs(s.z)<4.5
  const sheltered=home||!!roomAt(s.x,s.z)
  passing(s,cars,yaw,sheltered,paused)
  snowFilter.frequency.setTargetAtTime(!sheltered&&s.weather==='Snow'?1100:20000,ctx.currentTime,.17)
  const storm=s.weather==='Storm'
  const wet=storm || s.weather==='Rain'
  const p=paused?0.36:1, t=ctx.currentTime
  const distance=s.world?Math.hypot(s.x-21,s.z-21):Math.hypot(s.x+1.12,s.z-3.39)
  const pan=Math.tanh((-1.12-s.x)/4)*0.78
  const gust=0.72+0.2*Math.sin(t*0.53)+0.08*Math.sin(t*1.9)
  smooth(ambient,(s.settings.ambient??0.5)*p)
  smooth(effects,(s.settings.effects??0.5)*p)
  smooth(music,s.radio?(s.settings.music??0.5)*p/(1+distance*distance/43):0)
  smooth(beds.static,0.022)
  if(voiceBus)smooth(voiceBus,1.65/(1+distance*distance/105))
  smooth(beds.wind,(home?0.18:0.43)*gust*(storm?2:1))
  smooth(beds.leaves,(home?0.008:0.062)*gust)
  beds.rain.gain.cancelScheduledValues(t)
  beds.rain.gain.setValueAtTime(sheltered||!wet?0:storm?.0795:.053,t)
  smooth(beds.glass,wet&&sheltered?(storm?.082:.045):0)
  smooth(beds.kettle,home&&s.heater?.124/(1+Math.hypot(s.x+4.53,s.z+3.67)*.68):0)
  smooth(beds.roof,wet && sheltered?(storm?0.21:0.12):0)
  smooth(beds.hum,home && s.power>0?0.017:0)
  if(paused)return
  if(previous!==null && previous!==sheltered) {
    tone(effects,308,110,0.11,0.35)
    rustle(effects,580,0.2,0.3)
  }
  previous=sheltered
  step=Math.max(0,step-dt)
  if(walking && !step){
    const pace=s.walk?Math.hypot(s.walk.u,s.walk.v)/(s.walk.duration-s.walk.turn):1.6
    step=(s.walk?.run?1.065:.805)/pace
    rustle(effects,sheltered?650:wet?1100:2100,0.19,home?0.15:0.27,random(-0.15,0.15))
    tone(effects,random(120,155),64,home?0.125:0.072,0.26)
  }
  if(home && (clock-=dt)<=0){
    clock=1
    rustle(ambient,Math.floor(t)%2?2210:1450,0.054,0.075,-0.38)
  }
  if(wet && (drop-=dt)<=0){
    drop=random(0.055,0.41)
    if(sheltered)rustle(beds.glass,random(1850,3100),.75,.095,random(-1,1))
    else rustle(beds.rain,random(900,4200),random(.56,1.8),.14,random(-1,1))
  }
  if(storm && (thunder-=dt)<=0){
    thunder=random(9,24)
    rustle(ambient,90,1.9,6,random(-0.4,0.4),0.28)
    tone(ambient,58,32,0.12,5,0.24,0,'triangle',0.6)
  }
  if(!wet && s.minute>330 && s.minute<1090 && (bird-=dt)<=0){
    bird=random(7,19)
    const x=random(-0.9,0.9), f=random(1580,2450), v=home?0.012:0.037
    tone(ambient,f,f*1.37,v,0.25,0,x,'sine',0.055)
    tone(ambient,f*1.3,f*0.88,v,0.33,0.23,x,'sine',0.06)
  }
  if(s.radio && (beat-=dt)<=0){beat+=0.51;radioNote(pan)}
}

// Measured graph levels for the offline review harness.
export function mix(){
 if(!beds)return null
 return Object.fromEntries([...Object.entries(beds).map(([k,v])=>[k,v.gain.value]),
  ['lowpassHz',snowFilter.frequency.value],['music',music.gain.value],
  ['effects',effects.gain.value],['ambient',ambient.gain.value],['ui',lastUI]])
}
import relay from './relay.mp3'
import hold from './hold.mp3'
import warning from './warning.mp3'
import broke from './broke.mp3'
let speech,voiceBus
export function stopVoice(){
 if(speech){speech.pause();speech=null}
}
function broadcast(src,notice){
 stopVoice()
 voiceBus??=gain(effects,1.65)
 speech=new Audio(src)
 ctx.createMediaElementSource(speech).connect(voiceBus)
 rustle(effects,2100,.28,.62)
 speech.play().catch(e=>{if(e.name!=='AbortError')notice('Radio unavailable')})
}
export function cue(s,notice,prior,hit,active,beat){
 const r=s.run,f=r.foe
 if(!ctx)return
 if(f.hit>hit||r.action?.kind==='stagger'){
  tone(effects,143,38,.36,.4);rustle(effects,680,.32,.25);return
 }
 if(!active&&f.active){tone(effects,89,32,.22,1.6,0,0,'triangle');return}
 if(r.beat===beat)return
 if(prior?.id==='radio'&&prior===r.action){
  broadcast(r.fixed?hold:r.failed?broke:relay,notice)
 }else if(prior?.id==='tank'||prior?.kind==='drink'){
  rustle(effects,930,.24,.85)
  for(let i=0;i<5;i++)tone(effects,280+i*25,490,.06,.15,i*.14)
 }else if(prior?.id==='bench'||r.failed&&s.minute<1201){
  for(let i=0;i<3;i++)tone(effects,180,48,.17,.28,i*.21)
  if(r.failed&&s.radio)broadcast(broke,notice)
 }else if(s.event&&s.radio&&!r.fixed&&s.minute<901)broadcast(warning,notice)
 else if(prior?.kind==='sleep'||s.event){
  tone(effects,380,280,.14,1.6);tone(effects,570,420,.07,2)
 }else rustle(effects,1400,.18,.34)
}
