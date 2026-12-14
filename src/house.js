import * as T from 'three'

// Wren cottage. Measurements in metres, with all heights relative to the yard.
export function house(kit) {
  const { box:b, cyl:c, ball:e, glow:g, site, block, inside:I, shell:S, base:A } = kit
  const cream='#dfcda7', white='#f0e0bd', dark='#352e29', oak='#976344', walnut='#654434',
    pine='#b88a5c', brass='#bc8e45', iron='#343837', leaf='#53634b', teal='#476b68',
    red='#974936', rust='#a55638', linen='#ccbca1', blue='#3a515a', glass='#658584'
  const paint=[],curtains=[]
  let seed=3323
  function rand(){ seed=(seed*16807)%2147483647; return seed/2147483647 }
  const pick=options=>options[Math.floor(rand()*options.length)]
  const metal=[iron,'#3e4948','#3a4548','#404849','#374145']
  const wood=[oak,'#9c6947','#966245','#915c40','#98684a','#a46f4b']
  const china=[white,teal,cream,red]
  function local(parent,x,y,z,angle=0) {
    const group=new T.Group()
    parent.add(group)
    group.position.set(x,y,z)
    group.rotation.y=angle
    return group
  }
  function dynamic(mesh) {
    mesh.userData.dynamic=true
    return mesh
  }
  const dirt=dynamic(local(I,0,0,0)), damage=dynamic(local(S,0,0,0))
  const pi=Math.PI
  function plant(group,x,y,z,s=1) {
    const pot=local(group,x,y,z)
    pot.scale.setScalar(s)
    c(pot,0,.15,0,.18,.13,.3,rust)
    c(pot,0,.27,0,.198,.198,.065,'#c67952')
    c(pot,0,.306,0,.179,.179,.012,dark)
    for(let i=0;i<12;i++){
      const a=i*2.4, r=rand()*.22
      const stem=e(pot,r*Math.sin(a),.54-r*.42,r*Math.cos(a),.065,.22+rand()*.12,.041,pick([leaf,'#7c884c','#475b38','#82975e']))
      stem.rotation.order='YXZ'
      stem.rotation.set(.25+r*5,a,0)
    }
  }
  function books(group,x,y,z,n){
    for(let i=0;i<n;i++){
      const h=.18+rand()*.16
      b(group,x+i*.088,y+h/2,z,.08,h,.19,pick([teal,red,walnut,blue,leaf,cream]))
      b(group,x+i*.088,y+.06,z+.097,.056,.013,.005,brass)
    }
  }
  function bottle(group,x,y,z,color=teal){
    c(group,x,y+.1,z,.058,.066,.2,color)
    c(group,x,y+.22,z,.028,.059,.05,color)
    c(group,x,y+.28,z,.024,.024,.08,color)
    c(group,x,y+.1,z,.067,.067,.085,linen)
  }
  function cup(group,x,y,z,color=white){
    c(group,x,y+.064,z,.081,.066,.128,color)
    c(group,x,y+.13,z,.068,.068,.004,dark)
    b(group,x+.086,y+.067,z,.067,.078,.025,color)
  }
  function picture(group,x,y,z,s){
    const frame=local(group,x,y,z)
    frame.scale.setScalar(s)
    b(frame,0,0,0,1,.78,.07,walnut)
    b(frame,0,0,.04,.922,.707,.025,cream)
    b(frame,0,0,.06,.764,.543,.02,glass)
    e(frame,.14,.116,.08,.095,.095,.01,'#f7cf89')
    for(let i=0;i<3;i++) e(frame,-.23+i*.224,-.12,.085+i*.009,.15,.14-i*.025,.01,i===1?leaf:blue)
    b(frame,0,-.195,.12,.77,.15,.02,pine)
  }
  function lamp(group,x,y,z,height) {
    c(group,x,y+.038,z,.133,.175,.065,iron)
    c(group,x,y+height*.5,z,.023,.032,height,brass)
    const shade=c(group,x,y+height,z,.184,.314,.355,'#eebe7f',16)
    shade.material=shade.material.clone();shade.material.name='litShade';shade.castShadow=false
    c(group,x,y+height+.18,z,.19,.19,.022,brass,16)
    c(group,x,y+height-.18,z,.32,.32,.022,brass,16)
    g(group,x,y+height-.194,z,.34,.025,.34,'#ffcc76')
  }
  function table(group,x,z,w,d,h) {
    const a=local(group,x,0,z)
    for(const u of [-1,1])for(const v of [-1,1]){
      b(a,u*(w/2-.104),h/2+.056,v*(d/2-.104),.085,h-.15,.085,walnut)
    }
    b(a,0,h-.104,0,w-.1,.148,d-.12,walnut)
    for(let j=0;j<5;j++)b(a,0,h-.036,d*(j-2)/5,w,.072,d/5-.007,pick(wood))
    return a
  }
  function rug(x,z,w,d,color){
    b(I,x,.164,z,w,.025,d,color)
    for(const f of [-1,1]){
      for(let j=0;j<3;j++){
        const gap=.08+j*.075
        b(I,x,.181,z+f*(d/2-gap),w-2*gap,.008,j===1?.068:.02,j===1?walnut:linen)
        b(I,x+f*(w/2-gap),.181,z,.024,.009,d-2*gap,linen)
      }
      for(let i=0;i<w*12;i++) b(I,x-w/2+.04+i/12,.166,z+f*(d/2+.037),.039,.012,.085,linen)
    }
    for(let i=-1;i<=1;i++){
      const a=local(I,x+i*w*.265,.181,z,pi/4)
      for(let j=0;j<4;j++) b(a,0,j*.002,0,.48-j*.11,.004,.48-j*.11,[linen,color,walnut,pine][j])
    }
  }
  // Masonry plinth and staggered flooring
  b(A,0,.03,0,12.22,.198,9.22,'#655e51')
  for(let j=0;j<36;j++){
    for(let x=-6;x<6;){
      const len=Math.min(6-x,1.05+rand()*2.1)
      b(I,x+len*.5,.135,(j-17.5)*.25,len-.01,.03,.242,pick(wood))
      x+=len
    }
  }
  // Wainscot, plaster, casement windows and folded curtains
  function wall(x,z,angle,length,windows,far) {
    const a=local(far?A:S,x,0,z,angle)
    const face=far?1:-1
    const p=b(a,0,1.66,0,length,3.04,.172,'#c4b587')
    if(far)paint.push(dynamic(p))
    for(let i=0;i<22;i++)b(a,0,.216+i*.138,-face*.108,length,.14,.055,pick(['#7b887d','#828d82','#7f8b82','#859083']),0,0,-face*.09)
    for(const side of [-1,1])b(a,(length/2-.073)*side,1.67,-face*.17,.15,3.08,.12,cream)
    if(far){
      b(a,0,.59,.108,length,.9,.044,'#526457')
      for(let j=0;j<length/.211;j++)b(a,-length/2+j*.211,.59,.14,.021,.887,.026,'#687669')
      for(const y of [.22,1.04,3.06])b(a,0,y,.15,length,.102,.112,walnut)
      for(let j=0;j<length;j++)b(a,-length/2+.5+j,3,.117,.08,.235,.11,oak)
    }
    for(const u of windows){
      for(const side of [-1,1]){
        const v=local(a,u,1.921,side*.17,side<0?pi:0)
        b(v,0,0,0,1.923,1.565,.119,walnut)
        if(face*side>0)b(v,0,0,.069,1.68,1.37,.038,'#759195')
        else g(v,0,0,.069,1.68,1.37,.038,'#ffbc69')
        for(const k of [-1,0,1]){
          b(v,.849*k,0,.116,k?.085:.043,1.455,.072,white)
          b(v,0,.685*k,.123,1.73,k?.091:.037,.069,cream)
        }
        b(v,0,-.78,.189,2.09,.104,.32,cream)
        if(far && side>0){
          b(v,0,.922,.168,2.43,.046,.064,brass)
          for(const f of [-1,1]){
            const cloth=dynamic(local(v,0,.93,0))
            curtains.push(cloth)
            for(let i=0;i<5;i++)b(cloth,f*(.716+i*.088),-.877,.22+.046*(i%2),.105,1.736+rand()*.051,.081,i%2?linen:cream)
          }
        }
      }
    }
  }
  wall(0,-4.5,0,12,[-3.23,3.05],true)
  wall(-6,0,pi/2,9,[-2.45,1.6],true)
  wall(6,0,pi/2,9,[-2.17,2.36],false)
  for(const f of [-1,1]){
    wall(3.5*f,4.5,0,5,[0],false)
    b(S,f*.99,1.43,4.626,.155,2.68,.212,cream)
    b(S,f*5.98,1.69,4.6,.163,3.04,.156,white)
    b(S,f*3.5,1.005,4.97,2.06,.32,.34,walnut)
    for(let i=0;i<13;i++){
      const x=f*3.5-.88+i*.15
      e(S,x,1.163,4.97,.167,.1+rand()*.11,.166,leaf)
      e(S,x,1.237+rand()*.15,5,.06,.059,.06,pick([red,white,'#e5ad5d']))
    }
  }
  b(S,0,2.864,4.5,2.1,.644,.209,teal)
  b(S,0,2.59,4.612,2.4,.16,.184,cream)
  const door=dynamic(local(A,-.95,0,4.43))
  const leafPanel=local(door,.95,0,-4.43)
  b(leafPanel,0,1.34,4.33,2,2.42,.12,dark)
  b(leafPanel,0,1.33,4.421,1.81,2.34,.1,'#794234')
  for(const f of [-1,1]){
    b(leafPanel,.413*f,.831,4.495,.712,1.024,.062,'#63362d')
    g(leafPanel,.41*f,1.937,4.49,.682,.83,.046,'#ffc378')
  }
  e(leafPanel,.73,1.27,4.59,.077,.077,.077,brass)
  // Ridge runs east-west. Standing seams and separate flashing strips.
  const slope=.39, span=5.066/Math.cos(slope)
  for(const f of [-1,1]){
    const a=local(S,0,4.142,f*2.533)
    a.rotation.x=f*slope
    b(a,0,0,0,12.98,.155,span,iron)
    for(let i=0;i<26;i++){
      b(a,(i-12.5)*.5,.091,0,.498,.046,span,pick(metal))
      b(a,(i-13)*.5,.13,0,.041,.065,span,iron)
    }
    b(a,0,-.051,f*span/2,13,.265,.135,walnut)
    b(a,0,.013,f*(span/2+.08),13,.14,.146,'#51605f')
    for(const k of [-1,1])b(a,k*6.51,-.054,0,.139,.268,span,linen)
    for(let i=0;i<18;i++){
      b(S,6*f,3.146+i*.108,0,.174,.108,.005+(18-i)*.53,
        i%2?'#758278':'#78877d')
    }
  }
  b(S,0,5.27,0,13.1,.236,.294,'#455153')
  for(let i=0;i<11;i++){
    const a=b(damage,1.54+rand()*1.64,4.58,1.727,.18+rand()*.305,.033,.5+rand()*1.06,pick([dark,rust,walnut]))
    a.rotation.x=slope
    a.position.z+=(rand()-.5)*.8
    a.position.y=5.35-a.position.z*Math.tan(slope)
  }
  for(let i=0;i<12;i++)b(S,-5.16,4.13+i*.17,.374,.86,.159,.775,pick([walnut,'#844b38','#6f4136']))
  b(S,-5.16,6.1,.374,1.04,.148,.91,'#766d60')
  for(const x of [-5.39,-4.96])c(S,x,6.313,.374,.148,.19,.347,rust)
  // Small stoop, handrails and lantern
  for(let i=0;i<9;i++)b(A,0,.09,4.63+i*.208,4.522,.126,.198,pick(wood))
  b(A,0,.051,6.505,3.064,.092,.39,walnut)
  for(const f of [-1,1]){
    for(const z of [4.86,6.257]){
      b(A,f*2.122,.633,z,.152,1.207,.152,oak)
      b(A,f*2.122,1.223,z,.19,.051,.19,cream)
    }
    for(let j=0;j<6;j++)b(A,f*2.122,.659,5.029+j*.22,.064,.801,.064,walnut)
    b(A,f*2.122,1.069,5.563,.157,.1,1.55,pine)
    block(f*2.13,5.59,.21,1.65)
    plant(A,f*1.68,.15,5.91,1.49)
    b(S,f*2.114,1.43,6.257,.139,2.656,.139,walnut)
  }
  b(S,0,2.829,5.501,4.792,.19,2.222,iron,0,0,.18)
  for(let i=-5;i<=5;i++)b(S,i*.435,2.937,5.5,.041,.062,2.235,metal[2],0,0,.18)
  b(S,0,2.514,6.395,4.73,.219,.157,cream)
  g(A,1.313,2.102,4.896,.235,.332,.224,'#ffcf85')
  for(const y of [1.92,2.29])c(A,1.313,y,4.896,.138,.213,.095,iron,6)

  // Kitchen fittings and breakfast nook
  block(-2.94,-3.82,5.49,1.05)
  for(let i=0;i<6;i++){
    const x=-5.19+i*.89, fill=i===1?iron:teal
    b(I,x,.642,-3.856,.882,.966,.908,fill)
    b(I,x,1.138,-3.859,.89,.085,1.01,i===1?iron:cream)
    for(let j=0;j<2;j++){
      b(I,x,.459+j*.421,-3.378,.822,.372,.058,i===1?dark:'#597672')
      b(I,x,.57+j*.421,-3.323,.241,.046,.061,brass)
    }
  }
  site('stove','Enamel range',-4.31,-3.28)
  site('sink','Kitchen sink',-2.82,-3.28)
  for(const x of [-4.53,-4.12])for(const z of [-3.646,-4.07])c(I,x,1.201,z,.166,.166,.043,dark)
  c(I,-4.527,1.35,-3.67,.185,.17,.254,red)
  c(I,-4.527,1.491,-3.67,.073,.191,.052,white)
  c(I,-4.527,1.542,-3.67,.044,.044,.054,iron)
  b(I,-2.95,1.193,-3.848,1.024,.063,.645,iron)
  b(I,-2.95,1.226,-3.851,.92,.008,.552,glass)
  c(I,-2.94,1.4,-4.22,.031,.036,.42,brass)
  b(I,-2.94,1.589,-4.073,.061,.061,.33,brass)
  plant(I,-5.25,1.18,-3.96,.94)
  for(let i=0;i<6;i++)bottle(I,-1.837+i*.196,1.18,-4.069,pick(china))
  b(I,-1.212,1.208,-3.618,.758,.05,.366,pine)
  for(let i=0;i<3;i++)e(I,-1.43+i*.181,1.293,-3.622,.093,.099,.09,i===1?red:leaf)
  for(const y of [1.82,2.35]){
    b(I,-1.2,y,-4.103,1.68,.07,.42,walnut)
    for(let i=0;i<7;i++)cup(I,-1.865+i*.211,y+.035,-4.029,pick(china))
  }
  site('pantry','Larder',-4.935,-1.66)
  block(-5.434,-1.68,.771,2.134)
  const shelf=local(I,-5.473,0,-1.68,pi/2)
  for(const u of [-1,1])b(shelf,u,1.196,0,.08,2.11,.648,walnut)
  for(let j=0;j<5;j++){
    const h=.228+j*.496
    b(shelf,0,h,0,2,.069,.639,oak)
    for(let i=0;i<8;i++){
      const x=-.872+i*.24
      if(rand()<.43)bottle(shelf,x,h+.035,.124,pick(china))
      else{
        c(shelf,x,h+.173,.117,.1,.1,.27,pick([rust,leaf,cream]))
        c(shelf,x,h+.312,.117,.103,.103,.033,brass)
      }
    }
  }
  const dining=table(I,-2.69,-1.287,1.961,1.058,.972)
  block(-2.69,-1.287,2,1.08)
  b(dining,.287,.988,0,.482,.029,1.108,linen)
  for(const x of [-.638,.602]){
    c(dining,x,1.006,.108,.189,.161,.054,cream)
    cup(dining,x,1,-.249,teal)
  }
  plant(dining,0,.978,-.083,.68)
  for(const x of [-3.25,-2.142]){
    const chair=table(I,x,-.521,.533,.513,.627)
    b(chair,0,.908,.218,.517,.617,.067,walnut)
    b(chair,0,1,.173,.418,.264,.042,oak)
    if(x===-2.142){chair.position.z+=.26;chair.rotation.y=-.31}
    block(x,-.521,.52,.5)
  }
  c(I,-3.5,2.45,-2.8,.107,.36,.248,teal,20)
  c(I,-3.5,2.326,-2.8,.36,.36,.032,brass,20)
  g(I,-3.5,2.277,-2.8,.172,.123,.172,'#ffd68d')
  c(I,-3.5,2.792,-2.8,.012,.012,.749,iron)

  // Bedroom. Tall headboard, quilt seams, night stand and low divider.
  b(I,1.39,1.501,-3.005,.144,2.72,2.926,'#ae916d')
  b(I,1.39,2.906,-3.005,.201,.134,3.048,walnut)
  block(1.39,-3,.2,3)
  rug(3.82,-2.153,3.923,3.412,blue)
  block(2.837,-2.844,1.882,2.72)
  b(I,2.837,.39,-2.844,1.88,.381,2.72,walnut)
  b(I,2.837,.797,-4.145,1.948,1.267,.145,oak)
  b(I,2.837,.653,-2.818,1.826,.325,2.549,white)
  for(const f of [-1,1]){
    e(I,2.84+f*.451,.86,-3.626,.456,.137,.369,cream)
    b(I,2.84+f*.901,.641,-2.391,.108,.532,1.913,teal)
  }
  for(let i=0;i<7;i++)for(let j=0;j<7;j++){
    b(I,2.036+i*.267,.828+rand()*.023,-3.192+j*.27,.276,.127,.275,
      j===0?linen:j===5?red:(i+j)%2?'#4b6867':'#607877')
  }
  site('bed','Patchwork bed',2.821,-1.397)
  table(I,4.368,-3.662,.871,.784,.827)
  lamp(I,4.413,.827,-3.732,.783)
  cup(I,4.167,.827,-3.412)
  block(4.368,-3.662,.871,.784)
  picture(I,5.134,2.198,-4.324,1.108)
  for(const x of [1.691,4.734]){
    b(I,x,.594,-.802,1.483,.855,.295,walnut)
    b(I,x,1.059,-.802,1.557,.097,.36,oak)
    block(x,-.802,1.483,.295)
  }
  books(I,1.204,1.108,-.802,7)
  plant(I,5.063,1.108,-.801,.82)
  // Living room
  rug(-2.877,2.351,3.881,2.759,red)
  const sofa=local(I,-4.681,0,2.424,pi/2)
  block(-4.681,2.424,1.102,2.86)
  site('sofa','Reading corner',-4.04,2.4)
  b(sofa,0,.409,0,2.87,.403,1.089,'#694137')
  b(sofa,0,.854,-.413,2.82,.988,.285,'#854b36')
  for(let j=-1;j<=1;j++){
    b(sofa,j*.763,.656,.121,.74,.209,.846,'#b96b47')
    b(sofa,j*.763,1.061,-.24,.736,.668,.271,'#aa5d41',0,0,-.139)
    for(let k=-1;k<=1;k++)e(sofa,j*.763+k*.166,1.059,-.102,.028,.028,.028,walnut)
  }
  for(const side of [-1,1]){
    b(sofa,side*1.284,.767,.012,.291,.461,1.052,rust)
    b(sofa,side*.892,1.021,.133,.462,.471,.22,side===1?linen:teal,.12,side*.252,-.2)
  }
  lamp(I,-3.861,.15,.899,1.612)
  table(I,-2.883,2.464,.955,1.704,.64)
  block(-2.883,2.464,.955,1.704)
  b(I,-2.93,.683,2.816,.386,.086,.49,leaf,.204)
  b(I,-2.93,.729,2.816,.227,.012,.347,cream,.204)
  cup(I,-2.68,.64,2.116)
  plant(I,-3.087,.64,1.928,.58)
  const radio=table(I,-1.128,3.734,1.538,.612,.881)
  radio.rotation.y=Math.PI
  block(-1.128,3.734,1.538,.612)
  site('radio','Shortwave radio',-1.118,3.39)
  b(radio,.213,1.104,0,.732,.436,.337,walnut)
  b(radio,.213,1.192,.179,.626,.111,.031,pine)
  for(let i=0;i<8;i++)b(radio,.038+i*.043,1.015,.178,.021,.161,.033,dark)
  for(const x of [-.055,.458])e(radio,x,1.025,.21,.051,.051,.041,brass)
  b(radio,-.295,1.528,-.115,.016,.58,.016,iron,0,.25)
  books(radio,-.666,.881,.081,5)
  plant(I,-5.326,.15,.202,1.83)
  const gallery=local(I,-5.824,0,.362,pi/2)
  picture(gallery,0,2.048,0,1.084)
  picture(gallery,-.963,1.823,0,.643)
  // Workshop
  const work=table(I,4.803,1.236,2.017,.892,1.044)
  block(4.803,1.236,2.017,.892)
  site('bench','Restoration bench',4.594,1.785)
  b(work,0,1.44,-.397,1.967,.869,.084,walnut)
  for(let i=0;i<8;i++)b(work,i*.236-.817,1.565,-.324,.105,.156+rand()*.341,.072,i%2?pine:iron)
  b(work,0,1.481,-.26,1.977,.076,.087,oak)
  b(work,.34,1.09,.104,.692,.064,.366,cream,-.174)
  for(let i=0;i<3;i++)c(work,-.797+i*.224,1.166,.114,.108,.116,.244,pick(china))
  plant(I,5.136,.15,3.571,1.813)
  for(let i=0;i<32;i++) {
    const x=rand()*2-1,z=2.16+rand()*2
    dynamic(b(dirt,x,.176,z,.03+rand()*.126,.012,.06+rand()*.113,pick([pine,dark,walnut]),rand()*pi))
  }
  damage.children.forEach(dynamic)
  // A late supper and a half-catalogued collection. These props are visual only.
  function pile(x,y,z,n){
    const a=local(I,x,y,z,rand()*.65-.325)
    for(let i=0;i<n;i++){
      const v=local(a,0,i*.078,0,rand()*.39-.195)
      const w=.31+rand()*.115,cover=pick([teal,red,blue,leaf,walnut,rust])
      b(v,0,.039,0,w,.072,.295,cover)
      b(v,0,.039,.009,w-.015,.048,.286,cream)
      b(v,0,.078,0,w*.48,.004,.021,brass)
    }
  }
  function letters(x,y,z,n){
    for(let i=0;i<n;i++){
      const a=local(I,x+rand()*.17,y+i*.006,z+rand()*.13,rand()*1.24-.62)
      b(a,0,.003,0,.235,.005,.321,pick([linen,cream,'#e0bf88']))
      for(let j=0;j<5;j++)b(a,-.025,.006,j*.026-.092,.08+rand()*.083,.002,.006,oak)
    }
  }
  pile(5.38,1.11,-.807,3);books(I,4.122,1.11,-.802,9)
  pile(2.12,1.11,-.803,2);pile(4.52,.194,-1.33,4)
  pile(-2.985,.648,2.397,2);pile(-1.67,.19,2.91,5)
  pile(-1.32,.19,3.03,2);letters(-1.878,.197,2.39,5)
  letters(-2.87,.648,3.022,2);letters(4.99,1.129,1.29,3)
  letters(-2.92,.992,-1.616,2);letters(4.18,.161,2.114,4)
  for(let j=0;j<2;j++){
    const x=-3.328+j*1.24
    for(let i=0;i<2;i++)b(I,x+.245+i*.059,1.00,-1.194,.025,.02,.312,brass,.1*i)
    c(I,x,1.054,-1.178,.122,.097,.031,teal)
    e(I,x,1.076,-1.178,.088,.029,.088,rust)
  }
  for(let j=0;j<6;j++)c(I,-3.745,1.208+j*.044,-3.713,.16,.132,.042,j%2?linen:teal)
  for(let j=0;j<4;j++)bottle(I,-2.295+j*.133,1.181,-3.495,pick([leaf,teal,brass]))
  for(let j=0;j<3;j++)cup(I,-5.171+j*.208,1.181,-3.491,cream)
  for(let j=0;j<2;j++){
    const basket=local(I,j?5.41:-5.46,.15,j?2.312:3.723,.23-j*.49)
    for(let i=0;i<6;i++)c(basket,0,.052+i*.065,0,.302+i*.012,.289+i*.012,.057,i%2?pine:oak,16)
    for(let i=0;i<6;i++)e(basket,.19*Math.sin(i),.404+rand()*.06,.19*Math.cos(i),.117,.11,.106,pick([rust,leaf,red]))
  }
  for(let i=0;i<7;i++){
    b(I,-1.26+i*.04,.188+i*.013,3.619,.051,.027,.176,i%2?red:rust,0,.31)
    b(I,-1.26+i*.04,.205+i*.013,3.658,.051,.009,.014,linen,0,.31)
  }
  // Stock the open shelves below the work surface.
  for(let i=0;i<2;i++){
    const crate=local(I,4.31+i*.95,.15,1.31,i*.13-.09)
    for(let j=0;j<4;j++){
      for(const sign of [-1,1]){
        b(crate,0,.07+j*.116,sign*.265,.784,.092,.046,pick(wood))
        b(crate,sign*.37,.07+j*.116,0,.043,.092,.52,pick(wood))
      }
    }
    for(let j=0;j<4;j++)bottle(crate,-.251+j*.17,.217,.1,pick(china))
  }
  return {paint,dirt,damage,door,curtains}
}
