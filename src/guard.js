// Independent DOM surface so WebGL failures cannot obscure the recovery controls.
export function guard(canvas,clearInput){
 const banner=document.createElement('section')
 banner.id='graphicsFailure'
 banner.setAttribute('role','alertdialog')
 banner.innerHTML='<h2>Drawing interrupted</h2><p>Time and needs are paused. Retrying automatically.</p><p class="reason"></p><button>Retry drawing</button><button>Save and reopen</button>'
 document.body.append(banner)
 const ui=document.querySelector('#ui')
 const buttons=banner.querySelectorAll('button')
 let down=false,lost=false,next=0,attempt=0,probe=0,booted=false
 const pixel=new Uint8Array(4)
 function fail(error){
  if(!down||attempt<3)console.error('[Still Home] graphics failure',error)
  clearInput();down=true;ui.inert=true;banner.hidden=false
  banner.querySelector('.reason').textContent=lost?'Graphics connection lost. Waiting to reconnect.':String(error.message||error).slice(0,140)
  next=performance.now()+Math.min(4000,80*2**Math.min(6,attempt++))
 }
 banner.hidden=true
 buttons[0].onclick=()=>{if(!booted)location.reload();else next=0}
 const reconnect=()=>{lost=false;next=0}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;fail(new Error('WebGL context lost'))})
 canvas.addEventListener('webglcontextrestored',reconnect)
 window.addEventListener('keydown',e=>{
  if(!down)return
  e.stopImmediatePropagation()
  if(e.key==='Escape')buttons[0].click()
 },true)
 return {
  fail,
  get down(){return down},
  ready(save){
   booted=true
   buttons[1].onclick=()=>{if(save())location.reload();else banner.querySelector('.reason').textContent='Storage unavailable. Retry drawing to stay in this tab.'}
  },
  start(fn){
   buttons[1].hidden=true
   try{const v=fn();buttons[1].hidden=false;return v}catch(error){fail(error);throw error}
  },
  draw(renderer,fn,invalidate){
   if(lost||document.hidden||(down&&performance.now()<next))return false
   try{
    const gl=renderer.getContext()
    if(gl.isContextLost())throw Error('Graphics connection lost')
    if(down)invalidate()
    fn()
    if(gl.isContextLost())throw Error('Graphics connection lost')
    // Also catch a silently cleared framebuffer, including failed post shaders.
    if(down||performance.now()>=probe){
     const error=gl.getError()
     if(error!==gl.NO_ERROR)throw Error('WebGL error '+error)
     let lit=false
     for(const [x,y] of [[.5,.5],[.62,.42],[.35,.52],[.51,.35],[.73,.6]]){
      gl.readPixels(Math.floor(gl.drawingBufferWidth*x),Math.floor(gl.drawingBufferHeight*y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      if(pixel[0]+pixel[1]+pixel[2]>5){lit=true;break}
     }
     if(!lit)throw Error('No visible pixels in the scene')
     probe=performance.now()+500
    }
    document.getElementById('drawing')?.remove()
    if(down){banner.hidden=true;ui.inert=false;down=false;attempt=0}
    return true
   }catch(error){fail(error);return false}
  }
 }
}
