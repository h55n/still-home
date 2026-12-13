import * as T from 'three'
import { group, box, ball, cyl, batch, shade } from './kit.js'

// The walker faces local +Z. Segment lengths and pivot heights are in metres.
export function person(scene) {
  const root=group(scene), pelvis=group(root), coat=group(pelvis), head=group(coat)
  root.scale.setScalar(.92)
  const mustard='#bd853a', canvas='#d39c48', ochre='#99602f', belt='#573321',
    trouser='#39434a', boot='#382b25', sole='#252224', hair='#46302a',
    skin='#c48965', skinLight='#d69d78', scarf='#8f392f', brass='#b09566'
  shade(root,0,.018,0,1.44,1.2)
  shade(root,0,.019,0,.76,.56)
  pelvis.position.y=.835
  ball(pelvis,0,.021,0,.19,.123,.132,trouser)
  cyl(coat,0,.283,0,.18,.215,.53,mustard,16).scale.z*=.76
  ball(coat,0,.529,0,.243,.104,.144,canvas)
  cyl(coat,0,.037,0,.215,.22,.068,ochre,16).scale.z*=.75
  box(coat,0,.296,.151,.024,.528,.027,ochre)
  box(coat,.039,.482,.143,.022,.089,.027,brass)
  for(const side of [-1,1]){
    box(coat,side*.117,.16,.122,.112,.119,.047,ochre,side*.4)
    box(coat,side*.117,.207,.129,.12,.036,.047,canvas,side*.4)
  }
  // Collapsed hood, scarf and leather day pack
  ball(coat,0,.472,-.149,.199,.162,.111,ochre)
  ball(coat,0,.557,-.132,.208,.104,.122,canvas)
  cyl(coat,0,.605,0,.149,.176,.099,scarf)
  box(coat,-.072,.506,.144,.074,.214,.033,scarf,0,-.225)
  box(coat,0,.314,-.187,.324,.372,.186,belt)
  box(coat,0,.327,-.214,.298,.316,.17,'#805238')
  box(coat,0,.41,-.303,.322,.124,.051,'#966442')
  for(const side of [-1,1]){
    box(coat,side*.092,.304,-.327,.032,.31,.026,belt)
    box(coat,side*.092,.35,-.344,.046,.044,.014,brass)
    box(coat,side*.164,.448,.086,.046,.302,.051,belt,0,side*.15)
  }
  head.position.y=.64
  ball(head,0,.109,.016,.124,.155,.131,skin)
  ball(head,0,.078,.059,.106,.11,.102,skinLight)
  ball(head,0,.083,.157,.024,.028,.023,skin)
  ball(head,0,.155,-.032,.139,.148,.137,hair)
  for(const side of [-1,1]){
    ball(head,side*.048,.109,.149,.012,.01,.01,hair)
    ball(head,side*.12,.083,.012,.021,.035,.024,skin)
    ball(head,side*.108,.132,.058,.02,.057,.029,hair)
  }
  ball(head,0,.228,-.012,.147,.119,.158,'#48564f')
  cyl(head,0,.186,-.007,.15,.154,.072,'#35423f',16)
  ball(head,0,.346,-.018,.033,.018,.031,'#334039')

  const limbs=[-1,1].map(side=>{
    const thigh=group(pelvis),shin=group(thigh),foot=group(shin)
    thigh.position.set(side*.091,.003,0)
    shin.position.y=-.367
    foot.position.y=-.357
    cyl(thigh,0,-.161,0,.095,.072,.364,trouser)
    box(thigh,side*.078,-.19,.004,.039,.132,.132,'#465054')
    ball(shin,0,0,0,.071,.086,.083,trouser)
    cyl(shin,0,-.133,0,.075,.062,.272,trouser)
    cyl(shin,0,-.269,0,.078,.069,.174,boot)
    cyl(shin,0,-.195,0,.085,.085,.046,belt)
    ball(foot,0,-.029,.041,.083,.077,.144,boot)
    box(foot,0,-.089,.043,.156,.042,.257,sole)
    const arm=group(coat),elbow=group(arm)
    arm.position.set(side*.212,.511,.003)
    arm.rotation.z=side*.091
    ball(arm,0,-.033,0,.097,.112,.104,canvas)
    cyl(arm,0,-.16,0,.095,.071,.278,mustard)
    elbow.position.y=-.301
    ball(elbow,0,0,0,.076,.085,.076,ochre)
    cyl(elbow,0,-.127,0,.08,.061,.26,mustard)
    cyl(elbow,0,-.236,0,.066,.067,.058,ochre)
    ball(elbow,0,-.313,0,.058,.084,.063,belt)
    // Isolate joint boundaries while batching rigid parts.
    for(const part of [foot,shin,thigh,elbow,arm]){
      batch(part)
      part.userData.dynamic=true
    }
    return {side,thigh,shin,foot,arm,elbow}
  })
  for(const part of [head,coat,pelvis]){batch(part);part.userData.dynamic=true}
  let phase=0,elapsed=0,gait=0,facing=.65
  // Cached static shadow maps must not retain the moving walker. SSAO and the foot shadows follow the gait.
  root.traverse(o=>{o.castShadow=false;o.layers.set(1)})
  return (s,dt,vx,vz,floor)=>{
    root.position.set(s.x,floor,s.z)
    const speed=Math.hypot(vx,vz)
    if(speed>.05)facing=Math.atan2(vx,vz)
    const yaw=facing-root.rotation.y
    root.rotation.y+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-dt*17))
    elapsed+=dt
    gait=T.MathUtils.damp(gait,Math.min(1.3,speed/2),14,dt)
    phase+=dt*(5+speed*1.72)
    const breath=Math.sin(elapsed*2.22)
    pelvis.position.y=.836-.045*gait*Math.cos(phase)**2
    pelvis.rotation.y=Math.cos(phase)*.105*gait
    coat.rotation.y=-pelvis.rotation.y*1.8
    coat.rotation.x=.098*gait+.014*breath
    coat.position.y=breath*.007
    head.rotation.x=-coat.rotation.x*.71
    head.rotation.y=.116*Math.sin(elapsed*1.14)/(1+gait*4)
    for(const {side,thigh,shin,foot,arm,elbow} of limbs){
      const swing=side*Math.cos(phase)*gait
      const lift=Math.max(0,-side*Math.sin(phase))*gait
      thigh.rotation.x=-swing*.45-lift*.38
      shin.rotation.x=lift*.81
      foot.rotation.x=-thigh.rotation.x-shin.rotation.x+lift*.16
      arm.rotation.x=swing*.421+.082
      elbow.rotation.x=-.193-.37*gait+.023*breath
    }
  }
}
