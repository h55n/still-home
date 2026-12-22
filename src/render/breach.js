import * as T from 'three'
import {block,batch} from '../blocks.js'

export function addWindow(region){
 const frame=new T.Group(),broken=new T.Group(),whole=new T.Group()
 const timber=0x63452e
 block(frame,0xbfa480,0,.4,0,1,.8,.18)
 for(const x of [-.46,0,.46])block(frame,timber,x,1.36,0,.07,1.16,.16)
 for(const y of [.8,1.37,1.94])block(frame,timber,0,y,0,1,.075,y===.8?.31:.18)
 const glass=new T.MeshStandardMaterial({color:0x91b7c1,transparent:true,opacity:.53,roughness:.12,side:T.DoubleSide})
 for(const x of [-.23,.23])for(const y of [1.09,1.65]){
  const pane=new T.Mesh(new T.PlaneGeometry(.41,.51),glass)
  pane.position.set(x,y,0);whole.add(pane)
  if(x<0&&y>1.3)broken.add(pane.clone())
  else for(let j=0;j<4;j++){
   const shard=new T.Mesh(new T.ConeGeometry(.062,.09+.09*Math.cos(j*4),3),glass)
   shard.position.set(x-.15+j*.098,y-.22,0);broken.add(shard)
  }
 }
 const sill=batch(frame)
 sill.add(whole,broken);sill.position.set(8.5,0,8.5)
 region.userData.walls[2].add(sill)
 const scatter=new T.Group()
 for(let j=0;j<23;j++){
  const bit=new T.Mesh(new T.TetrahedronGeometry(.035+(j%6)*.011),glass)
  bit.position.set(8.5+.62*Math.cos(j*2.44),.02,8.8+.083*(j%11));bit.scale.y=.23;bit.rotation.y=j
  scatter.add(bit)
 }
 region.add(scatter)
 region.userData.update=s=>{
  broken.visible=!!s.breach&&!s.run.fixed
  whole.visible=!broken.visible
  scatter.visible=!!s.shards
 }
}
