// Vale Oil. Floor-centred metres, the door opens on the +Z side.
export function shop(g,kit){
 const b=(...a)=>kit.box(g,...a)
 const c=(...a)=>kit.cyl(g,...a)
 const wire=(...a)=>kit.tube(g,...a)
 const sign=(...a)=>kit.sign(g,...a)
 const colors=['green','paper','rust','red','gold','cream']
 const bottle=(x,y,z,i)=>{
  const tint=colors[i%6],h=.166+(i%3)*.021
  c(tint,x,y+h/2,z,.044,h)
  c('paper',x,y+h*.53,z,.045,.064)
  c('dark',x,y+h+.025,z,.023,.05)
  c(i%2?'red':'gold',x,y+h+.052,z,.025,.013)
 }
 // Compressors, recessed display bays, hinges and bent stainless handles.
 const left=-2.95
 b('dark',-1.92,.08,-2.966,2.7,.16,.71)
 for(let i=0;i<3;i++){
  const x=left+.18+i*.86
  b('cream',x,1.04,-3.245,.85,1.88,.18)
  b('dark',x,1.06,-3.14,.8,1.64,.044)
  for(const dx of [-.401,.401])b('steel',x+dx,1.05,-2.914,.049,1.94,.68)
  b('cream',x,1.945,-2.92,.853,.215,.73)
  b('red',x,1.866,-2.546,.849,.032,.019)
  for(let j=0;j<5;j++){
   const y=.23+j*.315
   b('steel',x,y,-2.87,.788,.026,.534)
   b('white',x,y-.007,-2.595,.794,.035,.021)
   if((i+j)%4===2)continue
   for(let k=0;k<6;k++){
    if((i*5+k*7+j*3)%9<3)continue
    const px=x+(k-2.5)*.111
    if(j===0||j===3)bottle(px,y+.015,-2.73,i+j+k)
    else{
     c(colors[(i+j)%6],px,y+.104,-2.72,.046,.172)
     c('steel',px,y+.195,-2.72,.047,.011)
    }
   }
  }
  b('glass',x,1.018,-2.55,.748,1.597,.013)
  for(const dx of [-.382,.382])b('dark',x+dx,1.017,-2.531,.027,1.64,.033)
  wire('steel',[[x+.309,.65,-2.51],[x+.309,.696,-2.445],[x+.309,1.32,-2.445],[x+.309,1.361,-2.51]],.014)
  for(let j=0;j<4;j++)b('black',x,.08+j*.037,-2.589,.685,.018,.015)
 }
 sign('COLD   •   DRINKS',-1.9,1.973,-2.548,1.86,.13)
 // Two-tone mechanic's bench. A drawer is jammed partway out.
 for(const x of [.12,1.71,2.96])for(const z of [-3.151,-2.58])b('steel',x,.45,z,.064,.9,.065)
 b('wood',1.533,.895,-2.864,3.065,.094,.836)
 b('rust',1.533,.862,-2.438,3.054,.039,.024)
 b('paint',.993,1.406,-3.235,1.98,.878,.046)
 for(let i=0;i<7;i++){
  const x=.24+i*.201,y=1.72-i*.032
  c('steel',x,y-.156,-3.175,.017,.312)
  c(i%2?'red':'dark',x,y-.311,-3.175,.034,.154)
  wire('steel',[[x-.05,y,-3.165],[x,y-.042,-3.165],[x+.05,y,-3.165]],.013)
 }
 wire('black',[[1.53,1.72,-3.167],[1.605,1.111,-3.08],[1.842,1.217,-3.023],[1.741,1.66,-3.145]],.016)
 b('dark',2.589,.419,-2.852,.86,.81,.662)
 for(let j=0;j<5;j++){
  const y=.129+j*.146,z=-2.511+(j===3?.214:0)
  if(j===3)b('black',2.589,y,-2.411,.797,.082,.23)
  b('red',2.589,y,z,.821,.128,.03)
  b('steel',2.589,y+.023,z+.033,.542,.025,.039)
 }
 b('red',.462,1.048,-2.802,.581,.216,.31)
 wire('black',[[.35,1.16,-2.78],[.35,1.235,-2.78],[.568,1.235,-2.78],[.568,1.16,-2.78]],.013)
 for(let i=0;i<4;i++)bottle(2.434+i*.143,.944,-3.032,i)
 // Station chair, 450 mm seat height.
 for(const x of [.93,1.33]){
  wire('steel',[[x,.02,-2.032],[x,.422,-1.99],[x,.422,-1.6],[x,.02,-1.549]],.017)
  wire('steel',[[x,.418,-1.596],[x,.841,-1.521]],.016)
 }
 b('cloth',1.13,.416,-1.792,.492,.068,.474)
 b('wood',1.13,.773,-1.523,.497,.187,.045)
 // Low open cartons and the parts crate mark the collection point.
 for(let j=0;j<2;j++){
  const x=-2.565,z=-.49,y=j*.362
  b('dark',x,y+.034,z,.786,.067,.589)
  for(const d of [-1,1]){
   for(let k=0;k<3;k++)b('wood',x,y+.095+k*.105,z+d*.297,.862,.088,.039)
   b('wood',x+d*.41,y+.176,z,.045,.35,.589)
   for(const dz of [-.27,.27])b('rust',x+d*.38,y+.181,z+dz,.057,.358,.057)
  }
 }
 for(let i=0;i<6;i++)c(i%2?'steel':'gold',-2.845+i*.107,.64,-.472,.05,.234)
 sign('SPARES',-2.565,.554,-.16,.48,.118)
 // Till and worn counter on the left of the entry.
 const z=1.611
 b('dark',-2.156,.095,z,1.969,.172,.642)
 b('paint',-2.156,.514,z,2.047,.761,.693)
 b('wood',-2.156,.925,z,2.16,.086,.775)
 b('red',-2.156,.819,z+.354,2.037,.072,.02)
 for(let i=0;i<4;i++){
  b('wood',-2.898+i*.495,.516,z-.362,.475,.544,.031)
  b('steel',-2.898+i*.495,.662,z-.399,.14,.022,.04)
 }
 b('dark',-1.63,1.04,z,.446,.137,.391)
 b('cream',-1.63,1.171,z+.07,.409,.16,.205)
 b('black',-1.63,1.187,z+.177,.334,.072,.018)
 for(let j=0;j<3;j++)for(let i=0;i<6;i++)b(i===5?'red':'paper',-1.789+i*.062,1.118,z-.156+j*.049,.046,.022,.037)
 c('gold',-1.257,1.018,z,.06,.099)
 c('steel',-1.257,1.083,z,.025,.036)
 for(let i=0;i<4;i++)b('paper',-2.252,.973+i*.009,z+.02,.199,.009,.291,i*.118)
 for(let i=0;i<3;i++)bottle(-2.982+i*.14,.969,z-.121,i+3)
 // Freestanding gondola with a missing run of stock and visible shelf lips.
 for(const x of [.383,2.372])b('dark',x,.583,1.534,.045,1.157,.061)
 for(let j=0;j<4;j++){
  const y=.117+j*.326
  b('paint',1.378,y,1.534,2.047,.038,.675)
  for(const side of [-1,1]){
   b('rust',1.378,y+.013,1.534+side*.331,2.049,.049,.021)
   for(let i=0;i<10;i++){
    if((i*3+j+side+1)%7<2||j===3&&i>5)continue
    const x=.512+i*.187,h=.133+((i+j)%4)*.031
    b(colors[(j*2+Math.floor(i/3))%6],x,y+.021+h/2,1.534+side*.184,.157,h,.194)
    b('paper',x,y+.081,1.534+side*.284,.096,.035,.009)
   }
  }
 }
 // A throw mat, paint chips, abandoned receipts, trailing power lead.
 b('cloth',-.444,.007,2.859,1.12,.014,.753,-.071)
 for(let i=0;i<17;i++){
  const a=i*2.398,r=.32+.071*i
  b(i%4?'dark':'paper',.135+r*Math.cos(a),.008,.125+.55*r*Math.sin(a),i%4?.043:.13,.011,i%4?.027:.087,a)
 }
 wire('black',[[-3.22,.025,-1.083],[-2.94,.03,-1.67],[-2.326,.022,-1.514],[-2.129,.028,-1.849],[-2.458,.052,-2.548]],.012)
}
