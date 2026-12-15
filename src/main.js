import {view} from './view.js'
import {newRun,begin} from './survival.js'
import {load} from './sim.js'
import './style.css'
const s=begin(load()||newRun()),game=view()
s.x=22;s.z=21;s.run.yaw=-Math.PI/2
document.querySelector('#drawing').remove()
game.render(s)
if(location.hash==='#review')window.review={game,state:()=>s,step:dt=>game.render(s,dt)}
