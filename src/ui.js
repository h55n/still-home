import * as sim from './sim.js'

const paths = {
  health: 'M12 21 3 12C-2 4 8 1 12 7 16 1 26 4 21 12Z',
  hunger: 'M12 21C6 21 2 9 8 8Q12 7 13 9C24 4 20 22 12 21ZM12 8Q12 2 18 2 18 7 12 8L9 3',
  thirst: 'M12 2Q5 11 5 14A7 7 0 0 0 19 14Q19 11 12 2ZM8 14Q8 17 11 18',
  energy: 'M14 2 5 14H11L10 22 19 10H13Z',
  morale: 'M12 22V12M12 15Q3 15 3 6Q12 6 12 15ZM12 11Q12 2 21 2Q21 11 12 11Z',
  night: 'M20 16A10 10 0 0 1 8 3 10 10 0 1 0 20 16Z',
  day: 'M7 12A5 5 0 1 0 17 12 5 5 0 1 0 7 12ZM12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
  home: 'M2 12 12 3 22 12M5 10V21H19V10M10 21V14H14V21',
  bag: 'M4 20V10Q4 5 9 5H15Q20 5 20 10V20Q20 22 18 22H6Q4 22 4 20ZM9 5V2H15V5M8 20V13H16V20M8 9H16',
  map: 'M2 5 9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',
  journal: 'M6 2H20V22H6Q3 22 3 19V5Q3 2 6 2ZM7 2V22M11 7H16M11 11H15',
  build: 'M5 11V7Q5 4 8 4H16Q19 4 19 7V11M6 18V21M18 18V21M5 18Q3 18 3 16V11H7V14H17V11H21V16Q21 18 19 18Z',
  pause:'M8 5V19M16 5V19',
}
const icon = key => `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`
const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad = n => String(Math.floor(n)).padStart(2,'0')
const clock = s => pad(s.minute / 60) + ':' + pad(s.minute % 60)
const titles = {pause:'Paused',settings:'Settings',keys:'Shortcuts',home:'Household',bag:'Pack',map:'Alder Vale',journal:'Journal',build:'Furnish',event:'Shelter',confirm:'Start again?',quit:'Leave the valley?',help:'Field guide',reload:'Load last save?'}
const shortcuts = {interact:'E',bag:'I',map:'M',journal:'J',home:'H',build:'B',event:'F'}
const marks = ['bag','map','journal','home','build','pause']
const btn = (action,label,detail='',disabled=false) => `<button data-act="${action}" ${disabled?'disabled':''}>${esc(label)}${detail?`<small>${esc(detail)}</small>`:''}</button>`

export function interfaceGame(api) {
  const ui = document.getElementById('ui')
  ui.innerHTML = '<div id="hud"></div><div id="overlay"></div><div role="status" id="notice"></div>'
  const hud = ui.children[0], overlay = ui.children[1], notice = ui.children[2]
  let screen = 'title', parent = 'title', resume = sim.load(), tipTimer, target, binding, lastHUD = ''
  const state = () => api.state()
  const cfg = () => state().settings
  function applyPrefs() {
    if (!Object.keys(shortcuts).every(k=>/^[A-Z]$/.test(cfg().keys?.[k]))) cfg().keys = {...shortcuts}
    ui.style.setProperty('--scale',(cfg().scale || 100)/100)
    ui.classList.toggle('largePrint',!!cfg().contrast)
  }
  function toast(message) {
    clearTimeout(tipTimer)
    notice.textContent = message || ''
    tipTimer = setTimeout(() => { notice.textContent = '' },4200)
  }
  function begin(s) {
    api.reset(s)
    applyPrefs()
    target = null
    open('')
    toast(`WASD to walk   ·   ${cfg().keys.interact} to interact   ·   Esc for the field guide`)
  }
  function open(id) {
    binding = null
    if ((id === 'settings' || id === 'help') && screen !== 'keys') parent = screen
    screen = id
    if (id === 'title') resume = sim.load()
    toast('')
    render()
    update()
  }
  function back() {
    if (binding) { binding = null; render(); return }
    const prev = {title:'title',settings:parent,help:parent,keys:'settings',confirm:'title',reload:'pause',quit:'pause'}
    open(prev[screen] ?? (screen ? '' : 'pause'))
  }
  function render(preserve=false) {
    const s = state(), prefs = cfg(), keys = prefs.keys
    const scroll = overlay.querySelector('.contents')?.scrollTop || 0
    const focus = document.activeElement?.dataset.act
    overlay.className = screen==='title'?'title':screen?'modal':''
    if (!screen) { overlay.innerHTML = ''; return }
    if (screen==='title') {
      overlay.innerHTML = `<main>
      <div class="eyebrow valley"><svg width="54" height="31" viewBox="0 0 54 31" stroke="currentColor" stroke-width="1.2" fill="none"><path d="M1 27H53M12 27V16L22 7L32 16V27M8 19L22 6L36 19M27 10V5H30V13M19 27V19H24V27M43 27V2M37 13L43 3L49 13M35 19L43 8L51 19M34 24L43 13L52 24M5 27V21M2 24L5 19L8 24"/></svg>Alder Vale</div>
      <h1>Still<br>Home</h1><p>The world ended. Life didn’t.</p>
      <nav>${resume?btn('continue','Continue',`Day ${resume.day}   ·   ${sim.season(resume)}   ·   ${clock(resume)}`):''}
      ${btn(resume?'confirm':'new','New game')}${btn('settings','Settings')}${btn('help','Field guide')}</nav></main>`
      return
    }
    let content = ''
    switch(screen) {
      case 'pause':
        content = btn('back','Resume')+btn('save','Save game')+btn('reload','Load last save','',!sim.load())+btn('help','Field guide')+btn('settings','Settings')+btn('quit','Return to title')
        break
      case 'confirm': content = '<p>A new game will replace your current story when the next save is made.</p>'+btn('new','Start a new game')+btn('back','Keep this story'); break
      case 'quit': content = btn('saveQuit','Save and return to title')+btn('title','Leave without saving')+btn('back','Cancel'); break
      case 'reload': content = '<p>Unsaved changes will be lost.</p>'+btn('continue','Load game')+btn('back','Cancel'); break
      case 'settings': {
        const choose = (key,name,values) => `<label>${name}<select data-pref="${key}">${values.map(v=>`<option ${prefs[key]==v?'selected':''}>${v}</option>`).join('')}</select></label>`
        const toggle = (key,name) => `<label>${name}<input type="checkbox" data-pref="${key}" ${prefs[key]?'checked':''}></label>`
        content = choose('difficulty','Difficulty',['Gentle','Standard','Hard'])+choose('length','Minutes per day',[10,20,30,45,60])+choose('quality','Graphics',['Low','High'])+choose('scale','Interface size (%)',[85,100,110,125])+toggle('motion','Smooth camera')+toggle('contrast','High contrast')+
        ['music','ambient','effects','ui'].map((key,i)=>`<label>${['Music','Ambience','Effects','Interface'][i]}<input type="range" min="0" max="1" step=".05" data-pref="${key}" value="${prefs[key]??.5}"></label>`).join('')+btn('keys','Change shortcuts')+btn('back','Done')
        break
      }
      case 'keys':
        content = Object.keys(shortcuts).map(key=>btn('key-'+key,(titles[key]||'Interact')+'   ·   '+(binding===key?'Press a letter…':keys[key]))).join('')+btn('defaults','Reset shortcuts')
        break
      case 'help':
        content = `<p>Walk with WASD or the arrows. Hold Shift to run. Scroll to zoom, or press C to hide the interface.</p>
          <p>Stand near something and press ${keys.interact}. Try making supper at the stove. Rest at your bed to see morning.</p>
          <p>Plant seeds in the garden. Rain waters outdoor beds. Check the tank and power supply before setting off. Use the map to mark a destination.</p>
          <p>Keep some supplies for repairs. When a warning appears, open Shelter to prepare. Time stops while a menu is open.</p>`+
          Object.keys(shortcuts).map(key=>`<label>${titles[key]||'Interact'}<kbd>${keys[key]}</kbd></label>`).join('')+btn('back','Back')
        break
      case 'build': content = '<p>Choose a piece, then move the ring with the mouse or arrow keys. R rotates and Enter confirms. Esc cancels.</p>'+['Fern','Lamp','Chair','Rug','Remove'].map(k=>btn('place-'+k,k==='Remove'?'Remove a placed piece':k)).join('');break
      case 'map': content = chart(s); break
      default:
        content = `<p class="summary">${esc(sim.summary(s,screen))}</p>` + sim.actions(s,screen).map((a,i)=>btn('do-'+i,a.label,a.detail,a.disabled)).join('')
    }
    const title = titles[screen] || api.sites.find(p=>p.id===screen)?.name || screen
    overlay.innerHTML = `<aside role="dialog" aria-label="${esc(title)}"><header><div><div class="eyebrow">Day ${s.day} &nbsp; / &nbsp; ${esc(sim.season(s))} &nbsp; / &nbsp; ${clock(s)}</div><h2>${esc(title)}</h2></div><button data-act="back" aria-label="Close">Esc &nbsp; ×</button></header><div class="contents">${content}</div></aside>`
    if (preserve) {
      overlay.querySelector('.contents').scrollTop = scroll
      if (focus) overlay.querySelector(`[data-act="${focus}"]`)?.focus({preventScroll:true})
    }
  }

  function chart(s) {
    const shown = api.sites.filter(p=>['store','farm','station','rail','pond','neighbor','tank','bench','plot0','bed'].includes(p.id))
    const pos = p => `left:${50+(p.x-p.z)*.5}%;top:${50+(p.x+p.z)*.5}%`
    return `<div class="chart"><div><i></i></div>${shown.map((p,i)=>`<button title="${esc(p.name)}" style="${pos(p)}" data-act="pin-${api.sites.indexOf(p)}">${i+1}</button>`).join('')}<b style="${pos(s)}"></b></div>
    <p>The gold dot is you. Choose a destination to track it.</p>`+
    (target?btn('clear','Clear destination'):'')+
    shown.map((p,i)=>btn('pin-'+api.sites.indexOf(p),`${i+1}   ·   ${p.name}`,`${Math.round(Math.hypot(p.x-s.x,p.z-s.z))} m${s.found?.includes(p.id)?'  ·  Visited':''}`)).join('')
  }

  function act(id) {
    api.sound()
    const s = state()
    if (id==='back') return back()
    if (id==='new') return begin({...sim.fresh(),settings:structuredClone(cfg())})
    if (id==='continue') {
      const loaded = sim.load()
      if (!loaded) return toast('No readable save found.')
      return begin(loaded)
    }
    if (id==='save'||id==='saveQuit') {
      if (!sim.save(s)) return toast('Could not save. Check local storage.')
      if (id==='saveQuit') open('title')
      else render(true)
      return toast('Game saved')
    }
    if (id.startsWith('do-')) {
      const a = sim.actions(s,screen)[Number(id.slice(3))]
      if (!a || a.disabled) return
      const result = a.run()
      render(true)
      return toast(result)
    }
    if (id.startsWith('key-')) { binding=id.slice(4);return render(true) }
    if (id==='defaults') { cfg().keys={...shortcuts};binding=null;return render(true) }
    if (id.startsWith('place-')) { open('');return api.place(id.slice(6)) }
    if (id.startsWith('pin-')||id==='clear') { target = api.sites[Number(id.slice(4))];if(id==='clear')target=null;return open('') }
    open(id)
  }

  ui.addEventListener('input', e => {
    const input = e.target, k = input.dataset.pref
    if (!k) return
    cfg()[k] = input.type==='checkbox'?input.checked:input.type==='range'||['length','scale'].includes(k)?Number(input.value):input.value
    applyPrefs()
  })
  ui.addEventListener('click', e => {
    if (api.placing()) return
    const button = e.target.closest('button[data-act]')
    if (button) act(button.dataset.act)
    else if (e.target===overlay && screen!=='title') back()
  })
  window.addEventListener('keydown',e => {
    if (e.altKey||e.ctrlKey||e.metaKey||e.repeat||api.placing()) return
    if (e.key==='Escape') {e.preventDefault();return back()}
    const key = e.key.toUpperCase(), keys = cfg().keys
    if (binding) {
      e.preventDefault()
      if (!/^[A-Z]$/.test(key)||'WASDCR'.includes(key)||Object.entries(keys).some(([k,v])=>k!==binding && v===key)) return toast('Choose an unused letter.')
      keys[binding]=key;binding=null;return render(true)
    }
    if (e.target.matches?.('select,input')) return
    if (screen && ['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault()
      const all = [...overlay.querySelectorAll('button:enabled,select,input')]
      const i = all.indexOf(document.activeElement)
      return all[(i+(e.key==='ArrowUp'?-1:1)+all.length)%all.length]?.focus()
    }
    const id = Object.keys(keys).find(k=>keys[k]===key)
    if (!id) return
    if (screen) {
      if (screen===id || (id==='interact' && api.nearest()?.id===screen)) back()
      return
    }
    const next = id==='interact'?api.nearest()?.id:id
    if (next) act(next)
    else toast('Move closer to interact.')
  })

  function update() {
    hud.hidden = !!screen
    if (screen) return
    const s=state(), p=api.nearest(), keys=cfg().keys
    let direction = ''
    if (target) {
      const x=target.x-s.x,z=target.z-s.z,d=Math.hypot(x,z)
      if (d<2) target=null
      else direction=`<div class="direction"><span style="transform:rotate(${Math.round(Math.atan2(x+z,x-z)*18)/18}rad)">→</span>${esc(target.name)} · ${Math.round(d)} m</div>`
    }
    const html = `<section class="time">${icon(s.minute>1140||s.minute<360?'night':'day')}<strong>${clock(s)}</strong><span>Day ${s.day} · ${esc(sim.season(s))}<br>${esc(s.weather)}</span></section>
      ${direction}
      ${s.warning?`<button class="warning" data-act="event"><kbd>${keys.event}</kbd>${esc(s.warning)}</button>`:''}
      <button class="vitals" data-act="home">${['health','hunger','thirst','energy','morale'].map((key,i)=>{
        const n=Math.round(s[key])
        return `<span title="${['Health','Fullness','Hydration','Energy','Morale'][i]} · ${n}%" class="${n<25?'low':''}">${icon(key)}<b><i style="width:${n}%"></i></b>${n}</span>`
      }).join('')}</button>
      <section class="tools">${marks.map(id=>`<button title="${titles[id]}" aria-label="${titles[id]}" data-act="${id}">${icon(id)}<small>${keys[id]||'Esc'}</small></button>`).join('')}</section>
      ${api.placing()?'<section class="prompt">R &nbsp; Rotate &nbsp; · &nbsp; Enter &nbsp; Place &nbsp; · &nbsp; Esc &nbsp; Cancel</section>':p?`<button class="prompt" data-act="${p.id}"><kbd>${keys.interact}</kbd>${esc(p.name)}</button>`:''}`
    if (html!==lastHUD) {hud.innerHTML=html;lastHUD=html}
  }
  applyPrefs()
  render()
  update()
  return {update,paused:()=>!!screen,open,toast}
}
