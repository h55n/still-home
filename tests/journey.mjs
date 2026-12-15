// In-page deterministic driver. Move across real tiles, never write state.
export function journey(){
 const R=window.review,p=R.state()
 function* go(x,z){
  const seen=new Set(),q=[[p.x,p.z,[]]]
  let path
  for(const [a,b,steps] of q){
   if(Math.max(Math.abs(a-x),Math.abs(b-z))===1){path=steps;break}
   for(const [i,j] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const k=(a+i)+','+(b+j)
    if(seen.has(k)||R.blocked(p,a+i,b+j))continue
    seen.add(k);q.push([a+i,b+j,[...steps,[i,j]]])
   }
  }
  if(!path)throw Error('No route '+x+' '+z)
  for(const [i,j] of path){
   const f=p.run.foe
   if(f.hp>0&&f.active&&Math.hypot(f.x-p.x,f.z-p.z)<3.9){
    for(let hit=0;hit<3&&f.hp>0;hit++){
     for(let wait=0;wait<36&&Math.hypot(f.x-p.x,f.z-p.z)>1.7;wait++)R.simulate(.04)
     if(Math.hypot(f.x-p.x,f.z-p.z)>1.7)break
     R.aim(p,Math.round(f.x),Math.round(f.z))
     if(p.run.action)R.simulate(.7)
     if(f.attack>=0&&f.attack<.4){R.action('f');R.simulate(.61)}
     R.action(' ');R.simulate(.43)
     if(p.day===1&&f.hp===1)yield 'fight'
     R.simulate(.43)
    }
   }
   if(p.run.action)R.simulate(1)
   R.move(p,i-j,-i-j,true)
   if(!p.walk)throw Error('Blocked '+[p.day,p.x,p.z,p.run.action?.id,p.screen,p.health])
   R.simulate(p.walk.duration+.001)
  }
  R.aim(p,x,z)
 }
 function use(k='e'){
  R.action(k)
  const a=p.work||p.task||p.run.action
  if(!a)throw Error('No action '+[p.x,p.z,p.face,p.day,p.minute,p.message,p.run.carry,p.bag.parts,p.water,p.screen])
  R.simulate(a.duration+.00001)
 }
 function* route(){
  yield 'opening'
  R.action('enter')
  yield 'zero'
  for(const d of [3,5,12,10]){R.simulate(d);yield 'intro-'+p.opening}
  use();yield 'discovery';use();use()
  for(let day=1;day<=30;day++){
   if(day===1){
    yield* go(20,21);use();use();use()
    yield* go(25,20);use();R.action('e');R.simulate(.75);yield 'repair';R.simulate(.75);use()
   }else{
    yield* go(52,18);use('q');use('q')
   }
   yield* go(35,17);use()
   if(p.water<9){yield* go(60,20);use()
   if(day===1)use()
   yield* go(25,23);use()}
   if(!p.run.fixed){yield* go(25,20);use('e')}
   if(!p.run.fixed)throw Error('No brace '+[day,p.bag.parts,p.run.carry,p.message,p.wound,p.health])
   yield* go(19,17);use('q')
   if(!p.plate)throw Error('No plate '+day)
   yield* go(21,19);use()
   if(p.thirst<60){yield* go(20,17);use('e');R.action('q');R.simulate(2.1)}
   yield* go(19,19);use();use()
   if(day===1)yield 'calm'
   if(day===30)yield 'last-night'
   yield* go(25,18)
   R.action('e');R.simulate(5)
   if(day===1)yield 'sleep'
   R.simulate(5.001)
   if(day===30)break
   if(p.screen!=='summary'||p.day!==day+1)throw Error('No dawn '+[day,p.day,p.screen,p.minute,p.run.action?.id,p.health])
   yield 'summary-'+day
   R.action('enter')
  }
  if(!p.outcome)throw Error('No outcome')
  R.simulate(1);yield 'ending'
  R.simulate(4);yield 'house'
  R.simulate(4);yield 'person'
  R.simulate(3);yield 'last-image'
  R.action('enter');yield 'second-run'
 }
 window.driver=route()
}
