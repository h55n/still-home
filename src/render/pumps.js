// Vale Oil. Local origin at the centre of the dispenser island, in metres.
// The two manifolds are double sided so neither side becomes a blank back.
export function pumps(g, kit) {
  const box = (...a) => kit.box(g, ...a)
  const cyl = (...a) => kit.cyl(g, ...a)
  const line = (...a) => kit.tube(g, ...a)
  const sides = [-1, 1]
  const half = Math.PI / 2

  // Raised concrete island and its painted kerbs.
  box('tile',0,.055,0,1.29,.11,5.43)
  for (const s of sides) {
    box('dark',s*.642,.035,0,.043,.062,5.46)
    box('paper',s*.644,.09,0,.038,.05,5.46)
    for (const z of [-2.48,-1.36,-.62,.22,1.94]) {
      box('rust',s*.665,.085,z,.008,.035,.038+Math.abs(z)*.026)
    }
    for (const a of sides) {
      const x=s*.438, z=a*2.47
      cyl('dark',x,.135,z,.123,.05)
      cyl('gold',x,.49,z,.067,.67)
      cyl('black',x,.53,z,.069,.098)
      cyl('black',x,.708,z,.069,.087)
      cyl('steel',x,.834,z,.072,.025)
      cyl('rust',x,.174,z,.075,.037)
    }
    // Edge beam, folded aluminium trim and an enamel fascia with peeling paint.
    for (const axis of [0,1]) {
      const edge = (m,y,h,t,dr=0) => axis
        ? box(m,0,y,s*(2.92+dr),4.64,h,t)
        : box(m,s*(2.268+dr),y,0,t,h,5.93)
      edge('dark',3.108,.261,.125)
      edge('cream',3.081,.137,.029,.063)
      edge('red',3.21,.126,.032,.064)
      edge('steel',3.281,.038,.162)
      edge('rust',3.011,.019,.14)
      const chip=(m,u,y,w,h)=>axis
        ?box(m,u,y,s*3.002,w,h,.007)
        :box(m,s*2.35,y,u,.007,h,w)
      for(let i=-2;i<=2;i++){
        const u=i*.94
        chip('dark',u,3.14,.007,.239)
        chip('steel',u+.036,3.236,.021,.022)
        const wear=.043+.034*Math.cos(2*i+s+axis)
        chip('rust',u+.029,3.226-wear,.028,wear*1.8)
        chip('rust',u+.044,3.192-wear,.012,wear*1.55)
        chip('cream',u-.1,3.158,.027+wear,.021)
      }
    }
  }
  // Standing-seam deck. Two pairs of open maintenance bays expose the
  // cross-bracing and the forecourt through the missing sheets.
  box('dark',0,3.088,0,2.19,.136,5.786)
  for(let j=-3;j<=3;j++) {
    box(j===-2?'steel':'paint',j*.308,3.173,0,.301,.044,5.735)
    box('steel',j*.308+.15,3.207,0,.023,.044,5.76)
    for (const a of sides)box('rust',j*.308+.14,3.197,a*2.66,.056,.006,.093+.042*(j+3))
  }
  for(const s of sides) {
    box('dark',s*1.096,3.112,0,.067,.166,5.82)
    for(const z of [-2.42,-.96,.96,2.42]) {
      box('steel',s*1.68,3.052,z,1.23,.103,.052)
    }
    for (const a of sides) {
      box('paint',s*1.67,3.126,a*1.67,1.104,.064,1.376)
      box('steel',s*1.69,3.172,a*1.67,.022,.048,1.376)
      for (const x of [1.11,2.17])box('steel',s*x,3.183,a*1.67,.027,.062,1.46)
      box('rust',s*1.91,3.163,a*1.136,.21,.009,.042)
    }
  }
  // A disused rain leader and drain grille between the two pumps.
  box('black',.33,.115,0,.35,.014,.414)
  for(let i=-4;i<=4;i++)box('steel',.33,.129,i*.044,.342,.016,.016)
  line('steel',[[.135,3,0],[.135,2.7,0],[.135,.473,0],[.137,.29,0],[.207,.205,0],[.29,.189,0]],.054)
  for(const h of [.31,1.35,2.84])cyl('rust',.135,h,0,.062,.036)
  for (const s of sides) {
    const z=1.45*s
    const column=.57*s
    box('dark',0,.196,column,.447,.172,.394)
    box('red',0,.469,column,.34,.454,.292)
    box('cream',0,1.812,column,.288,2.275,.232)
    box('steel',0,2.996,column,4.538,.111,.121)
    box('dark',0,2.918,column,.42,.104,.318)
    for(const a of sides){
      box('rust',a*.141,.731,column+.02,.016,.15,.063)
      line('steel',[[a*.12,2.56,column],[a*.64,2.971,column]],.021)
    }
    // Independent capped fluorescent lamps, each suspended on twin cords.
    box('steel',0,2.941,z,1.322,.053,.158)
    line('fluor',[[-.6,2.87,z],[.6,2.87,z]],.023)
    for(const a of sides){
      line('dark',[[a*.608,3.07,z],[a*.608,2.96,z]],.007)
      line('steel',[[a*.6,2.87,z],[a*.632,2.87,z]],.029)
      box('cream',a*.619,2.907,z,.031,.076,.059)
    }
    line('black',[[0,2.958,column],[.136,2.87,column+.25*s],[.336,2.899,z-.2*s],[.397,2.957,z]],.009)

    // Recessed meter housings, plinths, service plates and edge seams.
    box('dark',0,.182,z,.62,.146,1.012)
    box('rust',0,.284,z,.526,.084,.89)
    box('red',0,.681,z,.494,.783,.872)
    box('steel',0,1.078,z,.571,.069,.961)
    box('cream',0,1.394,z,.486,.597,.91)
    box('red',0,1.724,z,.548,.088,.975)
    box('paper',0,1.785,z,.563,.035,.985)
    for(const a of sides) {
      const face=(m,x,y,u,w,h,d)=>box(m,x*a,y,z+u*a,d,h,w)
      face('dark',.25,.69,0,.748,.657,.016)
      face('red',.261,.69,0,.72,.635,.019)
      face('cream',.274,.868,0,.698,.044,.008)
      for(let j=0;j<5;j++)face('black',.275,.436+j*.032,.146,.302,.012,.01)
      face('rust',.276,.415,-.306,.053,.094,.01)
      face('rust',.276,.449,-.286,.031,.118,.011)
      face('dark',.253,1.465,0,.744,.303,.035)
      face('black',.274,1.457,0,.691,.261,.018)
      face('green',.286,1.488,-.066,.47,.137,.013)
      kit.sign(g,s<0?'02.67':'04.19',a*.298,1.486,z-.063*a,.448,.108,half*a)
      face('gold',.286,1.483,.253,.085,.086,.013)
      for(let j=-2;j<=2;j++)face(j===2?'gold':'steel',.255,1.215,j*.118,.082,.06,.035)
      for(const h of [.41,.96])face('steel',.282,h,-.31,.024,.024,.014)
      // Free-hanging flexible hose, steel couplers and an angled dock.
      const u=.455*a
      const hose=(v,y)=>[a*v,y,z+u]
      line('black',[hose(.113,1.554),hose(.45,1.352),hose(.517,.63),hose(.442,.289),hose(.241,.214),hose(.139,.428),hose(.18,.937)],.021)
      line('steel',[hose(.113,1.554),hose(.211,1.498)],.031)
      box('dark',.171*a,1.062,z+u,.14,.335,.058)
      line('green',[[.18*a,.92,z+u*1.08],[.228*a,1.086,z+u*1.17],[.18*a,1.181,z+u*1.12]],.048)
      line('steel',[[.18*a,1.181,z+u*1.12],[.116*a,1.226,z+u]],.021)
    }
  }
}
