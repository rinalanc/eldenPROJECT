import test from 'node:test'
import assert from 'node:assert/strict'
import { makeGamepad, gamepad, padGlyph, padHint } from '../eldermere/shell/gamepad.js'

const neutral = {x:0,z:0,strength:0,fast:false,trot:false,canter:false,lift:0,lookX:0,lookY:0,zoom:0}
const hardware = (index=0) => ({
  id:'Pad '+index,index,mapping:'standard',connected:true,axes:[0,0,0,0],
  buttons:Array.from({length:17},()=>({pressed:false,value:0}))
})
function emit(target,name,props={}) {
  target.dispatchEvent(Object.assign(new Event(name),props))
}
function setup(t,overrides={}) {
  const doc = Object.assign(new EventTarget(),{hidden:false,activeElement:null,focused:true,hasFocus(){return this.focused}})
  const pad = hardware(), slots = [pad], log = [], devices = []
  const window = Object.assign(new EventTarget(),{document:doc,navigator:{getGamepads:()=>slots}})
  const prefs = {deadzone:16,stick:100,invert:false,vibration:true}
  const state = {menu:null}
  const controller = makeGamepad({
    window,getSettings:()=>prefs,isMenu:()=>state.menu,
    onAction:(key,shift)=>log.push(shift?'Shift+'+key:key),
    onDevice:id=>devices.push(id),onBack:()=>log.push('back'),onPause:()=>log.push('pause'),
    onMap:()=>log.push('map'),onJournal:()=>log.push('journal'),...overrides
  })
  t.after(()=>controller.dispose())
  const poll = (dt=1/60)=>controller.poll(dt)
  const hold = (key,value=true)=>{pad.buttons[key].pressed=value;poll()}
  const press = key=>{hold(key);hold(key,false)}
  return {doc,window,pad,slots,state,controller,poll,hold,press,log,devices,prefs}
}

test('the proxy is safe before setup and glyphs use fixed positional captions',()=>{
  assert.deepEqual(gamepad.read(),neutral)
  for (const [key,id] of Object.entries({
    'W A S D':'ls',Click:'rs',Wheel:'zoom',KeyE:'bottom',F:'top',R:'left',
    Shift:'rt',Z:'lt',X:'lb',Space:'rb',C:'lb',M:'select',N:'select',J:'dleft',G:'dright',Esc:'start'
  })) {
    assert.match(padGlyph(id),/role="img" aria-label="[^"]+"/)
    assert.equal(padHint(key),padGlyph(id))
  }
  assert.equal(padHint('Shift + G'),padGlyph('rt')+padGlyph('dright'))
  assert.equal(padHint('<script>'),'')
  assert.equal(padGlyph('__proto__'),'')
})

test('ignores unsupported devices, denied API access and incomplete samples',t=>{
  const {window,pad,poll,log,controller} = setup(t)
  pad.mapping = ''
  pad.buttons[0].pressed = true
  poll()
  assert.equal(controller.connected,false)
  window.navigator.getGamepads = ()=>{throw new Error('blocked')}
  poll()
  window.navigator.getGamepads = ()=>[null,{connected:true,mapping:'standard',axes:[Infinity,NaN]}]
  poll()
  assert.deepEqual(gamepad.read(),neutral)
  assert.deepEqual(log,[])
})

test('radial dead zones, normalized diagonals and live settings preserve fine control',t=>{
  const {pad,prefs,poll,devices} = setup(t)
  pad.axes = [.1,-.1,.09,-.09]
  poll()
  assert.deepEqual(gamepad.read(),neutral)
  assert.deepEqual(devices,[])
  pad.axes = [1,-1,.5,-.5]
  poll()
  const frame = gamepad.read()
  assert.equal(frame.strength,1)
  assert.ok(Math.abs(frame.x-Math.SQRT1_2)<1e-8 && frame.x===frame.z)
  assert.equal(frame.fast,false)
  assert.ok(frame.lookX>0 && frame.lookY<0)
  assert.deepEqual(gamepad.read(),{...frame,lookX:0,lookY:0})
  prefs.stick = 150
  prefs.invert = true
  pad.axes[0] = .29
  pad.axes[1] = 0
  poll()
  const live = gamepad.read()
  assert.ok(live.strength>0 && live.strength<.18)
  assert.ok(Math.abs(live.lookX-frame.lookX*1.5)<1e-7)
  assert.ok(Math.abs(live.lookY+frame.lookY*1.5)<1e-7)
  prefs.deadzone = 35
  poll()
  assert.equal(gamepad.read().strength,0)
  assert.deepEqual(devices,['pad'])
})

test('look and zoom have equal travel per second at different render rates',t=>{
  const {pad,poll} = setup(t)
  pad.axes = [0,-1,1,0]
  let previous
  for (const hz of [24,60,144]) {
    pad.buttons[12].pressed = true
    let x=0, zoom=0
    for (let i=0;i<hz;i++) {
      poll(1/hz)
      const frame = gamepad.read()
      x += frame.lookX
      zoom += frame.zoom
      assert.equal(gamepad.read().zoom,0)
    }
    assert.ok(x>750 && x<800)
    assert.ok(zoom<0 && (!previous || Math.abs(previous-zoom)<1e-8))
    previous = zoom
    pad.buttons[12].pressed = false
    poll()
  }
  poll(7)
  assert.ok(gamepad.read().lookX<=80)
  pad.buttons[13].pressed = true
  poll()
  assert.ok(gamepad.read().zoom>0)
})

test('all actions are edge-triggered, including the long flight chord',t=>{
  const {press,hold,poll,log} = setup(t)
  hold(0)
  for (let i=0;i<80;i++) poll()
  hold(0,false)
  for (const key of [1,2,3,8,9,14,15]) press(key)
  hold(7)
  press(15)
  assert.deepEqual(log,['KeyE','back','KeyR','KeyF','map','pause','journal','KeyG','Shift+KeyG'])
})

test('gaits have deterministic priority, and flight lift remains independent',t=>{
  const {hold,poll,pad} = setup(t)
  pad.buttons[6].value = .4
  poll()
  assert.equal(gamepad.read().trot,true)
  pad.buttons[6].value = .25
  poll()
  assert.equal(gamepad.read().trot,true)
  hold(4)
  assert.deepEqual(gamepad.read(),{...neutral,canter:true,lift:-1})
  hold(7)
  assert.deepEqual(gamepad.read(),{...neutral,fast:true,lift:-1})
  hold(5)
  assert.equal(gamepad.read().lift,0)
  hold(4,false)
  assert.equal(gamepad.read().lift,1)
  pad.buttons[6].value = .1
  hold(7,false)
  assert.equal(gamepad.read().trot,false)
})

test('clear from a world action suppresses stale movement and buttons through release',t=>{
  let presses = 0
  const {pad,poll,hold,press} = setup(t,{onAction:()=>{presses++; gamepad.clear()}})
  pad.axes = [0,-1,1,0]
  hold(7)
  hold(0)
  assert.deepEqual(gamepad.read(),neutral)
  poll()
  assert.deepEqual(gamepad.read(),neutral)
  assert.equal(presses,1)
  pad.axes.fill(0)
  hold(0,false)
  hold(7,false)
  pad.axes[1] = -1
  poll()
  assert.equal(gamepad.read().z,1)
  press(0)
  assert.equal(presses,2)
})

test('an unfocused frame, hidden page and window blur ignore held and newly pressed input',t=>{
  const {doc,window,pad,poll,hold,press,log} = setup(t)
  for (const mode of ['iframe','hidden','blur']) {
    pad.axes[0] = 1
    poll()
    assert.equal(gamepad.read().x,1)
    if (mode==='iframe') doc.focused=false
    if (mode==='hidden') {doc.hidden=true;emit(doc,'visibilitychange')}
    if (mode==='blur') emit(window,'blur')
    hold(3)
    poll()
    assert.deepEqual(gamepad.read(),neutral)
    doc.focused=true
    doc.hidden=false
    if (mode==='hidden') emit(doc,'visibilitychange')
    if (mode==='blur') emit(window,'focus')
    poll()
    poll()
    assert.deepEqual(gamepad.read(),neutral)
    assert.deepEqual(log,[])
    pad.axes[0] = 0
    hold(3,false)
  }
  press(3)
  assert.deepEqual(log,['KeyF'])
})

test('second controller can take over, disconnect pauses once, and idle pads stay silent',t=>{
  const {slots,pad,window,poll,controller,log,devices} = setup(t)
  pad.axes[0] = .9
  poll()
  const next = hardware(2)
  slots.push(null,next)
  next.buttons[0].pressed = true
  poll()
  assert.deepEqual(gamepad.read(),neutral)
  assert.deepEqual(log,['KeyE'])
  slots[2] = null
  emit(window,'gamepaddisconnected',{gamepad:next})
  poll()
  assert.deepEqual(log,['KeyE','pause'])
  assert.deepEqual(devices,['pad','keyboard'])
  assert.equal(controller.connected,true)
  slots[0] = null
  poll()
  assert.equal(controller.connected,false)
  assert.deepEqual(log,['KeyE','pause'])
})

test('a replacement in the same slot cannot immediately resume a paused game',t=>{
  const events=[]
  const s = setup(t,{
    onPause:()=>{s.state.menu=true;events.push('pause')},
    onNavigate:cmd=>{events.push(cmd);return true}
  })
  s.pad.axes[1] = -1
  s.poll()
  const other = hardware()
  other.id='New controller'
  other.buttons[0].pressed=true
  s.slots[0]=other
  s.poll()
  s.poll()
  assert.deepEqual(events,['pause'])
  assert.deepEqual(gamepad.read(),neutral)
  other.buttons[0].pressed=false
  s.poll()
  other.buttons[0].pressed=true
  s.poll()
  assert.deepEqual(events,['pause','confirm'])
  s.slots.length=0
  s.poll()
  assert.deepEqual(events,['pause','confirm'])
})

test('switching input method updates hints and never pauses for a keyboard player',t=>{
  const {pad,poll,window,devices,log,slots,controller} = setup(t)
  pad.axes[0] = 1
  poll()
  emit(window,'pointermove',{pointerType:'mouse',movementX:1,movementY:0})
  assert.equal(controller.device,'pad')
  emit(window,'pointerdown',{pointerType:'touch'})
  poll()
  assert.deepEqual(gamepad.read(),neutral)
  emit(window,'keydown')
  slots[0]=null
  poll()
  assert.deepEqual(devices,['pad','touch','keyboard'])
  assert.deepEqual(log,[])
  controller.dispose()
  emit(window,'pointerdown',{pointerType:'touch'})
  assert.deepEqual(devices,['pad','touch','keyboard'])
  assert.deepEqual(gamepad.read(),neutral)
})

test('haptics require a current controller, user preference and supported hardware',t=>{
  const {pad,prefs,window,poll,press} = setup(t)
  const events=[]
  pad.vibrationActuator = {
    playEffect:(type,options)=>{events.push([type,options]);return Promise.resolve()},
    reset:()=>events.push('stop')
  }
  assert.equal(gamepad.rumble(),false)
  press(0)
  assert.equal(gamepad.rumble(880,1.4,-1),true)
  assert.deepEqual(events[0],['dual-rumble',{duration:600,startDelay:0,weakMagnitude:1,strongMagnitude:0}])
  prefs.vibration = false
  poll()
  assert.equal(events.at(-1),'stop')
  assert.equal(gamepad.rumble(),false)
  prefs.vibration = true
  pad.vibrationActuator = null
  assert.equal(gamepad.rumble(),false)
  pad.hapticActuators = [{pulse:(strength,duration)=>events.push([strength,duration])}]
  assert.equal(gamepad.rumble(80,.3,.4),true)
  assert.deepEqual(events.at(-1),[.4,80])
  emit(window,'blur')
  assert.deepEqual(events.at(-1),[0,0])
  assert.equal(gamepad.rumble(),false)
})

test('capped simulation frames collect look input exactly once without a backlog',t=>{
  const {pad,poll} = setup(t)
  pad.axes[2] = 1
  let look = 0
  for (let i=1;i<=144;i++) {
    poll(1/144)
    if (i%6===0) {
      look += gamepad.read().lookX
      assert.equal(gamepad.read().lookX,0)
    }
  }
  assert.ok(Math.abs(look-782)<1e-8)
  for (let i=0;i<180;i++) poll()
  assert.ok(gamepad.read().lookX<84)
})

function panel(s) {
  const items = []
  const root = {
    contains:el=>items.includes(el),clientHeight:320,scrollHeight:320,
    querySelectorAll:selector=>selector==='[data-pad-scroll]'?items.filter(e=>e.scrollable):items
  }
  s.state.menu = root
  function add(x,y,props={}) {
    const el = Object.assign(new EventTarget(),{
      tagName:'BUTTON',tabIndex:0,clicks:0,parentElement:root,scrollTop:0,
      clientHeight:30,scrollHeight:30,
      focus(){s.doc.activeElement=this},
      click(){this.clicks++},
      matches(selector){
        if (selector===':disabled') return this.disabled
        if (selector.includes('role="tab"')) return this.tab
        if (selector.includes('aria-selected="true"')) return this.selected
        return selector==='[data-pad-default]'&&this.preferred
      },
      closest(){return this.hidden?this:null},
      getClientRects(){return this.rendered===false?[]:[this.getBoundingClientRect()]},
      getBoundingClientRect(){return {left:x,right:x+72,top:y,bottom:y+30}}
    },props)
    items.push(el)
    return el
  }
  return add
}

test('menu navigation uses rendered positions, ignores unavailable buttons and confines focus',t=>{
  const s = setup(t), add = panel(s)
  const first = add(0,0,{preferred:true})
  add(0,36,{disabled:true})
  add(0,74,{hidden:true})
  add(0,112,{rendered:false})
  const right = add(100,150), last = add(0,150)
  s.doc.activeElement = {click(){assert.fail('clicked outside the active menu')}}
  s.press(13)
  assert.equal(s.doc.activeElement,first)
  s.press(13)
  assert.equal(s.doc.activeElement,last)
  s.press(15)
  assert.equal(s.doc.activeElement,right)
  s.press(0)
  assert.equal(right.clicks,1)
  s.press(14)
  assert.equal(s.doc.activeElement,last)
  s.press(12)
  assert.equal(s.doc.activeElement,first)
  assert.deepEqual(s.log,[])
  assert.deepEqual(gamepad.read(),neutral)
})

test('captured focus changes between controls keep repeats and the next confirm intact',t=>{
  const s = setup(t), add = panel(s)
  const first=add(0,0), second=add(0,50), third=add(0,100)
  const captured=(type,control)=>{
    const event = new Event(type)
    Object.defineProperty(event,'target',{value:control})
    s.window.dispatchEvent(event)
  }
  first.focus()
  s.hold(13)
  assert.equal(s.doc.activeElement,second)
  captured('blur',first)
  captured('focus',second)
  for(let i=0;i<4;i++)s.poll(.1)
  assert.equal(s.doc.activeElement,third)
  s.hold(13,false)
  captured('blur',second)
  captured('focus',third)
  s.press(0)
  assert.equal(third.clicks,1)
})

test('range and select navigation changes enabled values and emits native notifications',t=>{
  const s = setup(t), add = panel(s), changes=[]
  const range = add(0,0,{
    tagName:'INPUT',type:'range',value:'45',stepUp(){this.value=String(Math.min(50,+this.value+5))},
    stepDown(){this.value=String(Math.max(0,+this.value-5))}
  })
  const select = add(0,60,{
    tagName:'SELECT',selectedIndex:0,options:[{}, {disabled:true}, {hidden:true}, {parentElement:{disabled:true}}, {}]
  })
  for (const el of [range,select]) for (const type of ['input','change']) {
    el.addEventListener(type,e=>changes.push([e.type,e.bubbles]))
  }
  range.focus()
  s.press(15)
  s.press(15)
  assert.equal(range.value,'50')
  assert.deepEqual(changes,[['input',true],['change',true]])
  s.press(14)
  assert.equal(range.value,'45')
  s.press(13)
  assert.equal(s.doc.activeElement,select)
  s.press(15)
  assert.equal(select.selectedIndex,4)
  s.press(0)
  assert.equal(select.selectedIndex,0)
  s.press(14)
  assert.equal(select.selectedIndex,0)
  assert.equal(changes.length,8)
  assert.equal(select.clicks,0)
})

test('shoulders select tabs, a scrolling section uses the right stick, and custom navigation wins',t=>{
  const s = setup(t), add = panel(s)
  s.doc.defaultView = {getComputedStyle:el=>({overflowY:el.scrollable?'auto':'visible'})}
  const a = add(0,0,{tab:true,selected:true,scrollHeight:33})
  const b = add(100,0,{tab:true,tabIndex:-1})
  const scroll = add(0,60,{scrollable:true,scrollHeight:820,clientHeight:320})
  s.state.menu.scrollHeight=340
  a.focus()
  s.press(5)
  assert.equal(b.clicks,1)
  assert.equal(s.doc.activeElement,b)
  a.selected=false
  b.selected=true
  s.press(4)
  assert.equal(a.clicks,1)
  const routed=[]
  a.addEventListener('padnavigate',e=>{routed.push(e.detail);e.preventDefault()})
  s.press(13)
  assert.equal(s.doc.activeElement,a)
  s.press(0)
  assert.equal(a.clicks,1)
  assert.deepEqual(routed,['down','confirm'])
  s.pad.axes[3] = 1
  s.poll(.05)
  assert.ok(scroll.scrollTop>0)
  assert.equal(a.scrollTop,0)
  assert.deepEqual(gamepad.read(),neutral)
})

test('menus repeat movement only, permit custom routing, Back, Start, and View',t=>{
  const seen=[]
  const s = setup(t,{onNavigate:cmd=>{seen.push(cmd);return true}})
  s.state.menu = true
  s.pad.axes[0] = 1
  s.poll()
  for (let n=0;n<3;n++) s.poll(.1)
  assert.deepEqual(seen,['right'])
  s.poll(.1)
  assert.deepEqual(seen,['right','right'])
  s.pad.axes[0] = 0
  s.hold(0)
  for (let i=0;i<30;i++) s.poll(.1)
  s.hold(0,false)
  s.press(4)
  s.press(5)
  for (const key of [1,9,8]) s.press(key)
  assert.deepEqual(seen,['right','right','confirm','prev','next'])
  assert.deepEqual(s.log,['back','pause','map'])
  assert.deepEqual(gamepad.read(),neutral)
})

test('a menu opening or closing cannot reinterpret held movement or confirm',t=>{
  let confirms = 0
  const s = setup(t,{
    onPause:()=>{s.state.menu=true},
    onNavigate:cmd=>{if (cmd==='confirm'){confirms++;s.state.menu=null}return true}
  })
  s.pad.axes[0] = -1
  s.poll()
  s.press(9)
  assert.deepEqual(gamepad.read(),neutral)
  s.hold(0)
  s.poll()
  assert.equal(confirms,1)
  assert.deepEqual(gamepad.read(),neutral)
  assert.deepEqual(s.log,[])
  s.pad.axes[0] = 0
  s.hold(0,false)
  s.press(0)
  assert.deepEqual(s.log,['KeyE'])
})
