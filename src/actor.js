import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {tuning} from './config/tuning.ts'

// Shared rounded cross sections, merged once per animated joint.
const form=new T.SphereGeometry(.5,12,10).toNonIndexed()
const sleeve=form.clone(),verts=sleeve.attributes.position
for(let i=0;i<verts.count;i++){
 const y=verts.getY(i)*2
 const radius=(1+.09*y)*Math.pow(Math.max(.001,1-y*y),-.27)
 verts.setXYZ(i,verts.getX(i)*radius,.5*Math.sign(y)*Math.pow(Math.abs(y),.78),verts.getZ(i)*radius)
}
sleeve.computeVertexNormals()
const block=new RoundedBoxGeometry(1,1,1,2,.16)
const equipment=new Set(['bundle','paper','can','bandage'])
const cloth=new T.MeshLambertMaterial({vertexColors:true})
const coal='#1D1D1D',umber='#27201B',clay='#685D4E',ash='#706457',linen='#B0A08D',
  alder='#3A372A',moss='#413C26',milk='#CCC0B0',amber='#EA9A36',sienna='#AB5E22'
const {lerp:mix,smoothstep:ease}=T.MathUtils
const humanScale=1.075,legLength=.36
export const strideLength=run=>run?2.13:1.61
const tau=Math.PI*2,half=Math.PI/2

function joint(parent,name,x=0,y=0,z=0){
  const g=new T.Group()
  g.name=name;g.position.set(x,y,z);parent.add(g)
  return g
}
function piece(g,color,x,y,z,w,h,d,rz=0,rx=0){
  const soft=['head','face','eyes','Pip','paw','tail','grip'].includes(g.name)
  const shape=(soft?form:equipment.has(g.name)||Math.min(w,h,d)<.05?block:sleeve).clone()
  shape.scale(w,h,d);shape.rotateX(rx);shape.rotateZ(rz);shape.translate(x,y,z)
  const tint=new T.Color(color),n=shape.attributes.position.count
  const shades=new T.BufferAttribute(new Float32Array(n*3),3)
  for(let i=0;i<n;i++)shades.setXYZ(i,tint.r,tint.g,tint.b)
  shape.setAttribute('color',shades)
  ;(g.userData.parts??=[]).push(shape)
}
function finish(g){
  for(const child of g.children)finish(child)
  const parts=g.userData.parts
  if(!parts)return
  const m=new T.Mesh(mergeGeometries(parts),cloth)
  m.castShadow=m.receiveShadow=true
  g.add(m);delete g.userData.parts
}

function pip(root){
  const belly=joint(root,'Pip'),head=joint(belly,'face',0,.082,.18)
  const tail=joint(belly,'tail',0,.052,-.183)
  const rust='#B96537',ginger='#DD9250',cream='#F4D5A5'
  piece(belly,rust,0,0,0,.21,.19,.4)
  piece(belly,cream,0,-.04,.128,.207,.13,.172)
  for(let i=0;i<3;i++)piece(belly,sienna,0,.062,-.147+i*.088,.218,.073,.043)
  piece(head,ginger,0,.012,0,.246,.183,.203)
  piece(head,cream,0,-.038,.09,.132,.079,.078)
  piece(head,umber,0,-.016,.136,.037,.026,.024)
  const eyes=joint(head,'eyes',0,.018,.109),legs=[]
  for(const side of [-1,1]){
    piece(head,rust,side*.081,.114,0,.073,.092,.067,-side*.14)
    piece(head,cream,side*.082,.119,.035,.035,.054,.014,-side*.14)
    piece(eyes,coal,side*.068,0,0,.03,.042,.017)
    for(const f of [-1,1]){
      const leg=joint(belly,'paw',side*.068,-.045,f*.135)
      piece(leg,ginger,0,-.057,0,.066,.136,.075)
      piece(leg,cream,0,-.128,.011,.075,.055,.097)
      legs.push({leg,phase:f*side})
    }
  }
  piece(tail,rust,0,.058,-.067,.064,.182,.068,0,-.7)
  piece(tail,ginger,0,.19,-.118,.061,.154,.063)
  piece(tail,cream,0,.266,-.117,.061,.064,.063)
  return (clip,t,p)=>{
    const walking=['walk','leave','run'].includes(clip),curl=['sleep','curl'].includes(clip)
    const phase=p*tau,breath=Math.sin(t*(curl?1.55:3))
    belly.position.y=(curl?.105:.201)+.006*breath+(walking?.013*Math.abs(Math.sin(phase)):0)
    belly.rotation.y=curl?.58:0
    head.position.set(curl?.107:0,curl?.004:.082,curl?.145:.18)
    head.rotation.set(clip==='visit'?-.36:curl?.18:.07*breath,curl?1.72:.28*Math.sin(t*1.33),.055*breath)
    eyes.scale.y=curl?.1:.98-.9*ease(Math.sin(t*2.1),.97,1)
    tail.rotation.set(curl?-1.6:-.23+.28*breath,curl?-1.54:0,.55*Math.sin(t*2.3))
    for(const {leg,phase:q} of legs)leg.rotation.x=curl?1.4:walking?q*.59*Math.cos(phase):0
  }
}

// Coat, neckwear, complexion, hair and trim identify residents in silhouette.
const colours={
  player:['#666637',amber,'#DCA677',umber,'#84824B'],
  ira:['#794A3A','#DDD0A3','#C48A64',linen,'#9C614B'],
  nell:['#435E56','#D5B890','#965A3B',umber,'#668278'],
  kit:['#576273','#B95631','#E1A271','#813D26','#7486A1'],
  hollow:['#333939',clay,'#838575',coal,'#49504D']
}
function wardrobe(root,name){
  const [fabric,accent,skin,hair,trim]=colours[name]
  const hollow=name==='hollow'
  const hip=joint(root,'pelvis'),body=joint(hip,'coat'),head=joint(body,'head',0,.523,0)
  const eyes=joint(head,'eyes',0,.163,.205),scarf=joint(body,'scarf',-.183,.428,-.159)
  head.scale.set(.48,.64,.55)
  piece(body,skin,0,.486,0,.16,.196,.16)
  piece(hip,umber,0,.019,0,.364,.154,.263)
  piece(body,fabric,0,.227,0,.414,.43,.293)
  piece(body,trim,0,.389,0,.439,.097,.309)
  piece(body,fabric,0,.057,0,.461,.17,.343)
  piece(body,alder,0,.085,.176,.452,.029,.013)
  piece(body,umber,0,.144,0,.449,.063,.34)
  piece(body,ash,0,.146,.175,.084,.048,.019)
  piece(body,clay,0,.272,.155,.027,.202,.019)
  for(const y of [.214,.295,.374])piece(body,linen,0,y,.171,.026,.026,.015)
  for(const side of [-1,1]){
    piece(body,alder,.135*side,.168,.165,.119,.126,.042)
    piece(body,trim,.135*side,.203,.186,.134,.043,.031)
    piece(body,clay,.162*side,.31,-.158,.039,.239,.032)
  }
  piece(body,accent,0,.447,0,.344,.114,.30)
  piece(body,accent,-.143,.389,.171,.096,.169,.073,-.125)
  piece(scarf,accent,0,-.122,0,.092,.275,.055,.1)
  piece(scarf,hollow?ash:sienna,.01,-.215,0,.099,.034,.059,.1)
  if(name==='player'){
    piece(body,'#694634',.03,.238,-.195,.314,.287,.134)
    piece(body,'#956944',.03,.303,-.262,.32,.114,.043)
    for(const x of [-.063,.123]){
      piece(body,umber,x,.237,-.286,.036,.231,.018)
      piece(body,linen,x,.233,-.299,.043,.04,.014)
    }
  }
  if(name==='nell'){
    piece(body,linen,0,.142,.205,.307,.406,.031)
    piece(body,milk,0,.085,.226,.236,.107,.016)
    piece(head,hair,0,.238,-.215,.264,.237,.214)
  }
  if(name==='ira'){
    piece(head,hair,0,.248,-.2,.231,.211,.158)
    piece(body,accent,0,.324,-.155,.461,.218,.056)
  }
  piece(head,skin,0,.173,.019,.384,.327,.346)
  piece(head,skin,0,.067,.023,.321,.135,.31)
  piece(head,skin,0,.117,.206,.063,.058,.057)
  piece(head,hollow?coal:'#824B36',0,.067,.18,.081,.017,.017)
  piece(head,hair,0,.203,-.114,.427,.339,.192)
  piece(head,hair,0,.335,-.01,.452,.126,.433)
  for(const side of [-1,1]){
    piece(head,skin,side*.198,.147,.013,.043,.103,.087)
    piece(head,hair,side*.179,.245,.069,.063,.131,.19)
    piece(head,hair,side*.084,.223,.197,.069,.022,.025,side*.11)
    piece(eyes,hollow?'#E1DCC5':coal,side*.088,0,0,.044,.061,.021)
    if(name==='ira')piece(eyes,ash,side*.085,0,.007,.113,.013,.023)
    if(name==='nell')piece(head,amber,side*.202,.089,.048,.034,.046,.027)
  }
  piece(head,hair,-.117,.284,.188,.15,.083,.061,-.16)
  piece(head,hair,.124,.367,-.03,.181,.104,.309,-.05)
  if(name==='player'){
    piece(head,alder,0,.319,-.012,.48,.236,.465)
    piece(head,moss,0,.259,.197,.46,.046,.305)
    for(const side of [-1,1])piece(body,umber,side*.136,.364,.12,.052,.24,.054,side*.13)
  }
  if(name==='kit'){
    piece(head,accent,0,.37,-.025,.471,.144,.446)
    piece(head,accent,0,.303,.208,.435,.034,.147)
  }
  if(hollow){
    piece(head,alder,0,.362,-.062,.461,.151,.446)
    for(let i=0;i<5;i++)piece(body,alder,(i-2)*.084,-.059,-.16,.08,.195+i%3*.062,.073,(i-2)*.069)
  }
  const limbs=[-1,1].map(side=>{
    const thigh=joint(hip,'thigh',side*.096,0,0),shin=joint(thigh,'shin',0,-legLength,0)
    const foot=joint(shin,'boot',0,-legLength,0)


    piece(thigh,hollow?alder:'#414247',0,-.16,0,.178,.46,.194)
    piece(shin,moss,0,-.09,0,.16,.314,.182)
    piece(shin,clay,0,-.239,0,.173,.094,.214)
    piece(shin,umber,0,-.313,0,.175,.176,.213)
    piece(foot,'#503829',0,-.024,.049,.184,.104,.308)
    piece(foot,coal,0,-.078,.05,.193,.044,.316)
    const arm=joint(body,'sleeve',side*.236,.368,0),elbow=joint(arm,'cuff',0,-.236,0)
    const hand=joint(elbow,'grip',0,-.222,0)
    arm.scale.set(.89,1.17,.87)
    piece(arm,fabric,0,-.085,0,.157,.353,.184)
    piece(arm,trim,0,.018,0,.16,.069,.222)
    piece(elbow,fabric,0,-.069,0,.152,.314,.178)
    piece(elbow,trim,0,-.156,0,.157,.057,.205)
    piece(hand,hollow?skin:'#AE7754',0,0,0,.134,.131,.151)
    piece(hand,skin,-side*.058,.005,.047,.049,.084,.068)
    return {side,thigh,shin,foot,arm,elbow,hand}
  })
  return {hip,body,head,eyes,limbs,scarf}
}

function handProps(hand){
  const jug=joint(hand,'can',-.046,0,.09)
  piece(jug,'#477984',0,-.054,0,.189,.258,.144)
  piece(jug,linen,0,-.054,0,.197,.075,.15)
  piece(jug,ash,0,.102,0,.089,.063,.085)
  const meal=joint(hand,'food',-.034,0,.067)
  piece(meal,sienna,0,0,0,.142,.132,.139)
  piece(meal,milk,0,.062,0,.145,.031,.142)
  const crate=joint(hand,'bundle',-.06,-.013,.071)
  piece(crate,clay,0,0,0,.264,.208,.206)
  piece(crate,linen,0,0,0,.044,.213,.216)
  const paper=joint(hand,'paper',-.043,.038,.05)
  piece(paper,milk,0,0,0,.261,.197,.024)
  for(const y of [-.028,.016,.06])piece(paper,clay,0,y,-.015,.176,.011,.009)
  const wrap=joint(hand,'bandage',-.037,0,.047)
  piece(wrap,milk,0,0,0,.114,.079,.1)
  const stone=joint(hand,'stone',0,0,.073)
  piece(stone,ash,0,0,0,.104,.095,.086)
  return {jug,meal,crate,paper,wrap,stone}
}

const walking=new Set(['walk','run','carry','limp','approach','retreat','inside','leave','climb'])
function animateHuman(rig,name){
  const {hip,body,head,eyes,limbs,scarf}=rig
  const props=handProps(limbs[1].hand),hollow=name==='hollow'
  return (clip,t,p,carry)=>{
    const arc=(a,b,c,d)=>ease(p,a,b)*(1-ease(p,c,d))
    const step=walking.has(clip),running=clip==='run'||clip==='retreat'
    const phase=p*tau,wave=Math.sin(phase),climb=clip==='climb'
    const down=clip==='die'||clip==='down'?ease(p,.14,.97):0
    const lie=clip==='sleep'?1:clip==='lie_down'?ease(p,.15,.92):clip==='wake'?1-ease(p,.09,.91):0
    const sit=clip==='sit'?ease(p,.04,.91):clip==='stand'?1-ease(p,.09,.96):0
    const seat=Math.max(sit,lie,down)
    const pain=clip==='hurt'||clip==='stagger'?arc(0,.18,.26,1):0
    const chill=clip==='shiver'?Math.sin(phase*5):0
    const work=clip==='work'?arc(0,.16,.86,1):0
    const reach=clip==='take'||clip==='place'?arc(0,.47,.62,1):0
    const drink=clip==='drink'?arc(.06,.38,.67,.95):0
    const eat=clip==='eat'?arc(.06,.31,.7,.96):0
    const read=clip==='read'?arc(0,.18,.82,1):0
    const pour=clip==='pour'?arc(.02,.32,.69,.98):0
    const wrap=clip==='bandage'?arc(.01,.27,.77,.97):0
    const guard=clip==='block'||clip==='shiver'?arc(0,.2,.7,1):0
    const hit=clip==='attack'||clip==='shove'||clip==='throw'||clip==='windup'
    const prep=hit?arc(0,.24,.29,.46):0
    const extend=hit?arc(.27,.47,.52,.98):0
    const breath=Math.sin(t*(lie?1.57:3.14))*(1-down)
    const holding=clip==='carry'||!!carry
    const bob=step?(running?.073:.041)*Math.max(0,Math.cos(phase*2)):0
    const limp=clip==='limp'?.105*Math.max(0,wave):0
    const height=.787-Math.abs(bob)-limp-.24*reach-.056*work-.093*pain-.076*extend
    hip.position.set(.012*breath*(1-seat)+.014*chill,
      mix(mix(height,.112,sit),.204,Math.max(down,lie)),
      -.055*sit+.111*extend+.07*reach)
    hip.rotation.set((down-lie)*half,0,.15*limp)
    const sway=step?.165*wave:0
    body.position.set(0,.005*breath,.008*breath)
    body.rotation.set((hollow?.3:0)+.024*breath+(running?.265:step?.102:0)
      +.654*reach+.235*work+.28*extend-.24*prep-.146*drink-.29*pain-.105*sit,
      sway+.42*prep-.48*extend+.143*work*wave-.14*read,
      -.055*wave*Number(step)+.34*pain+limp+.059*chill)
    head.rotation.set(-body.rotation.x*.51+.21*read+.23*reach-.24*drink+.085*eat*wave,
      .148*Math.sin(t*1.4)-sway+.52*lie,.39*pain+.12*down)
    eyes.scale.y=mix(1,.12,Math.max(down,lie,ease(Math.sin(t*2),.97,1)))
    scarf.rotation.x=.17+.07*breath+(step?.33+.22*wave:0)
    for(const {side,thigh,shin,foot,arm,elbow,hand} of limbs){
      // Plant the sole through the first half of each travelled stride.
      const u=(p+(side>0?.5:0))%1
      const lift=step&&u>.5?Math.sin((u-.5)*tau):0
      const z=step?(strideLength(running)/(4*humanScale*tuning.coatWidthFactor))*(u<.5?1-4*u:-Math.cos((u-.5)*tau)):0
      const drop=height-.1-(step?.103*Math.pow(Math.abs(z)/.55,2):0)-lift*(climb?.269:running?.19:.115)
      const bend=Math.acos(Math.min(1,Math.hypot(z,drop)/(2*legLength)))
      const stride=step?side*Math.cos(phase):0
      thigh.rotation.x=mix(-Math.atan2(z,drop)-bend,-1.43,sit)
      shin.rotation.x=mix(2*bend,1.49,sit)
      thigh.rotation.x=mix(thigh.rotation.x,side<0?-.48:-.16,Math.max(lie,down))
      shin.rotation.x=mix(shin.rotation.x,side<0?.86:.31,Math.max(lie,down))
      thigh.rotation.z=side*(.023+.123*down)
      foot.rotation.x=-thigh.rotation.x-shin.rotation.x+lift*.49+.33*lie
      foot.rotation.y=-.075*side
      let upper=.063+stride*(running?.85:.68),lower=-.18-(running?.46:0)
      let spread=side*.086,twist=0
      if(hollow){upper-=.71;lower-=.23;spread+=side*.09}
      if(holding){upper=-.72+.09*stride;lower=-.91;twist=-side*.39}
      if(climb){upper=-1.69+stride*.76;lower=-.5}
      if(clip==='visit'&&side>0){upper=-1.45;lower=-1.29;spread=.44+.32*wave}
      if(side>0||clip==='shove'||hollow){
        upper+=prep*.85-extend*1.56
        lower-=prep*.9
        twist-=side*.32*extend
        if(clip==='throw'){upper-=3.27*prep;spread+=.66*prep}
      }else upper+=.62*extend-.55*prep
      upper=mix(upper,-.23,sit)
      lower=mix(lower,-1.01,sit)
      upper=mix(upper,-.15,Math.max(lie,down))
      lower=mix(lower,side>0?-1.31:-.12,lie)
      spread+=side*(.46*pain+.26*down)
      if(clip==='work'){
        upper=mix(upper,-.64+.36*Math.sin(phase*3)*side,work)
        lower=mix(lower,-.61-.38*Math.sin(phase*3)*side,work)
      }
      if(side>0){
        const mouth=drink+eat
        upper=mix(upper,-1.04+.086*wave*eat,mouth)
        lower=mix(lower,-1.72,mouth)
        twist=mix(twist,-.77,mouth)
        upper=mix(upper,-.52,reach)
        lower=mix(lower,-.34,reach)
        upper=mix(upper,-1.02,pour)
        lower=mix(lower,-.63,pour)
      }
      const across=guard+wrap+read
      upper=mix(upper,-.615+.16*wrap*Math.cos(phase*3),across)
      lower=mix(lower,-1.51-.71*guard,across)
      twist=mix(twist,-side*(.48+.17*guard),across)
      arm.rotation.set(upper,twist,spread,'YXZ')
      elbow.rotation.x=lower
      hand.quaternion.multiplyQuaternions(arm.quaternion,elbow.quaternion).invert()
    }
    const object=clip==='drink'||clip==='pour'||/water|can|jug|bottle|bucket/.test(carry)?'jug':
      clip==='eat'||/food|ration|loaf/.test(carry)?'meal':clip==='read'?'paper':
      clip==='bandage'?'wrap':clip==='throw'&&p<.48?'stone':
      clip==='take'&&p>.5||clip==='place'&&p<.53||holding?'crate':''
    for(const [id,o] of Object.entries(props))o.visible=id===object
    props.jug.rotation.x=1.98*pour-1.58*drink
    props.paper.rotation.x=-.51
    props.meal.scale.setScalar(clip==='eat'?1-.97*ease(p,.29,.83):1)
  }
}

export function actor(name='player'){
  const root=new T.Group()
  root.name=name
  if(name!=='pip')root.scale.set(tuning.coatWidthFactor,1,tuning.coatWidthFactor).multiplyScalar(humanScale)
  const animate=name==='pip'?pip(root):animateHuman(wardrobe(root,name),name)
  finish(root)
  // Blend only changes of locomotion state. Within a stride the analytic
  // ankle placement must follow distance without a low-pass delay.
  const joints=[]
  if(name==='player')root.traverse(o=>{
    if(o.isGroup&&o!==root)joints.push({o,q:o.quaternion.clone(),v:o.position.clone()})
  })
  let previous='',since=0
  root.userData.pose=(clip='idle',seconds=0,progress,carry='',dt=0)=>{
    const changed=clip!==previous
    if(changed){
      since=dt&&(walking.has(previous)||walking.has(clip))?.112:0
      if(since)for(const {o,q,v} of joints){q.copy(o.quaternion);v.copy(o.position)}
    }
    previous=clip
    const [frames,fps]=tuning.art.animation[clip]??[8,8]
    animate(clip,seconds,progress??(seconds*fps/frames)%1,carry)
    if(since>0){
      since=dt?Math.max(0,since-dt):0
      const weight=ease(since,0,.112)
      for(const {o,q,v} of joints){o.quaternion.slerp(q,weight);o.position.lerp(v,weight)}
    }
  }
  root.userData.pose()
  return root
}
