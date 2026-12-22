import * as T from 'three'

// Original miniature joinery. A tile is one metre, positive Z faces the aisle.
// Materials and the unit cube are shared by every piece in the catalogue.
const cube=new T.BoxGeometry(), colours=new Map()
const ink=0x242321, iron=0x454544, ash=0x777065, pewter=0x928e81, bone=0xccc0ac, milk=0xe1d5bf,
      wood=0x73543e, oak=0x917158, honey=0xae8960, bark=0x503c30, dark=0x362b25, brass=0xbf9b59,
      sage=0x737763, olive=0x514e38, moss=0x414333, blue=0x586765, teal=0x394d4b, rust=0x874e39,
      brick=0x663d31, terra=0xac6646, wheat=0xc3aa75, gold=0xe5ab57, tomato=0xa34830
const signs=[-1,1]
function block(parent,x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
 if(!colours.has(c))colours.set(c,new T.MeshLambertMaterial({color:c}))
 const part=new T.Mesh(cube,colours.get(c))
 part.position.set(x,y,z);part.rotation.set(rx,ry,rz,'YXZ');part.scale.set(w,h,d)
 part.castShadow=part.receiveShadow=true
 parent.add(part)
 return part
}
export function furnish(id){
 const g=new T.Group()
 const name=id.replace(/^(prop|item|food)_/,'').replace(/_01$/,'').replaceAll('_',' ')
 g.name=id
 const b=(...a)=>block(g,...a)
 function add(key,x,y,z,scale=1,ry=0){
  const child=furnish(key)
  child.position.set(x,y,z);child.scale.setScalar(scale);child.rotation.y=ry;g.add(child)
  return child
 }
 function feet(x,z,h,c=bark,w=.07){
  for(const i of signs)for(const j of signs)b(i*x,h/2,j*z,w,h,w,c)
 }
 function planks(y,w,d,n,thick=.065){
  for(let i=0;i<n;i++){
   const z=(i-(n-1)/2)*d/n
   b(0,y,z,w,thick,d/n-.006,[oak,0x9c7754,0x86674c][i%3])
   b((i%3-1)*w*.19,y+thick/2,z,w*(.17+.11*(i%2)),.003,.012,i%2?honey:wood)
   for(const s of signs)b(s*(w/2-.06),y+thick/2,z,.021,.006,.021,ash)
  }
 }
 function stand(h,w,d,c=wood){
  feet(w/2-.075,d/2-.075,h-.05,c,.085)
  b(0,h-.124,0,w-.085,.12,d-.085,bark)
  planks(h-.034,w,d,Math.round(d*6))
 }
 function drawer(x,y,z,w,h,c){
  b(x,y,z,w,h,.044,c);b(x,y,z+.023,w-.055,h-.055,.016,wood)
  b(x,y,z+.045,.115,.036,.042,brass)
 }
 function jar(x,y,z,c,t=.17,r=.14){
  b(x,y+t*.45,z,r,t*.9,r,c)
  b(x,y+t*.92,z,r*.81,t*.16,r*.81,bark)
  b(x,y+t,z,r*.92,.026,r*.92,honey)
  b(x,y+t*.47,z+r*.5,r*.68,t*.32,.007,bone)
 }
 function tray(w,d,y,c){
  b(0,y+.017,0,w,.034,d,c)
  for(const i of signs){
   b(i*(w-.034)/2,y+.052,0,.034,.068,d,c)
   b(0,y+.052,i*(d-.034)/2,w-.068,.068,.034,c)
  }
 }
 switch(name){
 case 'shortwave':
  stand(.49,.9,.55)
  drawer(0,.365,.245,.74,.145,oak)
  b(.015,.682,0,.725,.37,.362,teal)
  b(.015,.875,0,.75,.043,.38,blue)
  b(.015,.684,.189,.673,.296,.036,ink)
  for(const i of signs)b(.015+i*.363,.686,0,.054,.404,.405,wood)
  for(let i=0;i<6;i++)b(-.267+i*.044,.686,.212,.021,.235,.024,ash)
  b(.163,.747,.219,.303,.092,.025,gold)
  for(let i=0;i<10;i++)b(.033+i*.029,.763,.236,.009,i%3?.023:.048,.009,wood)
  b(.21,.748,.24,.015,.091,.01,rust)
  for(const x of [.054,.257]){
   b(x,.61,.223,.093,.089,.058,pewter);b(x,.61,.258,.059,.062,.017,iron)
  }
  for(const i of signs)b(i*.118,.934,0,.027,.077,.042,iron)
  b(0,.975,0,.266,.029,.042,dark)
  b(-.314,1.107,-.092,.019,.47,.02,pewter,0,.24)
  b(-.367,1.336,-.092,.035,.045,.035,ink)
  break
 case 'exchange tray':
  stand(.36,.8,.54)
  tray(.73,.46,.36,teal)
  b(0,.415,0,.64,.027,.37,oak)
  for(const i of signs)b(i*.36,.454,0,.037,.052,.185,brass)
  add('ration',-.14,.431,.01,.84,.16)
  break
 case 'workbench':
  stand(.65,.98,.74)
  b(0,.18,0,.82,.063,.55,wood)
  for(let i=0;i<3;i++)b(-.205,.244+i*.063,.018,.4,.06,.35,i%2?wood:oak)
  drawer(.202,.505,.343,.39,.173,oak)
  for(const s of signs)b(s*.428,.782,-.32,.07,.362,.069,bark)
  b(0,.862,-.326,.882,.178,.049,wood)
  for(let i=0;i<4;i++){
   b(-.282+i*.131,.825,-.271,.028,.206, .029,i%2?iron:honey)
   b(-.282+i*.131,.905,-.27,.078,.048,.04,i%2?pewter:iron)
  }
  b(.317,.723,.219,.2,.15,.22,teal);b(.317,.804,.287,.222,.051,.057,iron)
  b(.317,.804,.139,.222,.051,.057,iron);b(.317,.737,.36,.262,.025,.03,pewter)
  add('hammer',-.135,.652,.092,.93,.41);add('fitting',.227,.652,-.145,.74)
  break
 case 'stove':
  feet(.299,.236,.169,iron,.082)
  b(0,.387,0,.763,.518,.632,iron)
  for(const y of [.165,.615])b(0,y,0,.827,.068,.692,ink)
  b(0,.4,.339,.574,.351,.053,ash);b(0,.4,.372,.505,.295,.035,ink)
  b(0,.41,.39,.398,.185,.019,brick)
  for(let i=-2;i<=2;i++)b(i*.079,.41,.408,.022,.198,.025,iron)
  b(.278,.402,.416,.062,.139,.058,brass)
  for(const x of [-.18,.18]){
   b(x,.656,.069,.281,.035,.259,ash);b(x,.672,.069,.24,.033,.216,iron)
  }
  b(.232,.83,-.206,.15,.38,.149,iron)
  for(const y of [.684,.93])b(.232,y,-.206,.185,.054,.185,ink)
  add('pot',-.165,.683,.078,.72)
  break
 case 'bed':case 'cot':{
  const cot=name==='cot', frame=cot?iron:bark
  feet(.366,.754,.358,frame)
  b(0,.299,0,.83,.139,1.64,frame)
  b(0,.417,0,.794,.126,1.57,cot?0xb2a78f:bone)
  for(const s of signs){
   b(s*.385,.31,0,.073,.156,1.628,cot?ash:wood)
   if(cot)for(const side of signs)b(0,.185,side*.676,.043,.69,.044,iron,0,s*1.085)
   else{
    b(s*.382,.412,-.807,.087,.824,.088,wood)
    b(s*.382,.84,-.807,.102,.066,.101,oak)
   }
  }
  if(!cot){
   for(let i=-3;i<=3;i++)b(i*.095,.572,-.807,.089,.373,.054,i%2?wood:oak)
   b(0,.76,-.807,.77,.075,.08,bark)
  }
  b(0,.523,-.572,.57,.085,.296,cot?bone:milk,-.06)
  b(0,.567,-.578,.495,.033,.235,cot?bone:milk,-.06)
  const wool=cot?sage:blue
  b(0,.495,.187,.84,.051,1.18,wool)
  for(const i of signs)b(i*.403,.434,.187,.041,.152,1.18,wool)
  b(0,.533,-.331,.845,.039,.151,cot?olive:teal)
  if(!cot)for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
   b(i*.157,.524,-.153+j*.205,.152,.015,.2,[0x7c8a81,0x6a7773,0x556363,0x94604a,0x6a7773][(i+2+j*2)%5])
  }
  for(const z of [.626,.698])b(0,.535,z,.843,.02,.032,cot?wheat:bone)
  break
 }
 case 'sink':
  feet(.321,.241,.171)
  b(0,.355,0,.78,.513,.61,teal)
  for(const i of signs){
   b(i*.192,.351,.318,.364,.452,.037,blue)
   b(i*.192,.351,.341,.287,.365,.013,0x65706b)
   b(i*.056,.467,.368,.036,.079,.04,brass)
  }
  b(0,.617,0,.862,.102,.72,bone)
  b(-.067,.672,.031,.564,.016,.43,ash);b(-.067,.682,.031,.488,.013,.354,blue)
  b(-.067,.692,.031,.078,.012,.077,iron)
  for(const i of signs)b(0,.692,i*.321,.85,.069,.064,milk)
  b(-.067,.791,-.263,.047,.236,.055,pewter)
  b(-.067,.912,-.165,.052,.047,.243,pewter)
  b(-.067,.881,-.054,.055,.066,.047,iron)
  for(const x of [-.2,.074])b(x,.739,-.246,.091,.083,.064,ash)
  b(.31,.68,.228,.157,.032,.37,sage);b(.31,.565,.389,.157,.227,.04,sage)
  b(.31,.489,.414,.16,.027,.015,bone)
  break
 case 'table':
  stand(.621,.925,.952)
  b(-.087,.627,0,.357,.012,.943,brick)
  for(const s of signs)b(-.087+s*.14,.635,0,.018,.006,.935,wheat)
  add('plate',-.067,.64,.153,.86);add('cup',.23,.626,.258,.82,.2)
  add('loaf',-.159,.64,-.213,.83,-.22)
  break
 case 'chair':case 'guest chair':case 'stool':{
  const stool=name==='stool',c=name==='guest chair'?sage:oak
  feet(.184,.178,.378,bark,.058)
  for(const x of [-.182,.182])b(x,.157,0,.045,.047,.371,wood)
  b(0,.391,0,.482,.075,.46,c)
  if(!stool){
   for(const i of signs)b(i*.187,.598,-.187,.056,.545,.056,wood)
   for(let i=-1;i<=1;i++)b(i*.085,.607,-.187,.033,.29,.038,c)
   b(0,.822,-.187,.46,.095,.076,c)
   if(name==='guest chair')b(0,.456,.023,.435,.063,.365,rust)
  }
  break
 }
 case 'sofa':
  feet(.265,.616,.165,bark)
  b(0,.221,0,.762,.227,1.445,brick)
  b(-.315,.491,0,.175,.566,1.459,brick)
  for(const s of signs){
   b(.033,.398,s*.299,.608,.146,.581,0x9e664d)
   b(-.195,.602,s*.297,.172,.37,.578,rust,0,.119)
   b(-.088,.617,s*.297,.026,.043,.045,brick)
   b(.006,.433,s*.654,.748,.326,.143,rust)
   b(.006,.608,s*.654,.751,.065,.155,0xa26c51)
  }
  b(-.014,.601,-.417,.165,.29,.281,wheat,.161,.282,.172)
  b(.186,.485,.323,.445,.038,.325,sage)
  b(.394,.367,.323,.035,.251,.325,sage)
  for(const z of [.209,.259])b(.414,.368,z,.011,.244,.02,bone)
  break
 case 'pantry':case 'shelf':case 'cabinet':case 'locker':{
  const pantry=name==='pantry',cabinet=name==='cabinet',locker=name==='locker'
  const height=pantry?1.17:locker?1.19:.957
  const c=locker?blue:cabinet?sage:wood
  feet(.316,.175,.115)
  b(0,height/2,-.209,.786,height,.059,locker?teal:bark)
  for(const s of signs)b(s*.366,height/2,0,.067,height,.459,c)
  for(let i=0;i<4;i++){
   const y=.081+(height-.081)*i/3
   b(0,y,0,.817,.063,.492,locker?blue:i===3?c:oak)
   if(i<3&&!cabinet&&!locker)for(let j=0;j<4;j++)
    jar(-.259+.174*j,y+.033,.034,[sage,rust,olive,wheat,teal][(i*2+j)%5],.149+.041*((j+i)%3),.132)
  }
  if(cabinet||locker)for(const s of signs){
   b(s*.188,height*.525,.233,.363,height-.122,.06,c)
   for(let i=0;i<3;i++)b(s*.188,height-.166-i*.056,.271,.225,.023,.022,iron)
   b(s*.046,height*.5,.292,.029,.143,.05,brass)
  }
  if(pantry)for(const x of [-.2,.02])jar(x,height+.032,0,terra,.173)
  break
 }
 case 'clock':
  b(0,.21,0,.37,.42,.102,bark)
  b(0,.217,.054,.314,.345,.028,milk)
  for(let i=0;i<12;i++)b(.13*Math.sin(i*Math.PI/6),.216+.139*Math.cos(i*Math.PI/6),.073,.021,.026,.014,iron)
  b(.043,.241,.085,.023,.112,.015,ink,0,-1.11)
  b(-.027,.265,.086,.018,.135,.017,ink,0,.52)
  b(0,.215,.099,.038,.038,.019,brass)
  break
 case 'key hook':case 'hook':case 'cup hook':case 'chair hook':
  b(0,.11,0,.407,.135,.055,wood)
  for(const x of [-.129,0,.129]){
   b(x,.087,.067,.029,.026,.109,brass);b(x,.106,.111,.027,.052,.024,brass)
  }
  if(name==='key hook')add('key',-.129,.087,.087,.54).rotation.x=1.57
  if(name==='cup hook')add('cup',.084,-.027,.094,.62)
  if(name==='chair hook')b(0,.028,.109,.128,.05,.086,iron)
  break
 case 'porch lamp':case 'lamp':case 'lamp glass':
  b(0,.157,0,.18,.209,.161,0xf6cd85)
  if(name!=='lamp glass'){
   b(0,.041,0,.242,.061,.219,iron)
   b(0,.279,0,.26,.055,.241,iron)
   b(0,.323,0,.173,.055,.154,name==='lamp'?brass:teal)
   for(const i of signs)for(const j of signs)b(i*.092,.157,j*.08,.023,.212,.022,ash)
   if(name==='porch lamp')b(0,.222,-.144,.079,.194,.133,iron)
  }
  break
 case 'drying rail':case 'dry rack':case 'drying rack':
  for(const i of signs){
   b(i*.362,.423,0,.06,.846,.06,wood)
   b(i*.362,.038,0,.089,.076,.446,bark)
   b(i*.362,.82,0,.061,.061,.419,oak)
  }
  for(const z of [-.162,0,.162])b(0,.828,z,.75,.032,.045,ash)
  for(let i=0;i<3;i++){
   const h=[.38,.287,.439][i], x=(i-1)*.213,c=name==='drying rack'?olive:name==='dry rack'?blue:[bone,rust,sage][i]
   b(x,.851,.076,.181,.046,.216,c);b(x,.838-h/2,.176,.18,h,.044,c)
   b(x,.899-h,.201,.18,.038,.01,name==='dry rack'?brass:wheat)
  }
  break
 case 'cistern':
  b(0,.49,0,.718,.942,.792,teal)
  b(0,.49,0,.803,.94,.695,teal)
  for(const y of [.081,.303,.715,.92]){
   b(0,y,0,.748,.059,.818,ash);b(0,y,0,.836,.059,.726,ash)
  }
  b(0,.97,0,.697,.047,.698,blue)
  b(-.121,1.011,0,.31,.059,.32,iron)
  b(.153,.522,.421,.094,.602,.052,bone);b(.153,.357,.455,.06,.25,.026,blue)
  b(-.133,.228,.445,.078,.08,.18,brass);b(-.133,.182,.505,.08,.112,.079,brass)
  break
 case 'seed bed':case 'garden bed':
  tray(.979,.966,0,wood)
  b(0,.074,0,.891,.111,.88,dark)
  for(const i of signs)b(i*.457,.121,0,.067,.135,.965,oak)
  for(const z of [-.282,0,.282]){
   b(0,.127,z,.833,.049,.137,bark)
   for(const x of [-.246,0,.246]){
    for(const s of signs)b(x+s*.031,.178,z,.074,.098,.066,s<0?sage:moss,0,-s*.51)
    if(name==='garden bed')b(x,.221,z,.076,.112,.089,olive)
   }
  }
  break
 case 'seed packet':
  b(0,.017,0,.23,.034,.308,bone);b(0,.038,-.094,.23,.019,.081,olive)
  for(const s of signs)b(s*.027,.045,.034,.047,.023,.113,sage,s*.461)
  break
 case 'pot':case 'plate':case 'bowl':case 'cup':case 'pan':case 'clean bowl':case 'wash bowl':case 'mixing bowl':{
  const pot=name==='pot',cup=name==='cup',pan=name==='pan',plate=name==='plate'
  const w=cup?.148:plate?.367:pot?.344:pan?.386:name==='wash bowl'?.57:.32
  const h=cup?.157:plate?.04:pot?.231:pan?.08:name==='mixing bowl'?.178:.117
  const c=pot||pan?iron:name==='wash bowl'?blue:name==='mixing bowl'?rust:bone
  b(0,h*.386,0,w*.813,h*.772,w*.813,c)
  b(0,h*.651,0,w,h*.32,w*.765,c)
  b(0,h*.649,0,w*.765,h*.33,w,c)
  for(const s of signs){
   b(s*w*.435,h*.83,0,.13*w,h*.34,w*.766,c)
   b(0,h*.831,s*w*.435,w*.766,h*.338,.13*w,c)
   if(pot)b(s*.203,h*.632,0,.098,.047,.069,bark)
  }
  b(0,h*.822,0,w*.744,.012,w*.744,pot?ink:cup?wood:plate?milk:pewter)
  if(cup)b(w*.58,.079,0,.051,.076,.047,teal)
  if(pan)b(.302,h*.698,0,.279,.042,.059,wood)
  if(pot){b(0,h,0,.312,.037,.312,ash);b(0,h+.04,0,.085,.043,.084,bark)}
  break
 }
 case 'hammer':
  b(0,.03,.021,.044,.06,.41,oak);b(0,.052,-.144,.206,.104,.074,iron);b(-.109,.052,-.144,.049,.074,.081,pewter)
  break
 case 'fitting':
  b(0,.058,0,.22,.099,.215,brass);b(0,.117,0,.126,.095,.133,ash)
  b(0,.17,0,.16,.041,.151,brass);b(0,.195,0,.096,.012,.098,ink)
  break
 case 'ration':
  b(0,.073,0,.248,.146,.179,rust)
  b(0,.074,0,.102,.158,.19,bone)
  b(0,.158,0,.077,.012,.076,olive)
  break
 case 'key':case 'cottage key':case 'line key':
  b(0,.023,.029,.037,.046,.249,brass)
  for(const s of signs){b(s*.06,.023,-.137,.033,.046,.121,brass);b(0,.023,-.137+s*.058,.13,.046,.028,brass)}
  b(.033,.023,.144,.095,.046,.041,brass)
  if(name!=='key')b(.033,.023,.081,.09,.046,.031,brass)
  if(name==='line key')b(0,.038,-.14,.092,.068,.088,teal)
  break
 case 'loaf':
  b(0,.056,0,.396,.112,.218,oak);b(0,.127,0,.35,.059,.196,honey)
  for(let i=-1;i<=1;i++)b(i*.097,.16,0,.035,.013,.156,wheat,.251)
  break
 case 'water pump':
  b(0,.054,0,.428,.108,.411,iron)
  b(0,.454,0,.227,.816,.235,teal)
  for(const y of [.145,.487,.81])b(0,y,0,.294,.078,.297,blue)
  b(0,.611,.234,.128,.132,.349,teal);b(0,.546,.36,.129,.161,.117,brass)
  b(0,.925,0,.182,.147,.19,blue);b(.177,.891,0,.067,.463,.088,iron,0,.696)
  b(.326,.684,0,.072,.217,.083,wood,0,.315)
  break
 case 'water gauge':case 'flood notch':
  b(0,.5,0,.163,1,.121,wood);b(0,.514,.065,.127,.884,.027,bone)
  for(let i=0;i<10;i++)b(-.017,.118+i*.085,.088,i%2?.046:.087,.024,.02,i>6?rust:ink)
  if(name==='water gauge'){b(.091,.375,0,.081,.693,.109,teal);b(.013,.391,.103,.191,.038,.026,rust)}
  break
 case 'relay':case 'filter case':
  b(0,.376,0,.626,.752,.46,teal)
  b(0,.381,.236,.558,.648,.041,blue)
  b(0,.777,0,.692,.072,.514,ash)
  if(name==='relay'){
   for(const x of [-.146,.146]){
    b(x,.569,.269,.22,.15,.033,ink);b(x,.576,.29,.179,.103,.017,bone)
    b(x,.564,.303,.015,.084,.014,iron,0,x*3)
   }
   for(const x of [-.193,0,.193]){
    b(x,.283,.292,.124,.237,.068,iron);b(x,.324,.355,.067,.115,.112,x?brass:rust,0,0,.36)
   }
  }else{
   for(let i=0;i<6;i++)b(0,.197+i*.073,.273,.443,.029,.036,iron)
   b(0,.636,.278,.196,.061,.055,brass)
   for(const x of [-.223,.223])b(x,.853,0,.131,.118,.143,pewter)
  }
  break
 case 'filter':
  b(0,.19,0,.212,.38,.215,blue)
  for(let i=0;i<6;i++)b(0,.075+i*.046,0,.247,.024,.247,bone)
  for(const y of [.038,.352])b(0,y,0,.278,.063,.268,iron)
  b(0,.409,0,.113,.06,.117,brass)
  break
 case 'guest book':case 'ledger':case 'marker log':case 'rubbing':case 'call sheet':case 'train order':case 'paper':case 'recipe':case 'note':{
  const book=['guest book','ledger','marker log'].includes(name)
  const wide=book?.57:.317, high=book?.079:.012
  if(book)b(0,.034,0,.611,.068,.436,name==='ledger'?rust:name==='marker log'?blue:bark)
  b(0,high-.009,0,wide,.018,.398,name==='rubbing'?ash:name==='note'?wheat:bone)
  if(book)b(0,high+.003,0,.012,.007,.4,oak)
  for(let i=0;i<(name==='paper'?0:6);i++){
   for(const j of book?signs:[0]){
    const length=.139+((i*7+id.length)%5)*.018
    b(j*.143-.096+length/2,high+.004,-.106+i*.044,length,.007,.012,i===0?brick:ash)
   }
  }
  if(name==='recipe'||name==='train order')b(.087,high+.009,.119,.067,.012,.069,rust,.14)
  if(name==='guest book'||name==='call sheet')b(.122,high+.018,.018,.022,.024,.293,wood,-.36)
  if(name==='marker log')b(.177,high+.011,0,.049,.018,.464,sage)
  if(name==='ledger')b(-.228,high+.012,.131,.06,.021,.06,brass)
  break
 }
 case 'pallet':case 'bridge span':case 'porch':case 'step':
  for(const s of signs)b(s*.355,.066,0,.094,.132,.94,bark)
  planks(.161,.972,name==='step'?.676:.95,name==='pallet'?5:7)
  if(name==='bridge span')for(const s of signs)b(s*.434,.214,0,.067,.067,.949,ash)
  if(name==='porch')b(0,.216,0,.61,.051,.358,olive)
  if(name==='step')b(0,.066,.383,.947,.128,.214,ash)
  break
 case 'crate':case 'parts crate':case 'fuel bin':case 'linen chest':case 'flour bin':case 'bread tin':{
  const tin=name==='bread tin',chest=name==='linen chest',closed=chest||tin||name==='crate'
  const c=chest?teal:tin?sage:wood,h=tin?.338:.52
  b(0,h/2,0,.722,h,.512,c)
  for(const i of signs){
   for(const j of signs)b(i*.334,h/2,j*.244,.073,h+.004,.066,tin?blue:bark)
   b(0,h*.596,i*.27,.19,.056,.053,iron)
  }
  if(closed){
   b(0,h+.034,0,.766,.068,.559,chest?blue:tin?pewter:oak)
   if(tin){b(0,h+.085,0,.179,.059,.076,iron);b(0,h*.367,.257,.259,.086,.017,bone)}
   else for(const i of signs){
    b(i*.21,h+.073,0,.062,.024,.549,ash)
    for(const j of signs)b(i*.21,h*.54,j*.28,.064,h*.97,.025,ash)
   }
   if(chest)b(0,h,.299,.096,.146,.051,brass)
  }else{
   b(0,h,0,.632,.026,.431,name==='flour bin'?bone:dark)
   if(name==='parts crate')for(let i=0;i<3;i++)add('fitting',(i-1)*.19,h,.028,.74,i*.3)
   else if(name==='flour bin')add('cup',.127,h,.02,.8,.29)
   else for(let i=0;i<3;i++)add('dry wood',0,h,-.115+.11*i,.76,.044*i)
  }
  break
 }
 case 'dispatch board':case 'timetable':case 'sign':case 'pass marker':
  if(name==='sign'||name==='pass marker'){
   b(0,.43,0,.1,.86,.103,bark)
   b(0,.69,.058,.778,.194,.08,name==='sign'?teal:wood)
   b(0,.687,.108,.478,.035,.018,bone)
   for(const i of signs)b(.207,.686+i*.03,.111,.109,.034,.017,bone,0,i*-.56)
   if(name==='pass marker')b(0,.891,0,.139,.094,.135,rust)
  }else{
   for(const i of signs)b(i*.339,.479,0,.074,.958,.086,bark)
   b(0,.643,.045,.878,.612,.064,wood)
   b(0,.648,.086,.794,.538,.022,teal)
   if(name==='timetable'){
    for(let i=0;i<6;i++)for(const j of signs)b(j*.188,.468+i*.068,.103,.262,.022,.016,i===5?wheat:bone)
   }else for(let i=0;i<4;i++){
    const x=-.275+i*.176
    b(x,.671+i%2*.047,.11,.144,.261,.021,i%2?wheat:bone,0,.06-i*.031)
    b(x,.761+i%2*.047,.129,.029,.026,.017,rust)
   }
  }
  break
 case 'signal lever':case 'semaphore':case 'relay mast':case 'post':case 'bell':case 'flag':{
  const h=name==='signal lever'?.27:.894
  b(0,.061,0,.267,.122,.264,ash);b(0,h/2,0,.103,h,.104,name==='post'?wood:iron)
  if(name==='signal lever'){
   b(.119,.508,0,.054,.576,.059,ash,0,-.419);b(.245,.792,0,.088,.157,.092,rust,0,-.419)
  }else if(name==='semaphore'){
   b(.137,.75,.089,.612,.123,.056,rust,0,.269);b(.316,.8,.127,.109,.122,.029,bone,0,.269)
   b(0,.72,.136,.134,.128,.048,ink)
  }else if(name==='relay mast'){
   for(let i=0;i<3;i++){
    const w=.669-i*.14
    b(0,.49+i*.19,0,w,.047,.048,wood)
    for(const j of signs)b(j*(w/2-.04),.544+i*.19,0,.055,.077,.078,blue)
   }
  }else if(name==='bell'){
   b(0,.88,.114,.067,.057,.34,bark);b(0,.772,.233,.171,.184,.178,brass)
   b(0,.677,.233,.231,.057,.232,honey);b(0,.624,.233,.066,.067,.066,iron)
  }else if(name==='flag'){
   for(let i=0;i<4;i++)b(.092+i*.102,.732-i*.015,i%2*.022,.104,.231,.035,i%2?rust:brick)
  }else b(0,.921,0,.155,.071,.155,oak)
  break
 }
 case 'drain grate':case 'grate':case 'stove grate':case 'mesh':{
  const w=name==='mesh'?.432:name==='stove grate'?.496:name==='grate'?.697:.889
  for(let i=-4;i<=4;i++){
   b(i*w/9,.038,0,w*.046,.037,w,iron)
   if(name==='mesh'||i%4===0)b(0,.016,i*w/9,w,.032,w*.055,name==='mesh'?pewter:ash)
  }
  if(name==='drain grate')for(const i of signs)b(i*w*.501,.038,0,.042,.076,w,ash)
  break
 }
 case 'barrier':case 'gate':case 'shutter':case 'grille':case 'barricade':case 'porch rail':case 'ladder':case 'plate rack':case 'tool rack':{
  const ladder=name==='ladder',plate=name==='plate rack',metal=name==='grille',width=ladder?.36:.823
  const h=plate?.296:name==='porch rail'?.57:.92,c=metal?iron:wood
  for(const s of signs)b(s*width/2,h/2,0,.073,h,.082,c)
  if(plate){
   b(0,.038,0,.876,.076,.28,bark)
   for(let i=-2;i<=2;i++)add('plate',i*.132+.015,.193,0,.76).rotation.z=1.48
  }else if(name==='tool rack'){
   for(const y of [.374,.761])b(0,y,0,width,.136,.072,oak)
   for(const [i,k] of ['pot brush','hammer','spade'].entries())add(k,(i-1)*.24,.583,.087,1.18).rotation.x=1.57
  }else if(name==='shutter'||ladder){
   for(let i=0;i<7;i++)b(0,.088+i*.124,.006,width,ladder?.044:.116,.056,ladder?oak:i%2?sage:olive)
  }else{
   for(const y of [h*.286,h*.838])b(0,y,.027,width,.086,.065,c)
   if(name==='barrier')for(let i=-2;i<=2;i++)b(i*.15,.773,.067,.074,.086,.018,i%2?milk:rust,0,-.218)
   else if(name==='barricade')for(const i of signs)b(0,.529,i*.071,.946,.119,.071,i>0?oak:bark,0,.489*i)
   else for(let i=-2;i<=2;i++)b(i*.143,h*.554,0,.041,h*.725,.041,metal?ash:oak)
  }
  break
 }
 case 'cart wheel':
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   b(0,.26+.226*Math.cos(a),.226*Math.sin(a),.073,.054,.128,iron,0,0,a)
   if(i<4)b(0,.26,0,.042,.428,.035,oak,0,0,i*Math.PI/4)
  }
  b(0,.26,0,.123,.094,.094,bark)
  break
 case 'cart axle':
  b(0,.075,0,.849,.077,.079,iron)
  for(const i of signs)b(i*.303,.076,0,.087,.151,.139,ash)
  break
 case 'cart':
  add('cart axle',0,.169,-.106,.953)
  for(const i of signs){
   add('cart wheel',i*.409,0,-.106,.93)
   b(i*.209,.296,.264,.057,.056,.472,wood)
   for(const h of [.402,.512])b(i*.302,h,-.106,.051,.091,.654,oak)
   b(0,.471,-.107+i*.306,.618,.19,.05,wood)
  }
  b(0,.303,-.106,.661,.081,.671,bark)
  break
 case 'canopy':case 'awning':case 'tin roof':{
  const posts=name==='canopy'
  if(posts)feet(.387,.372,.839,teal)
  const h=posts?.878:.099
  for(let i=-4;i<=4;i++)b(i*.105,h,0,.106,.047,.831,name==='awning'?i%2?bone:rust:i%2?blue:teal,0,0,.163)
  for(const i of signs)b(0,h+i*.061,-.372*i,.958,.061,.049,name==='awning'?brick:iron)
  break
 }
 case 'flue':case 'stove pipe':case 'gutter':case 'shutter rail':
  if(name==='flue'||name==='stove pipe'){
   const h=name==='flue'?.91:.453
   b(0,h/2,0,.168,h,.17,iron)
   for(const y of [.055,h-.083])b(0,y,0,.202,.063,.202,ash)
   if(name==='flue')b(0,h+.027,0,.279,.067,.267,ink)
  }else{
   b(0,.029,0,.902,.058,.108,ash)
   for(const i of signs)b(0,.073,i*.055,.903,.076,.028,iron)
   if(name==='gutter')b(.36,.098,0,.093,.198,.081,pewter)
  }
  break
 case 'stove flame':
  for(let i=-2;i<=2;i++){
   const h=.231-.044*Math.abs(i)
   b(i*.062,h/2,0,.069,h,.114,terra,0,i*.085);b(i*.062,h*.291,.043,.053,h*.56,.072,gold)
  }
  break
 case 'supper tray':
  tray(.727,.456,0,wood);add('supper',-.113,.034,0,.89);add('cup',.209,.034,.016)
  break
 case 'chopping board':case 'plank':case 'window board':case 'bench brace':case 'driftwood':{
  const w=name==='plank'?.465:name==='chopping board'?.472:.845
  b(0,.041,0,w,.082,name==='chopping board'?.307:.144,oak)
  b(.022,.083,.044,w*.692,.006,.015,honey)
  if(name==='window board')for(const i of signs)b(i*.333,.087,0,.043,.022,.041,iron)
  if(name==='bench brace')for(const i of signs)b(i*.319,.064,0,.112,.128,.179,ash)
  if(name==='driftwood')b(-.207,.073,-.089,.392,.085,.078,ash,-.611)
  if(name==='chopping board')b(.264,.046,0,.146,.069,.121,wood)
  break
 }
 case 'pass map':
  stand(.65,.79,.57)
  b(0,.655,0,.615,.018,.38,milk)
  for(let i=-2;i<=2;i++)b(i*.1,.667,.07*Math.sin(i),.134,.011,.025,rust,-.58*Math.cos(i))
  for(const i of signs)b(i*.281,.676,-.14,.045,.033,.046,brass)
  break
 case 'cover':case 'blanket':case 'linen':case 'cloth':case 'flag cloth':case 'bandage':{
  const w=name==='cover'?.82:name==='blanket'?.65:name==='bandage'?.18:.37
  const color=({blanket:rust,linen:bone,cloth:sage,cover:blue})[name]||milk
  for(let i=0;i<3;i++)b(.009*(i%2),.024+i*.046,0,w,.048,w*.72,i===1?pewter:color)
  for(const s of signs)b(s*w*.34,.144,0,w*.08,.012,w*.72,name==='bandage'?brick:wheat)
  if(name==='flag cloth')b(0,.154,0,.07,.012,.24,tomato)
  break
 }
 case 'hose':case 'wire':case 'strap':{
  const r=name==='hose'?.285:name==='wire'?.114:.163
  for(let i=0;i<12;i++){
   const a=Math.PI*i/6
   b(r*Math.sin(a),.035,r*Math.cos(a),r*.56,.066,.043,name==='hose'?teal:name==='wire'?terra:oak,a)
  }
  b(r,.039,.06,.085,.073,.082,brass);b(r,.041,.127,.058,.056,.087,iron)
  break
 }
 case 'handset':
  b(0,.1,0,.36,.066,.086,ink)
  for(const s of signs){b(.155*s,.065,0,.099,.083,.118,teal);b(.155*s,.016,0,.121,.032,.132,iron)}
  break
 case 'sack':case 'flour':case 'grain':case 'soil':case 'compost':{
  const a=name==='sack'?1:.55,c=name==='flour'?milk:name==='grain'?wheat:name==='soil'?bark:name==='compost'?olive:honey
  b(0,.213*a,0,.45*a,.426*a,.376*a,c)
  b(0,.481*a,0,.31*a,.146*a,.264*a,c)
  b(0,.567*a,0,.18*a,.05*a,.18*a,bark)
  b(0,.651*a,0,.28*a,.12*a,.238*a,c,.17)
  b(0,.232*a,.194*a,.266*a,.143*a,.018*a,bone)
  b(0,.233*a,.209*a,.121*a,.049*a,.018*a,rust)
  break
 }
 case 'socket':case 'call socket':case 'hinge':case 'gate latch':case 'shelter latch':{
  const socket=name.includes('socket')
  b(0,.12,0,.285,.24,.038,name==='call socket'?teal:ash)
  for(const x of [-.115,.115])for(const y of [.04,.2])b(x,y,.025,.026,.026,.025,ink)
  if(socket){
   b(0,.12,.032,.156,.15,.038,brass)
   for(const s of signs)b(.043*s,.12,.057,.027,.066,.018,ink)
  }else if(name==='hinge'){
   for(let i=0;i<4;i++)b(0,.031+i*.059,.039,.055,.056,.065,i%2?iron:pewter)
  }else{
   for(const s of signs)b(s*.076,.131,.061,.041,.102,.088,wood)
   b(.016,.135,.07,.32,.032,.045,iron);b(.13,.134,.117,.046,.048,.099,brass)
  }
  break
 }
 case 'dispatch tags':
  for(let i=-1;i<=1;i++)add('cart tag',i*.177,.004,0,1,.125*i)
  break
 case 'cart tag':case 'train seal':case 'bench token':case 'ledger pin':case 'warning pin':case 'needle':{
  if(name==='cart tag'){
   b(0,.018,0,.129,.036,.247,wheat)
   b(0,.042,-.086,.032,.013,.032,bark)
   for(let i=0;i<3;i++)b(0,.04,-.013+.029*i,.095,.009,.009,ink)
  }else if(name==='needle'){
   b(0,.016,0,.024,.032,.251,tomato);b(0,.021,.105,.053,.042,.04,brass)
  }else{
   const stamp=name==='train seal'||name==='bench token',r=stamp?.136:.062
   b(0,.044,0,.024,.088,.024,pewter)
   b(0,.103,0,r,.042,r,name==='warning pin'||name==='train seal'?tomato:brass,.785)
   if(stamp)b(0,.129,0,r*.72,.018,r*.22,bone)
  }
  break
 }
 case 'chalk':case 'chalk line':case 'chalk mark':
  b(0,.018,0,name==='chalk'?.136:.47,.036,.036,milk)
  if(name==='chalk mark')for(const s of signs)b(.153,.019,.048*s,.194,.035,.036,milk,-.62*s)
  break
 case 'seed jar':case 'jar':case 'preserves':
  jar(0,0,0,name==='jar'?blue:name==='preserves'?brick:honey,.217,.17)
  if(name==='seed jar')for(let i=-1;i<=1;i++)b(.041*i,.117,.098,.023,.056,.017,olive,0,.32*i)
  break
 case 'reeds':{
  const wild=id.startsWith('prop_')
  for(let i=-2;i<=2;i++){
   const h=(wild?.54:.32)+Math.cos(i*5)*.071
   b(.043*i,h/2,i%2*.057,.027,h,.026,i%2?wheat:olive,0,-i*(wild?.145:.026))
   b(.043*i+i*h*(wild?.145:.026),h,i%2*.057,.033,.083,.033,bark)
  }
  if(!wild)b(0,.158,0,.242,.043,.17,wood)
  break
 }
 case 'boots':case 'visitor boots':
  for(const i of signs){
   b(i*.082,.023,0,.135,.046,.252,ink)
   b(i*.082,.068,0,.131,.081,.244,wood)
   b(i*.082,.139,-.05,.131,.155,.138,bark)
   b(i*.082,.21,-.05,.145,.039,.158,name==='visitor boots'?rust:oak)
   b(i*.082,.23,-.05,.097,.011,.107,ink)
  }
  break
 case 'drift':
  for(let i=-2;i<=2;i++)b(i*.163,.048,0,.195,.28-.068*Math.abs(i),.72-.122*Math.abs(i),i%2?bone:milk,.057*i)
  break
 case 'canister':case 'bottle':case 'spare cell':case 'hand torch':{
  const can=name==='canister',torch=name==='hand torch',cell=name==='spare cell'
  const w=can?.316:cell?.184:.114
  b(0,.132,0,w,.264,can?.176:w,can?blue:cell?ink:torch?iron:0x64908e)
  for(const y of [.029,.23])b(0,y,0,w+.012,.023,can?.188:w+.012,can?teal:pewter)
  if(can){
   for(const i of signs)b(.038+i*.091,.296,0,.032,.092,.077,teal)
   b(.038,.342,0,.215,.036,.078,blue);b(-.117,.288,0,.07,.046,.077,honey)
  }else if(torch){b(0,.29,0,.159,.082,.159,ink);b(0,.336,0,.133,.014,.133,gold)}
  else if(cell){for(const s of signs)b(.052*s,.277,0,.044,.041,.061,s===1?rust:pewter)}
  else {b(0,.29,0,.067,.067,.067,blue);b(0,.333,0,.076,.036,.076,bone)}
  b(0,.133,can?.091:w*.51,w*.78,.083,.014,torch?teal:milk)
  break
 }
 case 'splint':case 'dry wood':case 'wet wood':case 'kindling':{
  const n=name==='kindling'?6:2
  for(let i=0;i<n;i++){
   const z=(i-(n-1)/2)*.224/n
   b(0,.046,z,.469,.092,.21/n,name==='wet wood'?dark:i%2?wood:oak)
   b(.234,.048,z,.013,.059,.166/n,wheat)
  }
  if(name==='splint')for(const s of signs)b(s*.145,.052,0,.056,.105,.245,bone)
  break
 }
 case 'poker':case 'spade':case 'pot brush':{
  b(0,.037,0,.034,.048,.431,name==='poker'?iron:oak)
  b(0,.034,.155,.056,.07,.159,bark)
  if(name==='spade'){b(0,.023,-.141,.173,.033,.145,ash);b(0,.017,-.216,.136,.025,.055,pewter)}
  else if(name==='pot brush'){for(let i=0;i<6;i++)b(0,.05,-.075-i*.027,.116,.093,.019,i%2?wheat:honey)}
  else b(.045,.032,-.194,.124,.039,.043,ink,-.32)
  break
 }
 case 'coal':case 'pebble':case 'seed':case 'dried pod':case 'brick':case 'shard':{
  const [w,h,d,c]=({coal:[.18,.125,.179,ink],pebble:[.098,.062,.084,ash],seed:[.043,.027,.069,wheat],'dried pod':[.072,.044,.233,honey],brick:[.264,.091,.114,rust],shard:[.097,.018,.142,blue]})[name]
  b(0,h*.44,0,w,h*.88,d,c);b(.06*w,h*.92,0,.72*w,.16*h,d*.76,c,name==='brick'?0:.183)
  break
 }
 case 'bucket':
  b(0,.111,0,.269,.222,.269,blue);b(0,.224,0,.283,.029,.283,pewter);b(0,.243,0,.229,.018,.229,teal)
  for(const s of signs)b(.151*s,.251,0,.018,.199,.018,iron)
  b(0,.348,0,.313,.021,.025,bark)
  break
 case 'carrot':case 'tomato':case 'kale':
  if(name==='carrot'){
   for(let i=0;i<4;i++)b(0,.05,-.085+i*.059,.041+i*.023,.047+i*.017,.061,terra)
   for(const s of signs)b(.026*s,.056,.151,.023,.027,.114,moss,s*.473)
  }else if(name==='kale'){
   for(let i=-2;i<=2;i++)b(.031*i,.077,0,.061,.155,.133,i%2?olive:sage,0,-i*.47)
  }else{b(0,.067,0,.149,.134,.149,tomato);b(0,.142,0,.087,.024,.066,moss,.42)}
  break
 case 'tea':case 'water':
  if(id.startsWith('item_')){jar(0,0,0,olive,.176,.143);b(0,.181,0,.143,.023,.143,brass)}
  else{add('cup',0,0,0);b(0,.139,0,.107,.012,.107,name==='tea'?brick:0x6999a7)}
  break
 case 'produce':
  add('tomato',.073,0,.042);add('carrot',-.095,0,.016,.92,.22);add('kale',.055,0,-.107,.81)
  break
 case 'supper':case 'soup':case 'salad':case 'hash':case 'cakes':case 'stew':{
  const bowl=['soup','salad','stew'].includes(name)
  add(bowl?'bowl':'plate',0,0,0)
  const y=bowl?.102:.046
  if(name==='cakes'){
   for(let i=0;i<3;i++)b(0,y+.018+i*.032,0,.206,.033,.206,i%2?wheat:honey,.26*i)
   b(0,y+.107,0,.084,.027,.069,gold)
  }else{
   b(0,y,0,.236,.034,.236,name==='soup'?terra:name==='salad'?sage:name==='stew'?brick:honey)
   const colors=name==='salad'?[sage,moss,tomato]:name==='hash'?[wood,wheat,terra]:[olive,gold,name==='supper'?milk:rust]
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)b(i*.074,y+.021,j*.072,.058,.032+.013*Math.cos(i*3+j),.064,colors[(i+2*j+3)%3],i*.32)
  }
  break
 }
 default: throw new Error('No model for '+id)
 }
 return g
}
