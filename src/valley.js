// X and Z in world metres. Doors face the road or the approach from the south.
export const buildings=[
 {id:'neighbor',name:'The yellow house',x:-23,z:2},
 {id:'store',name:'The baker’s cottage',x:-11,z:24},
 {id:'station',name:'Vale Oil',x:20,z:24}
]
export const roomAt=(x,z)=>buildings.find(b=>Math.abs(x-b.x)<4&&Math.abs(z-b.z)<2.75)
export const revealAt=(x,z)=>roomAt(x,z)||buildings.find(b=>Math.abs(x-b.x)<1.35&&z-b.z>=2.75&&z-b.z<4)
export function condition(s){
 return Math.round(Math.max(0,Math.min(100,s.roof*.44+s.clean*.12+s.grid*.14+(s.reinforced||0)*8+(s.solar?3:0)+(s.capacity>12?3:0)-(s.breach?15:0))))
}
export function bulletin(s){
 const weather=s.weather+' over Alder Vale. '
 if(s.event)return 'Vale Oil relay · The Hollow is following the white lights up the road. It reaches the cottage at 22:00. '+(s.ward?'Your charm is humming.':'The house charm answers from inside. Press '+(s.settings.keys?.event||'F')+' to wake it.')
 if(s.breach)return 'The rafters are whistling. The patch kit is on the workbench by the bedroom. Spare parts are under the station counter.'
 if(s.day===1)return 'Vale Oil · Last transmission. White lights passed the pumps. Tomorrow night they’ll reach the cottage. The road from the porch runs past the pumps to our office. For tonight, the range has soup and the bed is made.'
 if(s.day===2)return 'Vale Oil · The Hollow comes tonight. A patch on the roof will help. Keep a part or some charge for the house charm. Rain fills the tank and waters the beds.'
 if(!s.grid||s.power<15)return 'The signal is fading. The porch cabinet still has a backup cell.'
 if(s.roof<60)return 'I can hear the loose slates over the music. The bench still has the old patch kit.'
 if(s.day>=30)return 'Thirty days on air. A light still comes on at Wren cottage each evening.'
 const leads=['The baker lived across the road west of the pumps. Her recipe is still in the kitchen.','The yellow house west of home had a full seed drawer.','Pip is on the rug again. The radio sounds better from the sofa.','The station keeps spare parts under the counter.','Cold nights are easier with heat from the porch cabinet.','The glasshouse holds summer even in winter.']
 return weather+(s.day===s.nextNight?'White lights at the pumps. Tonight will be rough.':leads[(s.day-3)%leads.length])
}
