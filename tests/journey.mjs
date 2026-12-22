// In-page deterministic driver. Move across real tiles, never write state.
export function journey(){
 const R=window.review,p=R.state()
 function* go(x,z){
  const path=R.routeTo(p,{x,z},true)
  if(!path)throw Error('No route '+x+' '+z)
  for(const tile of path){
   const i=tile.x-p.x,j=tile.z-p.z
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
   // Wait at the kerb like the live route follower, without skipping a step.
   for(let ticks=0;!R.game.traffic.canStep(tile.x,tile.z);ticks++){
    if(ticks>=100)throw Error('Traffic blocked '+[p.x,p.z,tile.x,tile.z])
    R.simulate(.1)
   }
   R.move(p,i-j,-i-j,true)
   if(!p.walk)throw Error('Blocked '+[p.day,p.x,p.z,p.run.action?.id,p.screen,p.health])
   R.simulate(p.walk.duration+.001)
   if(p.x!==tile.x||p.z!==tile.z)throw Error('Missed step '+[tile.x,tile.z])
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
  use();yield 'discovery';R.simulate(1.501);R.simulate(1.501)
  for(let day=1;day<=30;day++){
   if(day===1){
    yield* go(20,21);use();R.simulate(1.501);R.simulate(1.501)
    yield* go(25,20);use();R.simulate(.75);yield 'repair';R.simulate(.751);R.simulate(1.501)
   }else{
    yield* go(52,18);use('q');use('q')
   }
   yield* go(35,17);use()
   if(p.water<9){yield* go(60,20);use()
   if(day===1&&p.progress.M02!==1)throw Error('No pump pickup')
   yield* go(25,23)
   if(day===1&&p.progress.M02!==2)throw Error('Return journey did not advance')
   use()
   if(day===1&&p.progress.M02!==3)throw Error('Water not delivered')}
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
