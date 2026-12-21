// Use positions on the standard layout. The legends on two controllers
// can be reversed even though the same physical button means confirm.
const names = {
  bottom:'Bottom button', right:'Right button', left:'Left button', top:'Top button',
  up:'D-pad up', down:'D-pad down', dleft:'D-pad left', dright:'D-pad right',
  dpad:'D-pad', zoom:'D-pad up or down', ls:'Left stick', rs:'Right stick',
  lb:'Left shoulder', rb:'Right shoulder', lt:'Left trigger', rt:'Right trigger',
  start:'Start', select:'View / Select'
}
const faces = ['bottom','right','left','top']
const arrows = ['up','dright','down','dleft']
const shoulders = ['lb','rb','lt','rt']
function symbol(id) {
  if (faces.includes(id)) {
    return [[12,19],[19,12],[5,12],[12,5]].map(([x,y],i) => {
      const chosen = faces[i]===id
      return `<circle cx="${x}" cy="${y}" r="${chosen?3.8:2.9}" ${chosen?'fill="currentColor"':'opacity=".7"'}/>`
    }).join('')
  }
  if (arrows.includes(id) || id==='dpad' || id==='zoom') {
    const arrow = n => `<path d="M12 2.6 9 6.2V9h6V6.2Z" fill="currentColor" stroke="none" transform="rotate(${90*n} 12 12)"/>`
    return '<path d="M8 2h8v6h6v8h-6v6H8v-6H2V8h6Z"/>' +
      (id==='dpad'?'':id==='zoom'?arrow(0)+arrow(2):arrow(arrows.indexOf(id)))
  }
  if (shoulders.includes(id)) {
    return shoulders.map((key,i) => {
      const path = i<2?'M2 9V8q0-5 5-5h3v6Z':'M2 12h8v4l-3 5H4q-2 0-2-2Z'
      return `<path d="${path}" ${i%2?'transform="translate(24 0) scale(-1 1)"':''} ${key===id?'fill="currentColor"':'opacity=".68"'}/>`
    }).join('')
  }
  if (id==='start') return '<path d="M4 6h16M4 12h16M4 18h16"/>'
  if (id==='select') return '<path d="M5 15H2V4h13v3"/><rect x="8" y="9" width="14" height="11" rx="1"/>'
  return `<circle cx="12" cy="12" r="10"/><text x="12" y="17" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="currentColor" stroke="none" text-anchor="middle">${id==='ls'?'L':'R'}</text>`
}

const glyphs = new Map(Object.entries(names).map(([id,label]) => [
  id, `<span class="pad-glyph pad-icon" role="img" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" width="1.35em" height="1.35em" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${symbol(id)}</svg></span>`
]))
export const padGlyph = id => glyphs.get(id) ?? ''

const hints = new Map(Object.entries({
  WASD:'ls', WS:'ls', AD:'ls', MOVE:'ls', CLICK:'rs', LOOK:'rs', DRAG:'rs', WHEEL:'zoom',
  SHIFT:'rt', SHIFTLEFT:'rt', SHIFTRIGHT:'rt', Z:'lt', X:'lb', SPACE:'rb', C:'lb',
  E:'bottom', ENTER:'bottom', F:'top', R:'left', T:'left', G:'dright', SHIFTG:'rt dright',
  ESC:'start', ESCAPE:'start', BACK:'right', M:'select', N:'select', MAP:'select', J:'dleft', JOURNAL:'dleft'
}))
export function padHint(key) {
  const name = String(key).toUpperCase().replace(/[\s+]/g,'').replace(/^KEY/,'')
  return hints.get(name)?.split(' ').map(padGlyph).join('') ?? ''
}

const clamp = (v,low,high) => Math.max(low,Math.min(high,v))
const finite = (v,fallback=0) => Number.isFinite(v)?v:fallback
const bit = i => 1<<i
const rest = Object.freeze({x:0,z:0,strength:0,fast:false,trot:false,canter:false,lift:0,lookX:0,lookY:0,zoom:0})

// The shell owns the poll, including while the world is loading or paused.
// A scene can recreate its player controls without creating new listeners.
let current = null
export const gamepad = {
  read:() => current?.read() ?? rest,
  clear:() => current?.clear(),
  rumble:(...args) => current?.rumble(...args) ?? false
}

function stick(out,axes,i,dead,look) {
  const x = clamp(finite(axes?.[i]),-1,1), y = clamp(finite(axes?.[i+1]),-1,1)
  const length = Math.hypot(x,y)
  const amount = clamp((length-dead)/(.985-dead),0,1)
  // Radial response keeps a diagonal pointing in the same direction through
  // the entire throw. A longer fine-control region helps when framing a view.
  const gain = amount * (look ? .24+.76*amount*amount : .74+.26*amount)
  out.x = gain ? x*gain/length : 0
  out.y = gain ? y*gain/length : 0
  out.size = gain
  if (!amount) out.blocked = false
  out.intent = !out.blocked && amount > (out.engaged ? .035 : .095)
  out.fresh = out.intent && !out.engaged
  out.engaged = out.intent
}

function sample(slot,pad,dead) {
  slot.pad = pad
  stick(slot.left,pad.axes,0,dead,false)
  stick(slot.right,pad.axes,2,dead,true)
  let down = 0
  for (let i=0; i<16; i++) {
    const button = pad.buttons?.[i], mask = bit(i)
    // Separate press and release thresholds keep a half-pulled trigger quiet.
    const threshold = i===6 || i===7 ? (slot.down&mask ? .2 : .36) : .5
    if (button?.pressed || (button?.value ?? button) > threshold) down |= mask
  }
  slot.blocked &= down
  slot.edge = down & ~slot.down & ~slot.blocked
  slot.down = down
}

function block(slot) {
  slot.edge = 0
  slot.blocked = slot.down
  for (const stick of [slot.left,slot.right]) {
    stick.blocked = !!stick.size
    stick.engaged = false
  }
}

function direction(down,stick,previous) {
  const dx = !!(down&bit(15)) - !!(down&bit(14))
  const dy = !!(down&bit(13)) - !!(down&bit(12))
  if (dy) return dy<0?'up':'down'
  if (dx) return dx<0?'left':'right'
  if (stick.blocked || stick.size<(previous ? .27 : .46)) return ''
  const {x,y} = stick
  // Stay in the current row when a thumb wavers near a diagonal.
  const horizontal = previous==='left' || previous==='right'
  const bias = !previous ? 1 : horizontal ? .8 : 1.25
  if (Math.abs(x)>Math.abs(y)*bias) return x<0?'left':'right'
  return y<0?'up':'down'
}

const focusable = 'button, a[href], input, select, textarea, [tabindex], [role="button"], [role="tab"], [data-pad-tab]'
const excluded = '[hidden], [inert], [aria-hidden="true"], [aria-disabled="true"], [data-pad-skip]'
const tabs = '[role="tab"], [data-pad-tab]'
function available(el) {
  if (el.disabled || el.type==='hidden' || el.closest?.(excluded) || el.matches?.(':disabled')) return false
  if (el.tabIndex<0 && !el.matches?.(tabs)) return false
  if (el.getClientRects && !el.getClientRects().length) return false
  return el.checkVisibility?.({visibilityProperty:true}) !== false
}

function focus(el) {
  el?.focus?.({preventScroll:true})
  el?.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'instant'})
}

function adjust(el,step,cycle) {
  if (el.type==='range') {
    const before = el.value
    if (el.step==='any') {
      const lo = Number(el.min||0), hi = Number(el.max||100)
      el.value = String(clamp(Number(before)+step*(hi-lo)/100,lo,hi))
    } else if (step>0) el.stepUp()
    else el.stepDown()
    if (el.value===before) return
  } else {
    const count = el.options.length
    let index = el.selectedIndex
    for (let n=0; n<count; n++) {
      index += step
      if (cycle) index = (index+count)%count
      const opt = el.options[index]
      if (!opt || index===el.selectedIndex) return
      if (opt.disabled || opt.hidden || opt.parentElement?.disabled) continue
      el.selectedIndex = index
      break
    }
    if (el.selectedIndex!==index) return
  }
  for (const type of ['input','change']) el.dispatchEvent(new Event(type,{bubbles:true}))
}

// Score the gap between rendered rows and columns, accounting for uneven
// button widths and the responsive layout of the map and controls pages.
function neighbour(items,from,cmd) {
  const vertical = cmd==='up' || cmd==='down', sign = cmd==='up' || cmd==='left' ? -1 : 1
  const a = from.getBoundingClientRect()
  const x = (a.left+a.right)/2, y = (a.top+a.bottom)/2
  let best = Infinity, next
  for (const el of items) {
    if (el===from) continue
    const r = el.getBoundingClientRect()
    const dx = (r.left+r.right)/2-x, dy = (r.top+r.bottom)/2-y
    const distance = sign*(vertical?dy:dx)
    if (distance<=1) continue
    const gap = vertical ? Math.max(0,r.left-a.right,a.left-r.right) :
      Math.max(0,r.top-a.bottom,a.top-r.bottom)
    const offset = Math.abs(vertical?dx:dy)
    const score = distance + gap*2.7 + offset*.38
    if (score<best) {best=score; next=el}
  }
  return next
}

function navigate(root,doc,cmd) {
  if (!root?.querySelectorAll) return
  const items = Array.from(root.querySelectorAll(focusable)).filter(available)
  if (!items.length) return
  const selected = items.find(el=>el.matches('[data-pad-default]')) ??
    items.find(el=>el.matches('[aria-selected="true"]')) ?? items[0]
  const at = items.indexOf(doc.activeElement), from = at<0 ? selected : items[at]
  const handled = !from.dispatchEvent(new CustomEvent('padnavigate',{bubbles:true,cancelable:true,detail:cmd}))
  if (handled) return
  if (cmd==='prev'||cmd==='next') {
    const pages = items.filter(el=>el.matches(tabs))
    const list = pages.length ? pages : items
    const i = pages.length ? pages.findIndex(el=>el.matches('[aria-selected="true"], [aria-pressed="true"]')) : at
    const step = cmd==='prev'?-1:1
    const next = list[((i<0 && step<0?0:i)+step+list.length)%list.length]
    focus(next)
    if (pages.length && next!==pages[i]) next.click()
    return
  }
  if (at<0) {
    focus(selected)
    if (cmd!=='confirm') return
  }
  const horizontal = cmd==='left'||cmd==='right'
  const select = from.tagName==='SELECT'
  if (horizontal && (select||from.type==='range')) return adjust(from,cmd==='left'?-1:1,false)
  if (cmd==='confirm') {
    // Native select popups cannot receive controller input, so offer the
    // same choices inline. A advances one option and the arrows go both ways.
    if (select) return adjust(from,1,true)
    if (from.type!=='range') from.click?.()
    return
  }
  focus(neighbour(items,from,cmd))
}

function scroll(root,doc,dy) {
  if (!dy || !root?.contains) return
  let el = root.contains(doc.activeElement) ? doc.activeElement : root
  // Decorative tab marks can extend a few pixels beyond a button. Only a
  // real scrolling box can take the stick away from the page beneath it.
  const canScroll = el => {
    if (!el || el.scrollHeight<=el.clientHeight) return false
    const overflow = doc.defaultView?.getComputedStyle?.(el)?.overflowY
    return !overflow || overflow==='auto' || overflow==='scroll' || overflow==='overlay'
  }
  while (el && el!==root && !canScroll(el)) el = el.parentElement
  if (!el || el===root) el = Array.from(root.querySelectorAll('[data-pad-scroll]'))
    .find(node=>canScroll(node) && !node.closest(excluded)) ?? root
  if (canScroll(el)) el.scrollTop += dy
}

function play(slot,dt,settings) {
  const {left,right,edge} = slot
  const down = slot.down & ~slot.blocked
  const fast = !!(down&bit(7)), canter = !fast && !!(down&bit(4))
  // The world camera uses .0047 / .0038 radians per unit of drag.
  const look = right.blocked ? 0 : dt*clamp(finite(settings.stick,100)/100,.25,2)
  const zoom = !!(down&bit(13)) - !!(down&bit(12))
  return {
    x:left.blocked ? 0 : left.x,
    z:left.blocked ? 0 : -left.y || 0,
    strength:left.blocked ? 0 : left.size,
    fast, canter, trot:!fast && !canter && !!(down&bit(6)),
    lift:!!(down&bit(5)) - !!(down&bit(4)),
    lookX:right.x*look*782 || 0,
    lookY:right.y*look*(settings.invert?-612:612) || 0,
    zoom:zoom*(dt*4.2 + (edge&(bit(12)|bit(13)) ? .14 : 0)) || 0
  }
}

export function makeGamepad({
  onAction,onBack,onPause,onMap,onJournal,onDevice,onNavigate,
  isMenu=()=>false,getSettings=()=>({}),window:host=globalThis.window
}={}) {
  current?.dispose()
  const doc = host?.document
  const slots = new Map(), releases = []
  let active = null, menu = null, packet = rest, repeat = '', delay = 0
  let sleeping = false, rearm = false, disposed = false, buffered = 0
  let manual = host?.matchMedia?.('(pointer:coarse)')?.matches ? 'touch' : 'keyboard'
  let device = null, motor = null

  function listen(target,name,handler) {
    if (!target?.addEventListener) return
    target.addEventListener(name,handler,true)
    releases.push(()=>target.removeEventListener(name,handler,true))
  }
  function read() {
    const value = packet
    // Physics can take several steps per rendered frame. Keep held inputs
    // available to all steps but apply each camera displacement only once.
    if (value.lookX || value.lookY || value.zoom) packet = {...value,lookX:0,lookY:0,zoom:0}
    buffered = 0
    return value
  }
  function stop() {
    if (!motor) return
    try {
      const result = motor.reset ? motor.reset() : motor.pulse?.(0,0)
      result?.catch?.(()=>{})
    } catch {}
    motor = null
  }
  function ready() {
    return !disposed && !sleeping && !doc?.hidden && doc?.hasFocus?.()!==false
  }
  function rumble(duration=55,weak=.22,strong=.09) {
    if (!ready() || !active || device!=='pad' || !getSettings()?.vibration) return false
    const ms = Math.round(clamp(finite(duration),0,600))
    if (!ms) {stop();return false}
    const pad = active.pad
    const weakMagnitude = clamp(finite(weak),0,1), strongMagnitude = clamp(finite(strong),0,1)
    try {
      const actuator = pad.vibrationActuator ?? pad.hapticActuators?.[0]
      if (!actuator) return false
      let result
      if (actuator.playEffect) {
        result = actuator.playEffect('dual-rumble',{duration:ms,startDelay:0,weakMagnitude,strongMagnitude})
      } else if (actuator.pulse) result = actuator.pulse(Math.max(weakMagnitude,strongMagnitude),ms)
      else return false
      motor = actuator
      result?.catch?.(()=>{})
      return true
    } catch { return false }
  }
  function clear() {
    stop()
    packet = rest
    buffered = 0
    repeat = ''
    delay = 0
    for (const slot of slots.values()) block(slot)
  }
  function change(next) {
    if (device===next) return
    device = next
    onDevice?.(next)
  }
  function use(next) {
    if (!ready()) return
    if (device==='pad') clear()
    change(manual=next)
  }
  function blur() {
    sleeping = true
    rearm = true
    clear()
  }
  function wake() { sleeping = !!doc?.hidden }
  function lose(index) {
    const slot = slots.get(index)
    slots.delete(index)
    if (!slot || slot!==active) return
    clear()
    active = null
    // A replacement can already occupy the unplugged controller's index.
    // Its held confirm button must not immediately dismiss the pause menu.
    rearm = true
    if (device==='pad') {
      change(manual)
      if (ready() && !isMenu()) onPause?.()
    }
  }
  listen(host,'gamepaddisconnected',e=>lose(e.gamepad.index))
  // Window capture also sees focus move between menu controls. Keep
  // navigation held through those changes and rearm only on window loss.
  listen(host,'blur',e=>{if (e.target===host) blur()})
  listen(host,'focus',e=>{if (e.target===host) wake()})
  listen(host,'pagehide',blur)
  listen(host,'pageshow',wake)
  listen(doc,'visibilitychange',()=>doc.hidden?blur():wake())
  listen(host,'keydown',e=>{if (!e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) use('keyboard')})
  listen(host,'wheel',()=>use('keyboard'))
  listen(host,'pointerdown',e=>use(e.pointerType==='mouse'?'keyboard':'touch'))
  listen(host,'pointermove',e=>{
    if (device==='pad' && e.pointerType==='mouse' && Math.abs(e.movementX)+Math.abs(e.movementY)>2) use('keyboard')
  })

  function root() {
    if (menu?.querySelectorAll) return menu
    return doc?.querySelector?.('dialog[open], [role="dialog"]:not([hidden]):not([inert]), [data-pad-root]:not([hidden])')
  }
  function command(cmd) {
    if (!onNavigate?.(cmd)) navigate(root(),doc,cmd)
  }
  function browse(slot,dt) {
    const {edge,left,right} = slot
    if (edge&bit(0)) return command('confirm')
    if (edge&bit(4)) return command('prev')
    if (edge&bit(5)) return command('next')
    if (!right.blocked && right.y) scroll(root(),doc,right.y*dt*680)
    const key = direction(slot.down&~slot.blocked,left,repeat)
    if (key!==repeat) {
      repeat = key
      delay = .36
      if (key) command(key)
    } else if (key && (delay-=dt)<=0) {
      delay = .105
      command(key)
    }
  }
  function sync() {
    const next = isMenu()
    if (next!==menu) {menu=next;clear()}
  }
  function poll(dt) {
    if (disposed) return
    if (!ready()) {
      if (!rearm) clear()
      rearm = true
      return
    }
    let pads
    // Embedded pages may have the Gamepad API disabled by the host.
    try { pads = host?.navigator?.getGamepads?.() } catch {}
    for (const [index,slot] of slots) {
      const pad = pads?.[index]
      if (!pad?.connected || pad.mapping!=='standard' || slot.pad.id!==pad.id) lose(index)
    }
    sync()
    if (!pads?.length) {rearm=false;return}
    const settings = getSettings() ?? {}
    const dead = clamp(finite(settings.deadzone,16)/100,.05,.35)
    let next = null, best = 0
    for (let i=0;i<pads.length;i++) {
      const pad = pads[i]
      if (!pad?.connected || pad.mapping!=='standard') continue
      let slot = slots.get(i)
      if (!slot) {
        slot = {down:0,blocked:0,left:{},right:{}}
        slots.set(i,slot)
      }
      sample(slot,pad,dead)
      if (rearm) {block(slot);continue}
      const score = slot.edge ? 2 : slot.left.fresh || slot.right.fresh ? 1 : 0
      if (score>best || (score && score===best && slot===active)) {best=score; next=slot}
    }
    rearm = false
    // A fresh button on a second controller can take control. A first
    // controller left leaning on a stick cannot take it straight back.
    if (next && next!==active) {
      if (active) block(active)
      stop()
      active = next
      repeat = ''
      buffered = 0
    }
    if (next) change('pad')
    if (!active || device!=='pad') return
    if (!settings.vibration) stop()
    dt = clamp(finite(dt),0,.1)
    const {edge} = active
    const pending = packet
    packet = rest
    if (edge&bit(9)) onPause?.()
    else if (edge&bit(1)) onBack?.()
    else if (edge&bit(8)) onMap?.()
    else if (menu) browse(active,dt)
    else if (edge&bit(14)) onJournal?.()
    else {
      packet = play(active,dt,settings)
      // Polling continues between capped simulation frames. Integrate the
      // short gap, but never replay a backlog after a loading stall.
      if (buffered>0 && buffered+dt<=.105) {
        packet.lookX += pending.lookX
        packet.lookY += pending.lookY
        packet.zoom += pending.zoom
      } else buffered = 0
      buffered += dt
      if (edge&bit(0)) onAction?.('KeyE',false)
      else if (edge&bit(3)) onAction?.('KeyF',false)
      else if (edge&bit(2)) onAction?.('KeyR',false)
      else if (edge&bit(15)) onAction?.('KeyG',packet.fast)
    }
    if (edge || menu) sync()
  }
  function dispose() {
    if (disposed) return
    disposed = true
    clear()
    for (const release of releases) release()
    slots.clear()
    active = null
    if (current===pad) current = null
  }
  const pad = {poll,read,clear,rumble,dispose,get device(){return device},get connected(){return !!slots.size}}
  current = pad
  return pad
}
