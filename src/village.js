import {buildings} from './valley.js'
import {rippled} from './surfaces.js'
import * as T from 'three'
import {box,cyl,ball,group,batch,glow,rnd as r,texture,shade} from './kit.js'

export function village(scene,block,site) {
  const terrain=group(scene),rooms=[],doors=[]
  let g=terrain
  const b=(...args)=>box(g,...args), c=(...args)=>cyl(g,...args)
  const iron='#383936',wood='#77563c',rust='#924934',bone='#d5c9a1',glass='#203638',black='#242529'
  function sign(x,y,z,w,h,text,bg) {
    const map=texture(512,ctx=>{
      ctx.fillStyle=bg;ctx.fillRect(0,0,512,512)
      ctx.strokeStyle='#ded2a9';ctx.lineWidth=9;ctx.strokeRect(9,18,494,476)
      ctx.scale(1,3.5);ctx.font='bold 92px Georgia';ctx.textAlign='center'
      ctx.fillStyle='#f2e3ba';ctx.fillText(text,256,104,461)
      for(let i=0;i<3000;i++){ctx.fillStyle=i%3?'#34190f48':'#e1d7a740';ctx.fillRect(r()*512,r()*146,1+r()*8,r()*2)}
    })
    map.colorSpace=T.SRGBColorSpace
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map}))
    panel.position.set(x,y,z);panel.userData.dynamic=true;g.add(panel)
  }
  function crate(id,name,x,z){
    site(id,name,x,z);block(x,z,1.06,.78)
    shade(scene,x,.071,z,2.6,2)
    b(x,.4,z,1,.68,.72,'#56432f')
    for(let i=-2;i<=2;i++) b(x+i*.204,.755,z,.193,.055,.8,i%2?'#ae8f5f':'#9a744f')
    for(const k of [-1,1]){
      for(let i=0;i<4;i++)b(x,.16+i*.17,z+k*.37,1,.155,.055,i%2?'#ad8957':'#99704d')
      b(x+k*.39,.43,z,.07,.72,.84,iron)
    }
    b(x,.42,z+.41,.42,.21,.02,bone)
    glow(g,x,.8,z,.33,.014,.15,'#f0c782')
  }
  function drum(x,z,tint){
    c(x,.5,z,.34,.34,.97,tint)
    for(let h of [.22,.75,.98])c(x,h,z,.36,.36,.05,iron)
    c(x+.18,1.02,z,.05,.05,.025,black)
    block(x,z,.68,.68)
  }
  function house(x,z,color,title) {
    const barn=title==='MILL  7', flat=title==='SUNDRIES'
    const h=barn?4.2:3.2
    if(barn)block(x,z,8,5.5)
    if(barn)b(x,h/2,z,8,h,5.5,color)
    else {
      b(x+4,h/2,z,.16,h,5.5,color)
      b(x,h,z,8,.12,5.5,iron)
      for(let side of [-1,1])b(x+side*2.45,h/2,z+2.75,3.1,h,.16,color)
      b(x,2.8,z+2.75,1.8,.8,.16,color)
    }
    if(barn)b(x,.24,z,8.13,.45,5.64,'#70695e')
    for(let j=0;j<27;j++)if(barn||Math.abs(j-13)>3)b(x-3.9+.3*j,h/2,z+2.76,.025,h,.035,j%4?wood:iron)
    for(let j=0;j<18;j++)b(x+4.01,h/2,z-2.55+j*.3,.04,h,.025,wood)
    for(let k of [-1,1]){
      const dx=x+k*2.38
      b(dx,1.62,z+2.81,2.12,1.7,.1,bone)
      b(dx,1.62,z+2.88,1.95,1.52,.06,glass)
      b(dx,1.62,z+2.92,2,.06,.06,wood)
      b(dx,1.62,z+2.92,.06,1.55,.06,wood)
      b(dx,.79,z+2.91,2.25,.12,.27,wood)
      if(k<0 || barn)for(let j=0;j<3;j++)b(dx,1.1+j*.52,z+2.99,2.33,.19,.06,j%2?wood:'#9b764e',0,r()*.44-.22)
      b(x+4.04,1.65,z+k*1.25,.11,1.5,1.42,iron)
      for(let j of [-1,1])b(x+4.11,1.64,z+k*1.25+j*.34,.06,1.31,.57,glass)
      if(!flat){
        b(x,h+.68,z+k*1.5,8.7,.18,3.45,iron,0,0,k*.45)
        for(let j=0;j<33;j++)b(x-4.16+j*.26,h+.78,z+k*1.5,.04,.06,3.45,j%7? '#545554':rust,0,0,k*.45)
        b(x,h+.55,z+k*1.2,8,1,2.1,color,0,0,k*.45)
      }
    }
    if(flat){
      b(x,h,z,8.6,.3,6,iron)
      for(let k of [-1,1])b(x+k*4.12,h+.3,z,.23,.43,6,rust)
      for(let j=0;j<2;j++){
        b(x+2,h+.46,z-1+j*1.55,1.3,.7,1.24,'#89877b')
        c(x+2,h+.83,z-1+j*1.55,.52,.52,.04,black)
        for(let a=0;a<4;a++)b(x+2,h+.86,z-1+j*1.55,1,.025,.045,iron,a*.78)
      }
      for(let i=0;i<25;i++)b(x-3.6+i*.3,h-.65,z+3.5,.3,.1,1.6,i%2?rust:bone,0,0,.22)
    }else{
      b(x,h+1.45,z,8.8,.14,.22,rust)
      b(x+2.4,h+1,z-.8,.63,2.2,.68,rust)
      b(x+2.4,h+2.14,z-.8,.79,.15,.79,iron)
    }
    if(barn)b(x,1.2,z+2.84,1.45,2.4,.16,iron)
    const front=g
    if(!barn){
      const hinge=group(front)
      hinge.position.set(x-.61,0,z+2.94)
      hinge.userData.dynamic=true
      doors.push({hinge,x,z})
      g=group(hinge);g.position.copy(hinge.position).negate()
    }
    b(x,1.14,z+2.94,1.22,2.25,.08,wood)
    b(x,1.66,z+3,1,.83,.06,glass)
    b(x-.43,.96,z+3,.19,.07,.14,bone)
    box(front,x,.08,z+3.25,2.2,.14,.84,'#817972')
    g=front
    if(title){
      b(x,h+.26,z+3.08,4.1,.87,.18,wood)
      sign(x,h+.26,z+3.18,4,.8,title,barn?'#723525':'#3a5345')
    }
    for(let i=0;i<60;i++){
      const dx=x+3.94-r()*.6,dz=z+2.85+r()*.25
      ball(g,dx,r()**2*h,dz,.09+r()*.15,.16,.19,i%2?'#72703d':'#415237')
    }
    for(let i=0;i<75;i++)b(x+r()*11-5.5,.064,z+3+r()*2.5,.04+r()*.3,.025,r()*.24,[wood,iron,rust,bone][i%4],r()*6)
  }
  // The exterior wall has a real opening into the furnished room.
  for(const building of buildings){
    const {x,z,id,name}=building,office=id==='station',bakery=id==='store'
    const outer=group(scene),inner=group(scene)
    rooms.push({building,outer,inner})
    g=outer
    house(x,z,office?'#6b776e':bakery?'#a69676':'#b59b5f',office?'VALE OIL':'')
    batch(outer)
    for(const side of [-1,1]){
      block(x+4*side,z,.16,5.5)
      block(x+side*2.45,z+2.75,3.1,.16)
    }
    block(x,z-2.75,8,.16)
    g=inner
    for(let j=0;j<24;j++)b(x,.046,z-2.64+j*.23,8,.11,.223,office?(j%2?'#777771':'#727473'):j%3?'#8d694d':'#9f7550')
    b(x,1.58,z-2.75,8,3.2,.18,office?'#506660':'#b29976')
    b(x-4,1.58,z,.18,3.2,5.5,'#a79879')
    for(let h of [.2,1.06,3.14]){
      b(x,h,z-2.64,8,.1,.12,wood);b(x-3.9,h,z,.12,.1,5.5,wood)
    }
    for(let k of [-1,1]){
      b(x+2.1*k,1.96,z-2.6,1.88,1.47,.12,iron)
      for(let a of [-1,1])for(let d of [-1,1])b(x+2.1*k+.44*a,1.96+.34*d,z-2.51,.81,.61,.04,'#65818a')
    }
    b(x-1.25,.136,z+.8,3.1,.045,2.24,office?'#374137':bakery?'#805042':'#546475')
    for(let i=0;i<7;i++)b(x-1.25,.163,z+.8+(i-3)*.31,3.1,.013,.033,bone)
    b(x-3.36,.95,z-.53,.83,1.82,3.36,wood)
    for(let j=0;j<4;j++){
      b(x-2.92,.35+j*.44,z-.53,.26,.05,3.4,bone)
      for(let i=0;i<12;i++)c(x-2.85,.53+j*.44,z-1.99+.266*i,.087,.1,.26,[bone,rust,glass,iron][(i+j)%4])
    }
    block(x-3.37,z-.53,1.18,3.36)
    b(x-1.15,.58,z-2.04,2.63,.96,.81,office?iron:wood)
    b(x-1.15,1.08,z-2.04,2.72,.092,.9,bone)
    block(x-1.15,z-2.04,2.63,.91)
    if(office){
      b(x-1.34,1.441,z-1.94,1.39,.609,.48,iron)
      glow(g,x-1.33,1.5,z-1.684,1.06,.13,.04,'#fcc169')
      b(x-1.86,2.087,z-2,.026,1.06,.027,black,0,.18)
      for(let j=0;j<6;j++)b(x-1.84+j*.2,1.29,z-1.68,.1,.09,.08,bone)
    }else{
      for(let j=0;j<5;j++)ball(g,x-2+j*.43,1.27,z-2.05,.2,bakery?.13:.21,.17,bakery?'#d49551':'#69814c')
      b(x+2.37,.47,z-1.8,2.4,.75,1.25,wood)
      b(x+2.37,.93,z-1.78,2.46,.24,1.18,bakery?'#975b41':'#7d9394')
      b(x+3.18,1.1,z-1.8,.57,.24,1.05,bone)
      block(x+2.37,z-1.8,2.4,1.25)
    }
    const lamp=office?'#a9ddd0':'#ffc677'
    c(x-.92,2.66,z-.54,.12,.32,.26,iron)
    glow(g,x-.92,2.48,z-.54,.28,.12,.28,lamp)
    c(x-.92,2.97,z-.54,.014,.014,.48,iron)
    for(let i=0;i<6;i++)b(x-1.81+r()*.65,.18+i*.009,z+.49+r()*.8,.29,.009,.38,bone,r()-.5)
    for(let j=0;j<3;j++){
      const u=x+3.39,v=z+.11+j*.65
      c(u,.42,v,.23,.27,.64,office?iron:'#8a4f36')
      for(let i=0;i<8;i++)ball(g,u+Math.sin(i)*.13,.81+r()*.17,v+Math.cos(i)*.13,.13,.29,.067,office?rust:'#567746')
    }
    block(x+3.39,z+.75,.6,2)
    crate(id,name,x+1.56,z+.43)
    batch(inner)
    g=terrain
  }
  drum(-7.44,27.28,rust)
  house(10,-24,'#974e3e','MILL  7')
  for(let x of [3.5,16]){
    block(x,-24,3.36,3.36)
    c(x,3.2,-24,1.65,1.65,6.4,'#aeaa94',24)
    c(x,7,-24,.28,1.83,1.3,iron,24)
    for(let j=0;j<=8;j++)c(x,j*.78+.1,-24,1.67,1.67,.052,j%3?iron:rust,24)
    for(let k of [-1,1])b(x+k*.28,3.4,-22.24,.05,6.6,.05,rust)
    for(let j=0;j<21;j++)b(x,j*.31+.24,-22.24,.6,.05,.05,iron)
  }
  // A derelict service island.
  b(10,.015,24,12,.08,10,'#78766b')
  for(let x of [7.4,12.6]){
    b(x,2.1,24,.34,4.2,.34,'#35584b')
    b(x,.18,24,1.6,.31,4,bone)
    block(x,24,1.6,4)
    for(let z of [22.9,25.1]){
      b(x,.84,z,.72,1.17,.54,rust)
      b(x,1.63,z,.91,.83,.66,bone)
      b(x,1.73,z+.34,.64,.29,.04,black)
      for(let j=-2;j<=2;j++)b(x+.1*j,1.74,z+.37,.06,.12,.01,bone)
      b(x,1.39,z+.34,.37,.08,.04,iron)
      b(x+.47,1.1,z,.05,1.1,.06,black,0,.12)
    }
  }
  b(10,4.18,24,9,.41,6,'#406659')
  b(10,4.44,24,9.15,.14,6.15,bone)
  b(10,4.6,24,8.7,.19,5.75,iron)
  for(let j=0;j<29;j++)b(5.78+j*.3,4.71,24,.065,.065,5.69,j%4?iron:rust)
  sign(10,4.21,27.1,3.6,.74,'VALE OIL','#853e2c')

  drum(14.7,25,'#64746d')
  drum(15.5,25.4,rust)
  // Fishing pool and reed beds.
  rippled(ball(g,-6,.015,-24,5.2,.094,3.8,'#37575b'))
  block(-6,-24,8.3,5.6)
  for(let i=0;i<155;i++){
    let t=r()*6.28,x=-6+Math.cos(t)*(4.83+r()*.76),z=-24+Math.sin(t)*(3.4+r()*.74)
    ball(g,x,.045,z,.19+r()*.4,r()*.31,.35,i%2?'#757362':'#4e5447')
    if(x< -7 || z< -23)for(let j=0;j<4;j++)b(x+r()*.3,.3,z+r()*.2,.035,.45+r()*.86,.05,i%2?'#bda464':'#87864b',0,r()-.5)
  }
  for(let i=0;i<55;i++)b(-9+r()*6,.107,-26+r()*4,r()*.72,.006,.031,'#698782')
  for(let i=0;i<8;i++)b(-5,.18,-21+i*.28,1.55,.13,.26,i%2?wood:'#876a4d')
  // Branch line, sleepers and crossing.
  b(-32,.01,0,3.1,.075,106,'#625b50')
  for(let i=-70;i<71;i++)b(-32,.08,i*.74,2.56,.09,.23,i%4?wood:iron)
  for(let k of [-1,1]){
    b(-32+.76*k,.134,0,.1,.12,106,iron)
    b(-32+.76*k,.2,0,.14,.045,106,'#959388')
    b(-32+k*1.8,1.64,13+k*3.8,.14,3.28,.14,wood)
    for(let j of [-1,1])b(-32+k*1.8,2.89,13+k*3.8+.1*j,1.6,.21,.08,bone,0,j*.53)
  }
  for(let i=0;i<11;i++)b(-32,.13,10.24+i*.53,1.29,.12,.49,wood)
  for(let x=-48;x<=48;x+=12){
    c(x,3.1,17,.09,.18,6.2,wood)
    block(x,17,.32,.32)
    b(x,5.92,17,.15,.18,2.4,wood)
    for(let k of [-1,0,1]){
      c(x,6.13,17+k,.073,.078,.28,glass)
      if(x===48)continue
      for(let j=0;j<12;j++){
        let h=t=>6.25-Math.sin(t*Math.PI/12)*(.61+.09*k)
        b(x+j+.5,(h(j)+h(j+1))/2,17+k,1.035,.026,.026,black,0,Math.atan(h(j+1)-h(j)))
      }
    }
  }
  function car(x,z,tint){
    block(x,z,4.4,1.9)
    shade(scene,x,.075,z,7,4)
    b(x,.62,z,4.28,.64,1.79,tint)
    b(x-.17,1.16,z,2.2,.65,1.64,glass)
    b(x-.17,1.53,z,2.27,.12,1.72,tint)
    for(let k of [-1,1]){
      b(x-.17+k*1.23,1.19,z,.12,.79,1.66,glass,0,k*.41)
      b(x+k*2.14,.41,z,.15,.16,1.92,'#878476')
      b(x+k*2.145,.69,z,.06,.27,1,black)
      for(let j of [-1,1]){
        b(x-.17+k*1.21,1.19,z+j*.82,.08,.82,.07,tint,0,k*.41)
        b(x+2.14*k,.74,z+.68*j,.09,.21,.33,k<0?rust:bone)
        const dx=x+k*1.41,dz=z+j*.86
        c(dx,.345,dz,.36,.36,.29,black,16).rotation.x=1.57
        c(dx,.345,dz+j*.16,.21,.21,.07,iron).rotation.x=1.57
        c(dx,.345,dz+j*.2,.12,.12,.04,rust).rotation.x=1.57
      }
      b(x-.3,1.2,z+.82*k,.1,.63,.06,tint)
      b(x,.88,z+.91*k,3.8,.03,.03,bone)
      for(let j=0;j<34;j++)b(x-2+4*r(),.45+r()*.39,z+.903*k,.02+r()*.18,r()*.09,.014,rust)
    }
    for(let j=0;j<36;j++)b(x+r()*2-1,1.596,z+r()*1.5-.75,.05+r()*.22,.015,r()*.14,j%3?rust:wood,r()*3)
  }
  car(-7,10,'#657777')
  car(21,15.35,'#b29365')
  for(let i=0;i<405;i++)b(-40+r()*80,.018,10+(i%2)*6+r()*.96-.46,r()*.19,.018,r()*.15,[iron,wood,bone,rust][i%4],r()*6)
  batch(g)
  for(const {hinge} of doors)hinge.traverse(o=>{o.layers.set(1);o.castShadow=false})
  return (active,s,dt)=>{
   for(const {hinge,x,z} of doors){
    const dest=Math.abs(s.x-x)<1.4&&Math.hypot(s.x-x,s.z-z-3)<4.2?-1.44:0
    hinge.rotation.y=T.MathUtils.damp(hinge.rotation.y,dest,7,dt)
   }
   rooms.forEach(({building,outer,inner})=>{
    outer.visible=inner.visible=true
  })
  }
}
