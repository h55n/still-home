export function validPickup(p){
 return p===undefined||!!p&&typeof p.inside==='boolean'&&
  [p.x,p.z,p.yaw,p.speed,p.steer,p.travel,p.fuel,p.hp].every(Number.isFinite)&&
  p.fuel>=0&&p.fuel<=100&&p.hp>=0&&p.hp<=100&&Math.abs(p.speed)<=10&&Math.abs(p.steer)<=1&&
  (p.inside||!p.speed)
}
