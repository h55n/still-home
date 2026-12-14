import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { group, box, ball, cyl } from './kit.js'

// Bake the sewing, buckles and trim once. Every moving joint retains its own pivot.
function tailor(joint) {
  const pieces=joint.children.filter(o=>o.isMesh)
  for(const child of joint.children)if(child.isGroup)tailor(child)
  if(!pieces.length)return
  const fabric=pieces[0].material.clone()
  fabric.color.set(0xffffff)
  fabric.vertexColors=true
  const parts=pieces.map(piece=>{
    piece.updateMatrix()
    const geo=piece.geometry.clone().applyMatrix4(piece.matrix)
    const color=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3)
    const {r,g,b}=piece.material.color
    for(let i=0;i<color.count;i++)color.setXYZ(i,r,g,b)
    geo.setAttribute('color',color)
    piece.removeFromParent()
    return geo
  })
  const solid=new T.Mesh(mergeGeometries(parts),fabric)
  solid.castShadow=solid.receiveShadow=true
  joint.add(solid)
}

const leather='#49332a',brass='#b28d5e',wool='#43504d',seam='#57412d',dark='#222629'
function pack(coat){
  const bag=group(coat)
  bag.position.set(0,.305,-.207)
  box(bag,0,0,0,.309,.395,.157,leather)
  box(bag,0,.006,-.054,.288,.347,.116,'#735139')
  box(bag,0,-.065,-.119,.273,.176,.074,'#735139')
  box(bag,0,.098,-.121,.314,.118,.05,'#966b4a',0,0,-.08)
  box(bag,0,.04,-.148,.306,.012,.009,brass)
  for(const side of [-1,1]){
    box(bag,side*.097,.006,-.163,.028,.306,.019,leather)
    box(bag,side*.097,.008,-.174,.041,.041,.008,brass)
    box(bag,side*.097,.008,-.179,.024,.028,.006,leather)
    box(bag,side*.173,.145,.277,.049,.306,.049,leather,0,side*.15)
    box(bag,side*.165,.218,.176,.044,.026,.248,leather,0,0,.04)
    box(bag,side*.16,-.081,-.032,.063,.152,.12,seam)
    box(bag,side*.16,-.019,-.042,.07,.043,.126,'#946346')
  }
  cyl(bag,0,-.196,-.066,.068,.068,.373,wool,16).rotation.z=Math.PI/2
  for(const x of [-.128,.128])
    cyl(bag,x,-.196,-.066,.072,.072,.028,leather,16).rotation.z=Math.PI/2
  return bag
}

function supplies(hand){
  const water=group(hand),food=group(hand),part=group(hand),jug=group(hand)
  for(const object of [water,food,part])object.position.set(-.052,0,.013)
  cyl(water,0,-.022,0,.072,.068,.225,'#397585',20)
  cyl(water,0,.108,0,.031,.072,.035,'#83a9a9',20)
  cyl(water,0,.141,0,.034,.034,.034,brass,20)
  for(const y of [-.134,.083])cyl(water,0,y,0,.073,.073,.014,'#9ca8a0',20)
  cyl(water,0,-.046,0,.073,.073,.018,'#a4d9e1',20)
  cyl(food,0,0,0,.098,.098,.24,'#a45331',24)
  cyl(food,0,.01,0,.1,.1,.12,'#decca8',24)
  for(const y of [-.116,.116])cyl(food,0,y,0,.101,.101,.008,'#93978d',24)
  jug.name='Canister'
  jug.position.set(.13,-.115,0)
  box(jug,0,0,0,.31,.42,.21,'#578d9e')
  box(jug,0,0,0,.315,.137,.22,'#ede6cb')
  cyl(jug,0,.245,0,.065,.065,.07,'#303639')
  for(const side of [-1,1])ball(jug,0,.02,side*.114,.045,.054,.009,'#234c64')
  box(part,0,0,0,.134,.171,.118,'#526167')
  for(const y of [-.08,.08])box(part,0,y,0,.152,.038,.141,brass)
  for(let i=0;i<4;i++)box(part,0,i*.025-.036,0,.14,.012,.124,'#a16a40')
  return {water,food,part,jug}
}

function torch(hand){
  const grip=group(hand)
  for(const [z,r,h,col] of [[-.02,.033,.235,dark],[.102,.044,.056,wool],[.141,.058,.052,dark],
      [.168,.061,.012,brass],[-.13,.037,.029,wool]]){
    cyl(grip,0,0,z,r,r,h,col,20).rotation.x=Math.PI/2
  }
  return grip
}

export function figure(scene,hollow=false){
  const hip=group(scene),coat=group(hip),head=group(coat)
  const coatColor=hollow?'#384949':'#a47139',light=hollow?'#495959':'#bf8b49',
    hem=hollow?'#273334':'#825533',trouser=hollow?'#232b32':'#38454d',
    skin=hollow?'#728584':'#bd8763',hair=hollow?'#2d3839':'#382822'
  hip.name=hollow?'The Hollow':'Walker'
  ball(hip,0,.021,0,.19,.123,.132,trouser)
  cyl(coat,0,.283,0,.195,.215,.53,coatColor,16).scale.z*=.76
  ball(coat,0,.512,0,.241,.117,.15,light)
  cyl(coat,0,.037,0,.215,.223,.068,hem,16).scale.z*=.75
  box(coat,0,.296,.151,.024,.528,.027,hem)
  box(coat,.039,.482,.143,.022,.089,.027,brass)
  for(const side of [-1,1]){
    box(coat,side*.117,.16,.122,.112,.119,.047,hem,side*.4)
    box(coat,side*.117,.207,.129,.12,.036,.047,light,side*.4)
  }
  const bag=hollow?null:pack(coat)
  ball(coat,0,.541,-.144,.209,.107,.103,hem)
  ball(coat,0,.578,-.118,.192,.088,.106,light)
  cyl(coat,0,.605,0,.149,.176,.099,hollow?dark:'#7a382f',20)
  if(hollow){
    for(let i=-3;i<=3;i++)box(coat,i*.048,-.087,-.125,.05,.26+.045*Math.sin(i*7),.039,hem,0,i*.024,.15)
    ball(coat,0,.62,-.092,.172,.188,.158,wool)
  }
  head.position.y=.64
  ball(head,0,.109,.016,.124,.155,.131,skin)
  ball(head,0,.078,.059,.106,.11,.102,skin)
  ball(head,0,.082,.155,.021,.034,.024,skin)
  ball(head,0,.155,-.032,.139,.148,.137,hair)
  ball(head,0,.038,.149,.026,.004,.004,hair)
  const eyes=group(head)
  eyes.position.set(0,.109,.149)
  for(const side of [-1,1]){
    ball(eyes,side*.048,0,0,.014,.011,.009,dark)
    box(head,side*.048,.137,.146,.042,.009,.008,hair,0,side*.16)
    ball(head,side*.12,.083,.012,.021,.035,.024,skin)
    ball(head,side*.108,.132,.058,.02,.057,.029,hair)
  }
  if(!hollow){
    ball(head,0,.228,-.012,.147,.119,.158,wool)
    cyl(head,0,.186,-.007,.15,.154,.072,'#35423f',22)
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24
      box(head,.152*Math.sin(a),.186,-.007+.152*Math.cos(a),.007,.068,.006,wool,a)
    }
    ball(head,0,.346,-.018,.033,.018,.031,'#334039')
  }
  const limbs=[-1,1].map(side=>{
    const thigh=group(hip),shin=group(thigh),foot=group(shin)
    thigh.position.set(side*.093,0,0)
    shin.position.y=foot.position.y=-.399
    cyl(thigh,0,-.188,0,.096,.073,.405,trouser)
    box(thigh,side*.073,-.201,.004,.039,.142,.139,'#465054')
    box(thigh,side*.073,-.144,.004,.046,.038,.148,trouser)
    ball(shin,0,0,0,.073,.086,.083,trouser)
    cyl(shin,0,-.153,0,.075,.062,.323,trouser)
    cyl(shin,0,-.313,0,.078,.069,.176,leather)
    cyl(shin,0,-.231,0,.085,.085,.047,seam)
    ball(foot,0,-.029,.041,.083,.077,.144,leather)
    box(foot,0,-.089,.043,.156,.042,.257,dark)
    for(let i=0;i<5;i++)box(foot,0,-.108,i*.045-.045,.148,.013,.026,'#302a28')
    const arm=group(coat),elbow=group(arm),hand=group(elbow)
    arm.position.set(side*.212,.511,.003)
    ball(arm,0,-.033,0,.097,.112,.104,light)
    cyl(arm,0,-.16,0,.095,.071,.278,coatColor)
    elbow.position.y=-.301
    ball(elbow,0,0,0,.076,.085,.076,hem)
    cyl(elbow,0,-.127,0,.08,.061,.26,coatColor)
    cyl(elbow,0,-.236,0,.066,.067,.058,hem)
    hand.position.y=-.313
    ball(hand,0,0,0,.056,.077,.06,leather)
    ball(hand,-side*.039,-.008,.029,.022,.041,.027,seam)
    return {side,thigh,shin,foot,arm,elbow,hand,anchor:new T.Vector3()}
  })
  const grip=hollow?null:torch(limbs[0].hand)
  const props=hollow?null:supplies(limbs[1].hand)
  tailor(hip)
  return {hip,coat,head,eyes,limbs,grip,bag,props}
}
