import * as sim from './sim.js'

const paths = {
  health: 'M12 21 3 12C-2 4 8 1 12 7 16 1 26 4 21 12Z',
  hunger: 'M12 21C6 21 2 9 8 8Q12 7 13 9C24 4 20 22 12 21ZM12 8Q12 2 18 2 18 7 12 8L9 3',
  thirst: 'M12 2Q5 11 5 14A7 7 0 0 0 19 14Q19 11 12 2ZM8 14Q8 17 11 18',
  energy: 'M14 2 5 14H11L10 22 19 10H13Z',
  morale: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20M8 9v1m8-1v1M7.5 14q4.5 5 9 0',
  night: 'M20 16A10 10 0 0 1 8 3 10 10 0 1 0 20 16Z',
  day: 'M7 12A5 5 0 1 0 17 12 5 5 0 1 0 7 12ZM12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
  home: 'M2 12 12 3 22 12M5 10V21H19V10M10 21V14H14V21',
  bag: 'M4 20V10Q4 5 9 5H15Q20 5 20 10V20Q20 22 18 22H6Q4 22 4 20ZM9 5V2H15V5M8 20V13H16V20M8 9H16',
  map: 'M2 5 9 2 15 5 22 2V19L15 22 9 19 2 22ZM9 2V19M15 5V22',
  journal: 'M6 2H20V22H6Q3 22 3 19V5Q3 2 6 2ZM7 2V22M11 7H16M11 11H15',
  build: 'M5 11V7Q5 4 8 4H16Q19 4 19 7V11M6 18V21M18 18V21M5 18Q3 18 3 16V11H7V14H17V11H21V16Q21 18 19 18Z',
  pause:'M8 5V19M16 5V19',
}
const vitals = [['health','Health'],['hunger','Fullness'],['thirst','Hydration'],['energy','Energy'],['morale','Morale']]
const icon = key => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[key]||paths.health}"/></svg>`
const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pad = n => String(Math.floor(n)).padStart(2,'0')
const clock = s => pad(s.minute / 60) + ':' + pad(s.minute % 60)
const titles = {pause:'Paused',settings:'Settings',keys:'Shortcuts',home:'Household',bag:'Pack',map:'Alder Vale',journal:'Journal',build:'Furnish',event:'Shelter',confirm:'Start again?',quit:'Leave the valley?',reload:'Load last save?'}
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

  }
  function open(id) {
    ui.hidden=false
    binding = null
    if ((id === 'settings') && screen !== 'keys') parent = screen
    screen = id
    if (id === 'title') resume = sim.load()
    toast('')
    render()
    update()
  }
  function back() {
    binding = null
    const prev = {title:'title',settings:parent,keys:'settings',confirm:'title',reload:'pause',quit:'pause'}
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
      ${btn(resume?'confirm':'new','New game')}${btn('settings','Settings')}</nav></main>`
      return
    }
    let content = ''
    switch(screen) {
      case 'pause':
        content = btn('back','Resume')+btn('save','Save game')+btn('reload','Load last save','',!sim.load())+btn('settings','Settings')+btn('quit','Return to title')
        break
      case 'confirm': content = '<p>A new game will replace your current story when the next save is made.</p>'+btn('new','Start a new game'); break
      case 'quit': content = btn('saveQuit','Save and return to title')+btn('title','Leave without saving'); break
      case 'reload': content = '<p>Unsaved changes will be lost.</p>'+btn('continue','Load game'); break
      case 'settings': {
        const choose = (key,name,values) => `<label>${name}<select data-pref="${key}">${values.map(v=>`<option ${prefs[key]==v?'selected':''}>${v}</option>`).join('')}</select></label>`
        const toggle = (key,name) => `<label>${name}<input type="checkbox" data-pref="${key}" ${prefs[key]?'checked':''}></label>`
        content = choose('difficulty','Resource pressure',['Gentle','Standard','Hard'])+choose('length','Day length · minutes',[10,20,30,40,45,50,60])+choose('frequency','Night visits',['Rare','Regular','Frequent'])+choose('quality','Graphics',['Low','High'])+choose('scale','Interface size (%)',[85,100,110,125])+toggle('motion','Smooth camera')+toggle('contrast','High contrast')+
        ['music','ambient','effects','ui'].map((key,i)=>`<label>${['Music','Ambience','Effects','Interface'][i]}<input type="range" min="0" max="1" step=".05" data-pref="${key}" value="${prefs[key]??.5}"></label>`).join('')+btn('keys','Change shortcuts')
        break
      }
      case 'keys':
        content = Object.keys(shortcuts).map(key=>btn('key-'+key,(titles[key]||'Interact')+'   ·   '+(binding===key?'Press a letter…':keys[key]))).join('')+btn('defaults','Reset shortcuts')
        break
      case 'build': content = '<p>Choose a piece, then move the ring with the mouse or arrow keys. R rotates and Enter confirms. Esc cancels.</p>'+['Fern','Lamp','Chair','Rug','Remove'].map(k=>btn('place-'+k,k==='Remove'?'Remove a placed piece':k)).join('');break
      case 'map': content = chart(s); break
      default:
        content = `<p class="summary">${esc(sim.summary(s,screen))}</p>` + sim.actions(s,screen).map((a,i)=>btn('do-'+i,a.label,a.detail,a.disabled)).join('')
    }
    const title = titles[screen] || api.sites.find(p=>p.id===screen)?.name || screen
    panel(title,content)
    if (preserve) {
      overlay.querySelector('.contents').scrollTop = scroll
      if (focus) overlay.querySelector(`[data-act="${focus}"]`)?.focus({preventScroll:true})
    }
  }

  function panel(title,body) {
    overlay.innerHTML=`<aside role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <header><h2>${esc(title)}</h2><button data-act="back" aria-label="Close"><kbd>Esc</kbd> Close</button></header>
      <div class="contents">${body}</div><footer></footer></aside>`
    const rows=overlay.querySelector('.contents'),footer=overlay.querySelector('footer')
    const first=screen==='bag'?null:rows.querySelector(':scope > button:enabled')
    if(first && !first.textContent.startsWith('Clear bed') && !['map','keys','settings'].includes(screen))footer.append(first)
    else footer.innerHTML=btn('back','Done')
  }

  function chart(s) {
    const shown=api.sites.filter(p=>p.id==='bed'||s.seen.includes(p.id))
    const display=p=>p.id==='bed'?'Wren cottage':p.name.replace(/^The /,'')
    const pos = p => `left:${50+(p.x-p.z)*.5}%;top:${50+(p.x+p.z)*.5}%`
    return `<div class="chart"><div><i></i></div>${shown.map((p,i)=>`<button aria-label="${esc(display(p))}" title="${esc(display(p))}" style="${pos(p)}" data-act="pin-${api.sites.indexOf(p)}">${esc(display(p)[0])}</button>`).join('')}<b style="${pos(s)}"></b></div>
    <p>The small ring marks your position. Choose a place to follow it.</p>`+
    (target?btn('clear','Clear destination'):'')+
    shown.map((p,i)=>btn('pin-'+api.sites.indexOf(p),display(p),`${Math.round(Math.hypot(p.x-s.x,p.z-s.z))} m${s.found?.includes(p.id)?'  ·  Visited':''}`)).join('')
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
    if (api.placing()) { if(e.target.closest('[data-act=cancelPlacement]'))api.cancel();return }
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
      <button class="vitals" data-act="home">${vitals.map(([key,label])=>{
        const n=Number.isFinite(s[key])?Math.max(0,Math.min(100,Math.round(s[key]))):0
        return `<span data-stat="${key}" class="${n<25?'low':''}">${icon(key)}<strong>${label}</strong><b><i style="width:${n}%"></i></b><output>${n}</output>${n<25?'<em>Low</em>':''}</span>`
      }).join('')}</button>
      <section class="tools">${marks.map(id=>`<button title="${titles[id]}" aria-label="${titles[id]}" data-act="${id}">${icon(id)}<small>${keys[id]||'Esc'}</small></button>`).join('')}</section>
      ${api.placing()?'<section class="prompt"><kbd>R</kbd> Rotate · Enter to place <button data-act="cancelPlacement">Esc Cancel</button></section>':p?`<button class="prompt" data-act="${p.id}"><kbd>${keys.interact}</kbd>${esc(p.name)}</button>`:''}`
    if (html!==lastHUD) {hud.innerHTML=html;lastHUD=html}
  }
  applyPrefs()
  render()
  update()
  return {update,screen:()=>screen,paused:()=>!!screen,open,toast}
}
