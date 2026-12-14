import * as T from 'three'
import { figure } from './figure.js'

const {smoothstep:ease,lerp:mix,clamp}=T.MathUtils
const half=Math.PI/2
const turn=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const arc=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const axis=new T.Vector3(0,1,0), local=new T.Vector3(), toe=new T.Vector3()
const roll=new T.Quaternion()
const target=new T.Vector3()

// Position is relative to the site's physical anchor. Radius brings the hand
// back to the near face on objects approachable from several sides.
const contacts={
  pump:[-.13,1.34,0,0],pantry:[-.035,1.21,0,0],sink:[-.12,1.38,-.48,0],
  tank:[0,1.83,0,.49],bench:[.16,1.38,-.2,0],radio:[.18,1.18,.15,0],
  power:[0,1.02,0,.43],plot:[0,.43,0,.64],crate:[0,.89,0,.18]
}
function siteTarget(scene,id,yaw){
  const key=id==='trade'?'radio':id
  const site=scene.userData.sites?.find(p=>p.id===key)
  if(!site)return null
  const [dx,y,dz,r]=contacts[key]??(key.startsWith('plot')?contacts.plot:contacts.crate)
  const lateral=id==='pump'?-.13:.04
  return target.set(site.x+dx-r*Math.sin(yaw)+lateral*Math.cos(yaw),y,
    site.z+dz-r*Math.cos(yaw)-lateral*Math.sin(yaw))
}

// The lens, its shadow camera and the target all travel with the right wrist.
function flashlight(grip){
  const emitter=new T.Mesh(new T.CircleGeometry(.053,24),
    new T.MeshStandardMaterial({color:0xadb9b4,emissive:0xe2f4ff,roughness:.15}))
  emitter.name='Torch glass'
  emitter.position.z=.175
  const rim=new T.Mesh(new T.CylinderGeometry(.059,.059,.012,24,1,true),emitter.material)
  rim.rotation.x=half
  rim.position.z=.173
  const spot=new T.SpotLight(0xe1efff,65,18,.29,.095,2)
  spot.name='Hand torch'
  spot.castShadow=true
  spot.shadow.mapSize.set(768,768)
  spot.shadow.camera.near=.06
  spot.shadow.normalBias=.012
  spot.shadow.bias=-.0005
  spot.position.set(0,0,.18)
  spot.target.position.z=5
  grip.add(emitter,rim,spot,spot.target)
  return intensity=>{
    emitter.material.emissiveIntensity=5*intensity
    spot.intensity=65*intensity
  }
}

// Stance anchors remain in world coordinates. During swing, the next landing
// is predicted half a stance ahead. A shorter duty cycle produces a flight
// phase when running. The stride accumulator measures actual displacement.
function stepFeet(rig,feet,dt,x,z,yaw,vx,vz){
  const {limbs}=rig
  const speed=Math.hypot(vx,vz),moving=speed>.05
  const run=ease(speed,1.6,3.3),sprint=ease(speed,3.3,5.3)
  const dx=x-feet.x,dz=z-feet.z,travel=Math.hypot(dx,dz)
  const stride=mix(1.32,1.96,run)+sprint*.51
  const stance=.62/stride
  const heading=moving?Math.atan2(vx,vz):yaw
  const direction=Math.cos(heading-yaw)
  const reset=!Number.isFinite(travel)||travel>.75||dt===0
  if(!reset&&moving)feet.phase=(feet.phase+travel/stride)%1
  feet.x=x;feet.z=z
  feet.gait=T.MathUtils.damp(feet.gait,moving?1:0,16,dt)
  const strideWave=Math.cos(4*Math.PI*(feet.phase-stance/2))
  let height=.901-feet.gait*(.025+.042*run+.011*sprint)*(strideWave*.5+.5)
  for(const leg of limbs){
    const {side,anchor}=leg
    const u=(feet.phase+(side>0?.5:0))%1
    const swing=clamp((u-stance)/(1-stance),0,1)
    const lift=Math.sin(swing*Math.PI)
    const lateral=side*(.10+.016*Math.sin(swing*Math.PI))
    const neutralX=x+lateral*Math.cos(yaw),neutralZ=z-lateral*Math.sin(yaw)
    const advance=.31+(1-swing)*(1-stance)*stride*.40
    if(reset||!feet.moving&&moving){
      const offset=moving?(u<stance?.31-u*stride:-.31*Math.cos(Math.PI*swing)):0
      anchor.set(neutralX+offset*Math.sin(heading),0,neutralZ+offset*Math.cos(heading))
    }else if(!moving){
      anchor.lerp(toe.set(neutralX,0,neutralZ),1-Math.exp(-dt*18))
    }else if(swing>0||leg.swing>0){
      const reached=swing===0||leg.swing>swing
      const move=reached?1:1-(1-swing)/(1-leg.swing)
      const ahead=reached?.31-u*stride:advance
      anchor.lerp(toe.set(neutralX+ahead*Math.sin(heading),0,neutralZ+ahead*Math.cos(heading)),move)
    }
    leg.swing=swing
    leg.swingArm=Math.cos((u-stance/2+.25)*Math.PI*2)*feet.gait*direction
    // Positive Y lifts the ankle. A toe-down heel kick follows takeoff.
    anchor.y=.114+lift*(.095+run*.14+sprint*.086)*feet.gait
    leg.tilt=(.18+.65*run+.25*sprint)*lift*feet.gait*(1-swing)*direction
    const away=Math.hypot(anchor.x-neutralX,anchor.z-neutralZ)
    height=Math.min(height,anchor.y+Math.sqrt(Math.max(.42,.796**2-away**2)))
  }
  feet.moving=moving
  return {height,run,sprint,gait:feet.gait,wave:Math.sin(feet.phase*Math.PI*2)}
}

// Solve the two equal-length leg segments in the plane of the ankle.
function legPose(leg,hip,floor,sit,bed,lying,fall){
  const {thigh,shin,foot,anchor,side}=leg
  local.copy(anchor)
  local.y+=floor
  local.sub(hip.position).applyAxisAngle(axis,-hip.rotation.y).sub(thigh.position)
  const bend=Math.acos(clamp(local.length()/.798,0,1))
  const z=Math.atan2(local.x,Math.max(.01,-local.y))
  const x=-Math.atan2(local.z,Math.hypot(local.x,local.y))-bend
  const resting=sit+bed
  const bent=side<0?lying:0
  let upper=mix(x,-1.28+1.15*lying+.217*sit-.43*bent,resting)
  let knee=mix(2*bend,1.31-1.07*lying-.217*sit+.79*bent,resting)
  const spread=mix(z,side*.049-.13*bent,resting)
  upper=mix(upper,-.44+side*.18,fall)
  knee=mix(knee,.55-side*.25,fall)
  thigh.rotation.set(upper,0,mix(spread,side*.14,fall),'ZXY')
  shin.rotation.x=knee
  foot.quaternion.multiplyQuaternions(thigh.quaternion,shin.quaternion).invert()
  foot.rotateX(mix(leg.tilt,.32,Math.max(lying,fall)))
  foot.rotateY(-side*(.075+lying*.22+fall*.35))
}

// Shoulder and elbow share a target in coat space. Opposite bend to knees.
function reach(armature,x,y,z){
  const {arm,elbow,hand}=armature
  const length=clamp(Math.hypot(x,y,z),.018,.6139)
  const bend=Math.acos(clamp((.301**2+length**2-.313**2)/(.602*length),-1,1))
  // Rotate the bend plane about Y, aiming along the forearm.
  const yaw=Math.atan2(x,Math.max(.025,z))
  const planar=z>=0?Math.hypot(x,z):z
  const pitch=-Math.atan2(planar,-y)+bend
  arm.rotation.set(pitch,z>=0?yaw:0,z<0?x*1.67:0,'YXZ')
  elbow.rotation.x=-Math.acos(clamp((length**2-.301**2-.313**2)/(2*.301*.313),-1,1))
  hand.quaternion.multiplyQuaternions(arm.quaternion,elbow.quaternion).invert()
}

function animate(rig,hollow){
  const {hip,coat,head,eyes,limbs,bag,props,grip}=rig
  const torch=grip?flashlight(grip):null
  const feet={phase:0,gait:0}
  let clock=0,facing,power=1
  return (state,dt,vx,vz,floor,opponent)=>{
    clock+=dt
    const r=hollow?state:state.run
    const action=r.action
    const kind=action?.kind,t=action?.t??0,duration=action?.duration??1
    const bed=kind==='sleep'?arc(t,0,1.85,duration-1.85,duration):0
    const lying=kind==='sleep'?arc(t,.74,1.85,duration-1.85,duration-.74):0
    const sit=kind==='sit'?arc(t,0,.8,duration-.8,duration):0
    const sitting=bed+sit
    const pick=kind==='pickup'?arc(t,0,.6,.79,duration):0
    const interact=kind==='interact'?arc(t,0,.55,.99,duration):0
    const drink=kind==='drink'?arc(t,.05,.75,1.19,1.83):0
    const eat=kind==='eat'?arc(t,.05,.62,1.06,1.69):0
    const hit=hollow?r.hit>0?arc(.5-r.hit+.04,0,.11,.12,.54):0:
      kind==='stagger'?arc(t+.04,0,.15,.22,duration+.04):0
    const down=hollow?r.hp<=0?r.down:0:r.dead?t:0
    const fall=ease(down,.12,1.39)
    const swing=hollow?r.attack:kind==='attack'?t:-1
    const wind=arc(swing,0,.20,.24,.38)
    const push=arc(swing,.235,.4,.46,.85)
    const {x,z}=state
    facing=facing===undefined||!dt?r.yaw:turn(facing,r.yaw,1-Math.exp(-dt*(kind==='attack'?21:14)))
    const yaw=turn(turn(facing,0,bed),half,sit)
    const touch=pick+interact
    const mark=touch?siteTarget(hip.parent,action.id,yaw):null
    const low=mark?clamp((1.35-mark.y)/.91,0,1)*touch:0
    const high=mark?ease(mark.y,1.44,1.8)*touch:0
    // Step to the work surface or put weight onto the leading leg on impact.
    const gap=opponent?Math.hypot(opponent.x-x,opponent.z-z):0
    const advance=mark?clamp(Math.hypot(mark.x-x,mark.z-z)-.70,0,1.7)*touch:
      push*clamp(gap-1.03,0,.67)
    const transfer=kind==='sleep'?arc(t,0,.78,duration-.78,duration):
      kind==='sit'?arc(t,0,.45,duration-.45,duration):0
    const walkX=mix(x+advance*Math.sin(yaw),bed?3.24:-3.94,transfer)
    const walkZ=mix(z+advance*Math.cos(yaw),bed?-1.20:2.43,transfer)
    if((transfer||touch||push)&&dt>0&&Number.isFinite(feet.x)){
      vx=(walkX-feet.x)/dt;vz=(walkZ-feet.z)/dt
    }
    const {height,run,sprint,gait,wave}=stepFeet(rig,feet,dt,walkX,walkZ,yaw,vx,vz)
    const breath=mix(Math.sin(clock*2.32),Math.sin(clock*1.17),lying)*(1-fall)
    const still=1-Math.max(sitting,gait,fall)
    const shift=.024*Math.sin(clock*1.42)*still
    const waist=height-.252*low-.086*hit-.045*wind-.051*push
    const settle=ease(bed,.30,1)
    hip.position.set(mix(mix(walkX+shift*Math.cos(yaw),3.24,settle),-4.39,sit),
      mix(mix(mix(floor+waist,1.041,settle),.863,sit),floor+.173,fall),
      mix(mix(walkZ-shift*Math.sin(yaw),-2.851,settle),2.43,sit))
    hip.rotation.set(-half*lying+half*fall,yaw,0,'YXZ')
    const sway=.113*wave*gait
    const lean=.065*gait+.147*run+.106*sprint+.32*touch+.53*low-.27*high
      +.34*push-.14*wind-.37*hit-.12*drink+.013*breath
    coat.rotation.set(mix(hollow?.36+lean:lean,.013*breath,Math.max(lying,fall)),
      sway+.37*wind-.46*push-.29*interact-.22*pick+.28*hit,
      -.049*wave*gait-.35*hit-.18*fall)
    coat.position.set(0,.006*breath,.008*breath+.094*push-.066*hit)
    coat.scale.z=1+.033*breath
    head.rotation.set(.12*lying-.21*lean-.17*drink+.16*pick-.28*hit,
      .131*Math.sin(clock*.92)*still-sway*.69+.51*lying,-.065*breath+.29*hit)
    eyes.scale.y=mix(1,.055,Math.max(lying,fall,arc(clock%5.3,3.3,3.36,3.39,3.51)))
    for(const leg of limbs){
      legPose(leg,hip,floor,sit,settle,lying,fall)
      const {side,swingArm}=leg
      const holding=!hollow&&side>0&&!!r.carry
      const lamp=!hollow&&side<0&&r.lamp
      const punch=hollow||side>0?push:0
      let ax=.062*side,ay=-.573+.052*run,az=.096-swingArm*(.232+.118*run)
      if(hollow){
        ax=.159*side;ay=-.261+.062*wave*side;az=.371-.061*swingArm
      }else if(lamp){
        ax=-.125-.042*run;ay=-.081+.021*wave*gait;az=.433+.024*swingArm
      }else if(holding){
        ax=.107;ay=-.222+.033*swingArm;az=.344
      }
      if(side>0){
        const taking=drink+eat
        const can=r.canister&&drink
        ax=mix(ax,can?-.268:-.163,taking)
        ay=mix(ay,can?.304:.201*drink+.168*eat,taking)
        az=mix(az,can?.403:.301*drink+.265*eat,taking)
        if(mark){
          const goal=coat.worldToLocal(mark).sub(leg.arm.position)
          ax=mix(ax,goal.x,touch)
          ay=mix(ay,goal.y,touch)
          az=mix(az,goal.z+.056*Math.sin(t*14)*interact,touch)
        }else{
          ax=mix(ax,-.068,touch)
          ay=mix(ay,-.185,touch)
          az=mix(az,.289,touch)
        }
      }
      ax=mix(mix(ax,.16*side,wind),.027*side,punch)
      ay=mix(mix(ay,-.155,wind),.031,punch)
      az=mix(mix(az,.136,wind),.607,punch)
      ax=mix(ax,.128*side,Math.max(sitting,fall))
      ay=mix(ay,-.506-.069*lying,Math.max(sitting,fall))
      az=mix(az,.299-.24*lying-.23*fall,Math.max(sitting,fall))
      if(side>0&&!holding){
        ax=mix(ax,-.156,lying)
        ay=mix(ay,-.308,lying)
        az=mix(az,.224,lying)
      }
      reach(leg,ax,ay,az)
    }
    if(!hollow){
      // The wrist compensates torso lean. A little lateral sway remains while running.
      roll.copy(coat.quaternion).invert()
      grip.quaternion.copy(roll)
      grip.rotateX(.198+.017*breath+.036*gait*wave+.39*pick+.46*sit+.96*interact+(r.lamp?0:.86))
      grip.rotateY(.041-.025*wave*gait)
      // Auto-range the beam at arm's length to preserve the dial and label detail.
      const close=hip.parent.userData.sites?.some(p=>Math.hypot(p.x-x,p.z-z)<1.8)
      power=T.MathUtils.damp(power,close?.115:1,8,dt)
      torch(r.lamp?power*(1-Math.max(fall,bed)):0)
      const carried=r.canister||action?.id==='tank'&&t<1.15?'jug':r.carry
      for(const [item,object] of Object.entries(props))object.visible=carried===item
      props.water.rotation.x=-1.71*drink-.46*run
      props.food.rotation.x=-1.21*eat
      props.jug.rotation.x=-1.72*drink-1.89*(action?.id==='tank'?interact:0)
      bag.position.set(-.815*lying,.305,-.207+.214*lying)
      bag.rotation.z=lying*.47
    }
  }
}

export function person(scene){
  const player=figure(scene),enemy=figure(scene,true)
  const pose=animate(player,false),pursue=animate(enemy,true)
  return (s,dt,vx,vz,floor)=>{
    const f=s.run.foe
    pose(s,dt,vx,vz,floor,f?.hp>0||f?.hit>0?f:null)
    enemy.hip.visible=!!f&&(f.active||f.hp<=0)
    if(enemy.hip.visible){
      const pad=Math.abs(f.x-10)<6&&Math.abs(f.z-24)<5
      pursue(f,dt,Math.sin(f.yaw)*f.speed,Math.cos(f.yaw)*f.speed,pad?.055:0,s)
    }
  }
}
