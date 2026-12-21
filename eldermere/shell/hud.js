import {padHint, padGlyph} from './gamepad.js'

// The compass is camera-relative. Keep the last bearing when looking straight up.
export function northBearing(camera, heading = 0, last = heading) {
  const m = camera?.matrixWorld?.elements
  if (!m) return Number.isFinite(heading) ? heading : 0
  return m[8]*m[8] + m[10]*m[10] > .0001 ? Math.atan2(m[8], m[10]) : last
}

export function hudContext(people = {}) {
  const room = people.library
  const air = people.flight
  const study = people.memory
  if (people.mill?.active) return 'mill'
  if (study?.age >= 0) return study.open && study.age > 5.38 ? 'study' : 'armillary'
  if (room?.active) {
    if (!room.free && room.turnage >= 0) return 'reading'
    return room.guided ? 'following' : 'library'
  }
  if (air?.state === 'shrine') return (air.answer ?? -1) < 0 ? 'bells' : 'shrine'
  if (air?.active) {
    if (air.state === 'free') return 'flight'
    if (air.state !== 'glide') return 'transit'
    const distance = air.distance || 0
    const remaining = air.progress ? distance * (1 / air.progress - 1) : 0
    return distance >= 36 && remaining >= 97 - 1e-6 ? 'landing' : 'glide'
  }
  if (people.touring) return 'guided'
  return (people.mounted ?? people.riding) ? 'mounted' : 'walk'
}

const isAir = mode => ['flight','glide','landing','transit'].includes(mode)
const isStudy = mode => ['armillary','study','mill'].includes(mode)
const isIsland = mode => mode === 'bells' || mode === 'shrine'
const isRoom = mode => ['reading','following','library'].includes(mode)
const canLand = mode => mode === 'landing' || mode === 'flight'

// Deliberately keep required actions separate from optional hints.
export function hudCommands(mode) {
  if (isStudy(mode)) return [['E',mode === 'mill' ? 'Return' : 'Close']]
  if (mode === 'reading' || mode === 'transit') return []
  if (isRoom(mode)) return [['R',mode === 'following' ? 'Walk freely' : 'Follow the owl']]
  if (isIsland(mode)) return [['R','Fly home']]
  if (isAir(mode)) {
    const keys = []
    if (canLand(mode)) keys.push(['E','Land'])
    if (mode === 'flight') keys.push(['R','Glide'])
    return keys
  }
  if (mode === 'guided') return [['R','Stop ride']]
  return [['F',mode === 'mounted' ? 'Dismount' : 'Call Rowan'],['R','Guided ride']]
}

export function readingTime(title, text = '') {
  const words = (title + ' ' + text).trim().split(/\s+/).length
  return Math.min(9, Math.max(4.2, 1.25 + words * .29))
}

const art = {
  map: '<path d="M3 7l8-3 10 3 8-3v21l-8 3-10-3-8 3zM11 4v21M21 7v21"/><path d="M6 20q3-5 8-3t6-2l4-3" stroke-dasharray="1 2"/><path d="M24 8v6m-3-3h6M6 10l2 2-2 2-2-2z"/>',
  journal: '<path d="M5 6q5-3 11 1 6-4 11-1v19q-6-2-11 2-5-4-11-2zM16 7v20M2 9v19q8-2 14 1 6-3 14-1V9"/><path d="M8 10q2-1 5 0m-5 4q2-1 5 0m-5 4q2-1 5 0M21 6v10l2-2 2 2V6"/>',
  sound: '<path d="M5 22h22l-3-4-1-7a7 7 0 0 0-14 0l-1 7zM8 19h16M13 25q3 6 6 0M15 4V2h2v2"/><path class="hud-ring" d="M6 7q-4 4-3 9M26 7q4 4 3 9"/><path class="hud-strike" d="M3 3l26 26" stroke-width="2"/>',
  pause: '<path d="M9 6h4v20H9zM19 6h4v20h-4zM7 6h8m2 0h8M7 26h8m2 0h8"/><path d="M16 1v2m0 26v2M3 14l2 2-2 2m26-4-2 2 2 2"/>',
  up: '<path d="M5 22 16 11l11 11M9 12l7-7 7 7M16 12v16"/>',
  down: '<path d="m5 10 11 11 11-11M9 20l7 7 7-7M16 20V4"/>',
  dot: '<path d="M16 1q1 14 15 15-14 1-15 15Q15 17 1 16 15 15 16 1Z" fill="currentColor"/><path d="m7 7 18 18M7 25 25 7"/>'
}
const icon = name => `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${art[name]}</svg>`
const compass = `<div class="hud-compass" aria-hidden="true">
  <div class="hud-dial"><b>N</b><svg viewBox="0 0 60 60" fill="none" stroke="currentColor">
    <circle cx="30" cy="30" r="25" stroke-dasharray=".9 5.645"/>
    <path d="M30 7l-3 5 3-1 3 1z" fill="currentColor"/>
    <path d="M30 49v7M4 30h6m40 0h6M14 14l2 2m28 28 2 2m-32 0 2-2m28-28 2-2"/>
  </svg></div>
  <svg class="hud-eye" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-linejoin="round">
    <path d="M10 30q20-19 40 0-20 19-40 0Z" stroke-width="1.5"/>
    <path d="M14 29q16-10 32 0M17 36q13 11 26 0M30 15v3m-6-2 1 3m11-3-1 3"/>
    <circle cx="30" cy="30" r="6.7"/><circle cx="30" cy="30" r="3.2" fill="currentColor"/>
    <path d="m30 42 1.6 3-1.6 3-1.6-3Z"/>
  </svg>
</div>`
const quick = [
  ['book-button','map','Map','M','select'],
  ['journal-button','journal','Journal','J','dleft'],
  ['audio','sound','Sound','U',''],
  ['pause','pause','Pause','Esc','start']
]
const markup = `
  <div class="hud-top">
    ${compass}
    <div class="hud-actions" role="group" aria-label="Journey controls">
      ${quick.map(([id,shape,label,key])=>`<button id="${id}" type="button" aria-label="${label}" aria-keyshortcuts="${key==='Esc'?'Escape':key}"${id==='audio'?'':' aria-haspopup="dialog"'}>
        ${icon(shape)}<span class="hud-tip" aria-hidden="true"><span>${label}</span><kbd>${key}</kbd></span></button>`).join('')}
    </div>
  </div>
  <div id="notice" role="status" aria-atomic="true"><div class="hud-flourish">${icon('dot')}</div><span></span><i></i></div>
  <div class="hud-toast" role="status" aria-atomic="true">${icon('journal')}<div><b></b><span></span></div></div>
  <div class="hud-stick hud-left" hidden aria-hidden="true"><i></i></div>
  <div class="hud-stick hud-right" hidden aria-hidden="true"><i></i></div>
  <div class="hud-foot">
    <button type="button" id="prompt" hidden><kbd></kbd><span></span></button>
    <div class="hud-strip" id="guide" hidden></div>
    <div class="hud-strip" id="aloft" hidden></div>
    <div class="hud-strip" id="turn" hidden></div>
    <div id="touch" hidden>
      <i class="hud-touch-note"></i>
      <button type="button" aria-label="Descend" data-lift="-1" hidden>${icon('down')}<span>Down</span></button>
      <button type="button" aria-label="Rise" data-lift="1" hidden>${icon('up')}<span>Up</span></button>
      ${['E','F','R'].map(key=>`<button type="button" data-key="Key${key}" hidden></button>`).join('')}
    </div>
  </div>`

const shortText = {
  'Call Rowan':'Call', 'Dismount':'Get off', 'Guided ride':'Guide',
  'Stop ride':'Stop', 'Walk freely':'Walk', 'Follow the owl':'Follow', 'Fly home':'Home'
}

const rootStates = ['instrument','studying','airborne','sanctuary','transit','manual-flight','can-land','reading-room','reading','following']

function writeKey(node, key, device) {
  node.hidden = device === 'touch'
  if (device === 'pad') node.innerHTML = padHint(key)
  else node.textContent = key
}

function hintsFor(mode, locked, device) {
  const look = device === 'keyboard' && locked ? ['Esc','Pause'] : ['Click','Look']
  if (mode === 'study') return [['Click','Turn'],['Wheel','Zoom']]
  if (isStudy(mode) || mode === 'following' || mode === 'reading' || mode === 'transit') return []
  if (isAir(mode)) return [['WASD','Steer'],['Space','Rise'],['C','Descend']]
  if (mode === 'guided') return [look]
  if (mode === 'mounted') return [['WASD','Ride'],['Shift','Gallop'],look]
  if (mode === 'bells') return [['WASD','Approach the bells'],look]
  if (mode === 'walk') return [['WASD','Walk'],['Shift','Run'],look]
  return [['WASD','Walk'],look]
}

function touchHint(mode) {
  if (mode === 'study') return 'Drag to turn · Pinch to zoom'
  if (mode === 'bells') return 'Approach the bells'
  if (isAir(mode)) return 'Left to steer · Right to look'
  if (mode === 'guided' || mode === 'following') return 'Drag to look'
  if (isStudy(mode) || mode === 'reading') return ''
  return 'Left to move · Right to look'
}

export function makeHud(root, {onPause,onMap,onJournal,onMute,device:initialDevice,settings} = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const hud = doc.createElement('div')
  hud.id = 'hud'
  hud.innerHTML = markup
  root.append(hud)
  const find = selector => hud.querySelector(selector)
  const noticeBox = find('#notice'), toastBox = find('.hud-toast')
  const promptBox = find('#prompt'), compass = find('.hud-dial')
  const touch = find('#touch'), moveStick = find('.hud-left'), lookStick = find('.hud-right')
  const strips = [find('#guide'),find('#aloft'),find('#turn')]
  const lifts = [...touch.querySelectorAll('[data-lift]')]
  const touchKeys = [...touch.querySelectorAll('[data-key]')]
  const audio = find('#audio')
  const quickButtons = quick.map(([id])=>find('#'+id))
  const cleanup = []
  const liftOwners = new Map()
  const queue = []
  let game, mode, bearing = 0, locked = false, paused = false
  let device = initialDevice || (win?.matchMedia?.('(pointer: coarse)').matches ? 'touch' : 'keyboard')
  let hints = settings?.hints !== false, reduced = !!settings?.motion
  let action = '', caption = '', hintTime = 0, reading = 0, earning = 0
  let cinematic = false, disposed = false
  const listen = (target,type,fn,options) => {
    if (!target?.addEventListener) return
    target.addEventListener(type,fn,options)
    cleanup.push(()=>target.removeEventListener(type,fn,options))
  }
  const ready = () => !!game && !paused && !hud.hidden && !cinematic && !disposed
  const onTouch = () => device === 'touch'
  const button = (node,fn) => {
    node.onclick = e => {
      if (!ready() || node.hidden) return
      if (e.detail) node.blur()
      fn()
    }
  }
  const act = code => {
    if (!code || !ready()) return
    game.people.action(code)
  }
  function syncAudio() {
    const on = game?.audio?.enabled !== false
    const label = on ? 'Mute sound' : 'Enable sound'
    audio.setAttribute('aria-label',label)
    audio.setAttribute('aria-pressed',String(on))
    audio.querySelector('.hud-tip span').textContent = label
  }
  button(quickButtons[0],()=>onMap?.())
  button(quickButtons[1],()=>onJournal?.())
  button(quickButtons[2],()=>{ onMute?.();syncAudio() })
  button(quickButtons[3],()=>onPause?.())
  button(promptBox,()=>act(action))
  for (const b of touchKeys) button(b,()=>act(b.dataset.key))

  // Each finger owns its lift button until release. Opposing fingers cancel.
  function setLift() {
    let up = false, down = false
    for (const b of liftOwners.values()) {
      if (b.dataset.lift === '1') up = true
      else down = true
    }
    for (const b of lifts) b.classList.toggle('held',b.dataset.lift === '1' ? up : down)
    game?.people?.lift?.(Number(up)-Number(down))
  }
  function releaseLift(id) {
    if (liftOwners.delete(id)) setLift()
  }
  function stopTouch() {
    moveStick.hidden = lookStick.hidden = true
    if (!liftOwners.size) return
    const held = [...liftOwners]
    liftOwners.clear()
    setLift()
    for (const [id,b] of held) if (typeof id === 'number' && b.hasPointerCapture?.(id)) b.releasePointerCapture(id)
  }
  for (const b of lifts) {
    listen(b,'pointerdown',e=>{
      if (!ready() || b.hidden || e.button !== 0) return
      e.preventDefault()
      liftOwners.set(e.pointerId,b)
      // Some embedded touch views decline capture. The window release
      // listeners below still retire the finger if it leaves the button.
      try { b.setPointerCapture?.(e.pointerId) } catch {}
      setLift()
    })
    for (const name of ['pointerup','pointercancel','lostpointercapture']) listen(b,name,e=>{
      if (liftOwners.get(e.pointerId) === b) releaseLift(e.pointerId)
    })
    // A keyboard or switch can hold either control while a touch layout is active.
    listen(b,'keydown',e=>{
      if (!ready() || b.hidden || !['Enter','Space'].includes(e.code)) return
      e.preventDefault()
      e.stopPropagation()
      if (!e.repeat) { liftOwners.set(b,b); setLift() }
    })
    listen(b,'keyup',e=>{ if (e.code==='Enter'||e.code==='Space') releaseLift(b) })
    listen(b,'blur',()=>releaseLift(b))
  }
  for (const name of ['pointerup','pointercancel']) listen(win,name,e=>releaseLift(e.pointerId),true)
  listen(win,'blur',stopTouch)
  listen(win,'pagehide',stopTouch)
  listen(doc,'visibilitychange',()=>{if (doc.hidden) stopTouch()})

  // Input owns capture and the circular dead zone. Render its exact radius
  // and anchor, including the mobile look stick's sliding centre.
  function touchStick(side, state) {
    const stick = side === 'move' ? moveStick : lookStick
    if (!state || !ready() || !hints) { stick.hidden = true; return }
    const {x,y,dx,dy,radius} = state
    const diameter = 2*radius+'px'
    if (stick.style.width !== diameter) stick.style.width = stick.style.height = diameter
    stick.style.transform = `translate(${x-radius}px,${y-radius}px)`
    stick.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`
    stick.classList.toggle('extended',side === 'move' && Math.hypot(dx,dy) > radius*.968)
    stick.hidden = false
  }
  function bind(app) {
    if (game === app || disposed) return
    game = app
    syncAudio()
    switchMode(hudContext(app.people))
  }

  function wake(seconds = 6.6) {
    hintTime = hints ? seconds : 0
    hud.classList.toggle('hud-quiet',!hintTime)
  }
  function presentPrompt() {
    promptBox.hidden = !caption || isStudy(mode) || mode === 'transit'
    hud.classList.toggle('has-prompt',!promptBox.hidden)
    // One actionable target per key. Near Rowan, "Mount" replaces "Call".
    if (onTouch()) {
      const keys = hudCommands(mode)
      for (const b of touchKeys) {
        const key = keys.find(([letter])=>b.dataset.key === 'Key'+letter)
        b.hidden = !key || (!promptBox.hidden && b.dataset.key === action)
        if (!b.hidden) {
          b.textContent = shortText[key[1]] || key[1]
          b.setAttribute('aria-label',key[1])
        }
      }
    }
    if (promptBox.hidden) return
    writeKey(promptBox.firstElementChild,action.slice(3),device)
    promptBox.lastElementChild.textContent = caption
    promptBox.setAttribute('aria-keyshortcuts',action.slice(3))
  }
  function prompt(key = '', verb = '') {
    const k = String(key).toUpperCase().replace(/^KEY/,'')
    const code = /^[A-Z]$/.test(k) && verb ? 'Key'+k : ''
    const text = code ? String(verb) : ''
    if (action === code && caption === text) return
    action = code
    caption = text
    presentPrompt()
  }
  function hintChip(key,text,command) {
    const item = doc.createElement(command ? 'button' : 'span')
    const cap = doc.createElement('kbd'), label = doc.createElement('span')
    if (command) {
      item.type = 'button'
      item.dataset.key = 'Key'+key
      item.setAttribute('aria-keyshortcuts',key)
      button(item,()=>act(item.dataset.key))
    } else item.className = 'hud-advice'
    if (key === 'Click' || key === 'Esc') item.dataset.look = ''
    writeKey(cap,key,device)
    label.textContent = text
    item.append(cap,label)
    return item
  }
  function controls() {
    hud.dataset.device = device
    hud.dataset.mode = mode
    const touchMode = onTouch()
    const inspect = isStudy(mode)
    const flying = isAir(mode)
    const allowLift = touchMode && flying && mode !== 'transit'
    const row = strips[inspect ? 2 : flying ? 1 : 0]
    for (const strip of strips) strip.hidden = true
    touch.hidden = !touchMode || mode === 'reading' || mode === 'transit'
    if (touchMode) {
      touch.firstElementChild.textContent = touchHint(mode)
    } else if (mode !== 'reading' && mode !== 'transit') {
      const tips = hintsFor(mode,locked,device).map(([k,v])=>hintChip(k,v,false))
      const commands = hudCommands(mode).map(([k,v])=>hintChip(k,v,true))
      row.replaceChildren(...tips,...commands)
      row.hidden = !row.childElementCount
    }
    for (const b of lifts) b.hidden = !allowLift
    if (!allowLift && liftOwners.size) stopTouch()
    for (let i=0;i<quick.length;i++) {
      const key=quick[i][3], pad=quick[i][4]
      const kbd = quickButtons[i].querySelector('kbd')
      kbd.hidden = touchMode || (device === 'pad' && !pad)
      if (device === 'pad' && pad) kbd.innerHTML = padGlyph(pad)
      else kbd.textContent = key
    }
    presentPrompt()
  }
  function switchMode(next) {
    if (mode === next) return
    mode = next
    const classes = [isStudy(mode),mode==='study',isAir(mode),isIsland(mode),
      mode==='transit',mode==='flight',canLand(mode),isRoom(mode),mode==='reading',mode==='following']
    rootStates.forEach((name,i)=>root.classList.toggle(name,classes[i]))
    if (isStudy(mode) || mode === 'reading' || mode === 'transit') stopTouch()
    controls()
    wake()
  }

  // Timers run on the game clock, so a cutscene or menu never consumes
  // the time a player needs to read a passage.
  function notice(title = '', subtitle = '') {
    reading = title ? readingTime(title, subtitle) : 0
    if (title) {
      noticeBox.querySelector('span').textContent = title
      noticeBox.querySelector('i').textContent = subtitle
    }
    noticeBox.classList.toggle('visible',!!reading)
    hud.classList.toggle('has-notice',!!reading)
  }
  function toast(title, subtitle = '') {
    if (title && typeof title === 'object') {
      subtitle = title.subtitle || title.detail || ''
      title = title.title
    }
    if (!title) {
      earning = 0
      queue.length = 0
      toastBox.classList.remove('visible')
      return
    }
    if (earning && toastBox.querySelector('b').textContent === title &&
      toastBox.querySelector('span').textContent === subtitle) return
    if (queue.some(t=>t.title === title && t.subtitle === subtitle)) return
    queue.push({title,subtitle})
  }
  function advance(dt) {
    if (reading > 0) {
      reading = Math.max(0,reading-dt)
      if (!reading) notice()
    } else if (earning > 0) {
      earning = Math.max(0,earning-dt)
      if (!earning) toastBox.classList.remove('visible')
    } else if (queue.length && !isStudy(mode) && mode !== 'reading' && mode !== 'transit') {
      const next = queue.shift()
      toastBox.querySelector('b').textContent = next.title
      toastBox.querySelector('span').textContent = next.subtitle
      toastBox.classList.add('visible')
      earning = Math.max(3.6,readingTime(next.title,next.subtitle)-.6)
    }
    if (hintTime > 0 && !reading && !caption) {
      hintTime = Math.max(0,hintTime-dt)
      if (!hintTime) hud.classList.add('hud-quiet')
    }
  }
  function update(people, dt = 0, vision) {
    if (paused || disposed) return
    switchMode(hudContext(people))
    const filming = !!vision?.ascent || root.classList.contains('cinematic')
    if (filming !== cinematic) {
      cinematic = filming
      hud.classList.toggle('hud-filming',cinematic)
      if (cinematic) stopTouch()
    }
    if (cinematic) return
    advance(Math.max(0,dt))
    if (hud.hidden || isStudy(mode) || mode === 'reading') return
    const next = northBearing(game?.camera,people?.heading,bearing)
    if (Math.abs(next-bearing) > .003) {
      bearing = next
      compass.style.setProperty('--bearing',bearing.toFixed(4)+'rad')
    }
  }
  function mouseLook(active) {
    if (locked === !!active) return
    locked = !!active
    if (device !== 'keyboard') return
    controls()
    wake(3.5)
  }
  function setDevice(value) {
    if (value === device || !['pad','keyboard','touch'].includes(value)) return
    if (value !== 'touch') stopTouch()
    device = value
    controls()
    wake()
  }
  function setSettings(value = {}) {
    const was = hints
    if (value.hints != null) hints = !!value.hints
    if (value.motion != null) reduced = !!value.motion
    if (!hints) moveStick.hidden = lookStick.hidden = true
    hud.classList.toggle('hud-reduced',reduced)
    hud.classList.toggle('hud-hints-off',!hints)
    if (was !== hints) wake()
  }
  function setPaused(flag) {
    paused = !!flag
    if (paused) stopTouch()
    hud.inert = paused
    hud.classList.toggle('hud-paused',paused)
  }
  function toggle(visible) {
    hud.hidden = typeof visible === 'boolean' ? !visible : !hud.hidden
    if (hud.hidden) stopTouch()
    else wake()
    return !hud.hidden
  }
  function dispose() {
    if (disposed) return
    disposed = true
    stopTouch()
    cleanup.splice(0).forEach(off=>off())
    rootStates.forEach(name=>root.classList.remove(name))
    hud.remove()
  }
  switchMode('walk')
  setSettings(settings)
  return {
    bind,update,prompt,notice,toast,mouseLook,touchStick,syncAudio,setDevice,setSettings,setPaused,toggle,dispose,
    get visible(){return !hud.hidden}, get mode(){return mode}, element:hud
  }
}
