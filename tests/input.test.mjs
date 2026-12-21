import test from 'node:test'
import assert from 'node:assert/strict'
import { controls } from '../eldermere/people/input.js'
import { makeGamepad } from '../eldermere/shell/gamepad.js'
import { getSettings, setSetting, resetSettings } from '../eldermere/shell/settings.js'

// A small event harness lets tests deliver lock changes, errors and late
// Promise results in either order, without a renderer or a native device.
class Target {
  listeners=new Map()
  addEventListener(type,fn) {
    if(!this.listeners.has(type))this.listeners.set(type,new Set())
    this.listeners.get(type).add(fn)
  }
  removeEventListener(type,fn) { this.listeners.get(type)?.delete(fn) }
  fire(type,data={}) {
    const e={target:this,timeStamp:1000,type,defaultPrevented:false,cancelable:true,
      preventDefault(){this.defaultPrevented=true},...data}
    this.listeners.get(type)?.forEach(fn=>fn(e))
    return e
  }
}

function scene(t) {
  resetSettings()
  const win=new Target(),doc=new Target(),canvas=new Target()
  const captures=new Set(),looks=[],actions=[],zooms=[],modes=[],menus=[],rings=new Map()
  let air=false,inspecting=false
  const ui={
    mouseLook:on=>modes.push(on),
    setPaused(on){menus.push(on);input.pause(on)},
    touchStick(side,state){if(state)rings.set(side,state);else rings.delete(side)}
  }
  win.document=doc
  doc.defaultView=win
  doc.hasFocus=()=>true
  doc.pointerLockElement=null
  doc.exitPointerLock=()=>lock(null)
  function lock(element){doc.pointerLockElement=element;doc.fire('pointerlockchange')}
  canvas.ownerDocument=doc
  canvas.style={touchAction:'pan-y'}
  canvas.clientHeight=600
  canvas.getBoundingClientRect=()=>({left:100,top:30,width:1000,height:600,right:1100,bottom:630})
  canvas.setPointerCapture=id=>captures.add(id)
  canvas.hasPointerCapture=id=>captures.has(id)
  canvas.releasePointerCapture=id=>{
    captures.delete(id)
    canvas.fire('lostpointercapture',{pointerId:id})
  }
  const input=controls(canvas,(...args)=>actions.push(args),(...args)=>looks.push(args),
    delta=>zooms.push(delta),()=>air,()=>inspecting,ui)
  t.after(()=>{input.dispose();resetSettings()})
  function mouse(type,x=320,y=125,props={}) {
    return canvas.fire(type,{pointerId:1,pointerType:'mouse',clientX:x,clientY:y,
      isPrimary:true,button:0,isTrusted:true,detail:1,...props})
  }
  function click(props={}) {
    for(const type of ['pointerdown','pointerup','click'])mouse(type,320,125,props)
  }
  const key=(code,props={})=>win.fire('keydown',{code,...props})
  const up=code=>win.fire('keyup',{code})
  const touch=(type,id,x,y)=>canvas.fire('pointer'+type,{pointerId:id,pointerType:'touch',clientX:x,clientY:y})
  return {win,doc,canvas,input,actions,zooms,looks,modes,menus,ui,lock,key,up,click,mouse,touch,
    captures,rings,air:v=>air=v,inspect:v=>inspecting=v}
}

test('keyboard movement, flight and action edges respect shell shortcuts and editable controls',t=>{
  const {input,key,up,actions,air,doc}=scene(t)
  for(const code of ['KeyN','KeyM','KeyU','KeyJ','Escape','Space','KeyC'])assert.equal(key(code).defaultPrevented,false)
  for(const props of [{ctrlKey:true},{altKey:true},{metaKey:true},{isComposing:true},
    {target:{isContentEditable:true}},{defaultPrevented:true},{target:{closest:()=>true}}]){
    key('KeyF',props)
    key('KeyA',props)
  }
  assert.equal(input.keys.size,0)
  assert.equal(key('KeyW').defaultPrevented,true)
  key('ArrowRight')
  key('ShiftRight')
  assert.deepEqual(input.read(),{x:1,z:1,strength:1,touch:false,trot:false,canter:false,fast:true,lift:0})
  up('KeyW')
  up('ShiftRight')
  key('KeyA')
  assert.equal(input.read().strength,0)
  key('KeyG',{shiftKey:true})
  key('KeyG',{shiftKey:true,repeat:true})
  key('KeyE')
  assert.deepEqual(actions,[['KeyG',true],['KeyE',false]])
  air(true)
  key('Space')
  assert.equal(input.read().lift,1)
  key('KeyC')
  assert.equal(input.read().lift,0)
  up('Space')
  assert.equal(input.read().lift,-1)
  doc.fire('focusin',{target:{isContentEditable:true}})
  assert.equal(input.keys.size,0)
  assert.equal(input.read().lift,0)
})

test('pause, blur, pagehide and a hidden document clear all holds until a fresh press',t=>{
  const {win,doc,input,key,touch,captures,rings}=scene(t)
  for(const [suspend,resume] of [
    [()=>input.pause(true),()=>input.pause(false)],
    [()=>win.fire('blur'),()=>win.fire('focus')],
    [()=>win.fire('pagehide'),()=>win.fire('pageshow')],
    [()=>{doc.hidden=true;doc.fire('visibilitychange')},()=>{doc.hidden=false;doc.fire('visibilitychange')}]
  ]){
    key('KeyW')
    touch('down',11,220,230)
    touch('move',11,224,120)
    assert.equal(input.read().strength,1)
    suspend()
    assert.equal(input.read().strength,0)
    assert.equal(input.keys.size+captures.size+rings.size,0)
    key('KeyD')
    touch('down',12,110,140)
    resume()
    key('KeyW',{repeat:true})
    touch('move',11,220,370)
    assert.equal(input.read().strength,0)
    assert.equal(input.read().touch,false)
  }
})

test('only a deliberate primary world click requests capture, never a drag or a menu release',t=>{
  const {canvas,mouse,click,input,looks}=scene(t)
  let requests=0
  canvas.requestPointerLock=()=>{requests++}
  mouse('click')
  mouse('pointerdown')
  mouse('click')
  mouse('pointercancel')
  for(const props of [{isTrusted:false},{isPrimary:false},{ctrlKey:true},{button:2},
    {detail:0},{sourceCapabilities:{firesTouchEvents:true}}])click(props)
  mouse('pointerdown')
  mouse('pointermove',344,136)
  mouse('pointerup')
  mouse('click')
  assert.deepEqual(looks,[[24,11],[-24,-11]])
  input.pause(true)
  mouse('pointerdown')
  input.pause(false)
  mouse('pointerup')
  mouse('click')
  mouse('pointerdown')
  mouse('pointerup')
  mouse('click',320,125,{pointerId:9})
  mouse('pointerdown')
  mouse('pointerup')
  mouse('click',320,125,{timeStamp:1900})
  assert.equal(requests,0)
  mouse('pointerdown')
  mouse('pointermove',322,126)
  mouse('pointerup',322,126)
  mouse('click',322,126)
  assert.equal(requests,1)
  assert.equal(looks.length,2)
})

test('native capture applies live pointer preferences and browser Escape pauses once',t=>{
  const {doc,canvas,key,click,input,lock,modes,menus,looks}=scene(t)
  canvas.requestPointerLock=()=>lock(canvas)
  click()
  assert.equal(input.looking,true)
  setSetting('mouse',200)
  setSetting('invert',true)
  doc.fire('mousemove',{movementX:10,movementY:5})
  assert.deepEqual(looks,[[10*.68*2,-5*.76*2]])
  key('KeyW')
  lock(null)
  lock(null)
  assert.deepEqual(menus,[true])
  assert.equal(input.read().strength,0)
  input.pause(false)
  click()
  input.pause(true)
  assert.deepEqual(modes,[true,false,true,false])
  assert.deepEqual(menus,[true])
  assert.equal(doc.pointerLockElement,null)
})

test('denied, absent and legacy pointer lock all fall back to a bounded canvas look',async t=>{
  const {input,doc,win,canvas,click,looks,menus}=scene(t)
  for(const request of [undefined,()=>{throw Error('sandbox')},
    ()=>Promise.reject(Error('denied')),()=>doc.fire('pointerlockerror')]){
    canvas.requestPointerLock=request
    click()
    await Promise.resolve()
    assert.equal(input.looking,true)
    doc.fire('mousemove',{target:canvas,clientX:340,clientY:135})
    assert.deepEqual(looks.pop(),[20*.68,10*.76])
    doc.fire('mousemove',{target:doc,clientX:559,clientY:500})
    doc.fire('mousemove',{target:canvas,clientX:898,clientY:400})
    assert.equal(looks.length,0)
    doc.fire('mousemove',{target:canvas,clientX:888,clientY:405})
    assert.deepEqual(looks.pop(),[-10*.68,5*.76])
    win.fire('blur')
    win.fire('focus',{timeStamp:500})
    assert.equal(input.looking,false)
  }
  assert.deepEqual(menus,[])
})

test('a silent capture request allows local motion until native lock is granted',t=>{
  const {canvas,doc,input,click,looks,lock,modes,menus}=scene(t)
  canvas.requestPointerLock=()=>{}
  click()
  doc.fire('mousemove',{target:canvas,clientX:333,clientY:130})
  assert.deepEqual(looks,[[13*.68,5*.76]])
  assert.equal(input.looking,true)
  lock(canvas)
  doc.fire('mousemove',{target:canvas,clientX:333,clientY:130,movementX:1,movementY:-2})
  assert.deepEqual(looks.at(-1),[.68,-2*.76])
  assert.deepEqual(modes,[true])
  input.pause(true)
  assert.deepEqual(modes,[true,false])
  assert.deepEqual(menus,[])
})

test('a denied drag capture or revoked touch capture leaves no pending world click or hold',t=>{
  const {canvas,win,input,mouse,click,touch,key,rings}=scene(t)
  let requests=0
  canvas.requestPointerLock=()=>{requests++}
  canvas.setPointerCapture=()=>{throw Error('denied')}
  mouse('pointerdown')
  win.fire('pointerup',{pointerId:1})
  mouse('click')
  assert.equal(requests,0)
  canvas.hasPointerCapture=()=>true
  canvas.releasePointerCapture=()=>{throw Error('revoked')}
  touch('down',4,260,330)
  touch('move',4,260,235)
  key('ShiftLeft')
  input.clear()
  assert.equal(input.read().strength,0)
  assert.equal(input.read().fast,false)
  assert.equal(rings.size,0)
  click()
  assert.equal(requests,1)
})

test('stale pending capture cannot grab the mouse on resume or refocus',async t=>{
  const {input,doc,win,canvas,click,lock,menus}=scene(t)
  let reject
  canvas.requestPointerLock=()=>new Promise((_,deny)=>{reject=deny})
  click()
  input.pause(true)
  input.pause(false)
  reject(Error('late failure'))
  await Promise.resolve()
  assert.equal(input.looking,false)
  let requests=0
  canvas.requestPointerLock=()=>{requests++}
  click()
  win.fire('blur')
  win.fire('focus')
  click()
  assert.equal(requests,1)
  lock(canvas)
  assert.equal(doc.pointerLockElement,null)
  assert.deepEqual(menus,[])
  assert.equal(input.looking,false)
})

test('touch movement follows the canvas, with a radial dead zone and an independent camera',t=>{
  const {input,touch,rings,looks,zooms}=scene(t)
  touch('down',11,550,390)
  assert.equal(input.read().touch,true)
  touch('move',11,554,390)
  assert.equal(input.read().strength,0)
  touch('move',11,550,354)
  assert.ok(input.read().strength>.4&&input.read().strength<.5)
  touch('move',11,650,290)
  const full=input.read()
  assert.ok(full.fast&&full.z>0&&full.x>0)
  assert.ok(Math.abs(Math.hypot(full.x,full.z)-1)<1e-8)
  touch('down',12,890,345)
  touch('move',12,904,352)
  assert.deepEqual(looks,[[14,7]])
  touch('down',13,1004,352)
  touch('move',13,1054,352)
  assert.deepEqual(zooms,[-50*.018])
  assert.equal(rings.has('look'),false)
  assert.equal(input.read().fast,true)
  touch('up',12,904,352)
  touch('move',13,1040,359)
  assert.deepEqual(looks.at(-1),[-14,7])
  touch('cancel',11)
  assert.equal(input.read().strength,0)
  assert.equal(input.read().fast,false)
  touch('up',13)
  assert.equal(rings.size,0)
})

test('inspection permits pinch anywhere and denied pointer capture still releases',t=>{
  const {input,touch,win,canvas,inspect,looks,zooms}=scene(t)
  canvas.setPointerCapture=()=>{throw Error('capture denied')}
  inspect(true)
  setSetting('mouse',50)
  setSetting('invert',true)
  touch('down',8,116,122)
  touch('move',8,136,134)
  assert.deepEqual(looks,[[10,-6]])
  touch('down',9,736,134)
  touch('move',9,686,134)
  assert.ok(zooms[0]>0)
  assert.equal(input.read().touch,false)
  win.fire('pointerup',{pointerId:8})
  win.fire('pointerup',{pointerId:9})
  inspect(false)
  touch('down',10,220,410)
  touch('move',10,220,318)
  win.fire('pointercancel',{pointerId:10})
  assert.equal(input.read().touch,false)
})

test('real pad samples retain analog speed and consume camera and zoom exactly once per poll',t=>{
  const {input,win,looks,zooms,air}=scene(t)
  const device={id:'test',index:0,connected:true,mapping:'standard',
    axes:[.34,-.46,.7,.91],buttons:Array(16).fill(0)}
  device.buttons[5]=1
  device.buttons[12]=1
  win.navigator={getGamepads:()=>[device]}
  const pad=makeGamepad({window:win,getSettings})
  t.after(()=>pad.dispose())
  air(true)
  setSetting('invert',true)
  setSetting('mouse',25)
  setSetting('stick',100)
  pad.poll(1/60)
  const first=input.read()
  assert.ok(first.x>0&&first.z>first.x&&first.strength>.25&&first.strength<.65)
  assert.equal(first.lift,1)
  assert.equal(first.touch,false)
  assert.deepEqual(input.read(),first)
  assert.equal(looks.length,1)
  assert.ok(looks[0][0]>0&&looks[0][1]<0)
  assert.ok(zooms.length===1&&zooms[0]<0)
  setSetting('mouse',200)
  pad.poll(1/60)
  input.read()
  assert.deepEqual(looks[0],looks[1])
  input.pause(true)
  input.pause(false)
  pad.poll(1/60)
  assert.equal(input.read().strength,0)
  assert.equal(looks.length,2)
  device.axes.fill(0)
  device.buttons.fill(0)
  pad.poll(1/60)
  device.axes[1]=-1
  device.buttons[7]=1
  pad.poll(1/60)
  const full=input.read()
  assert.ok(full.fast&&full.strength===1&&full.z===1)
})

test('wheel units and teardown leave no stale holds, input hooks or native capture',t=>{
  const {input,win,canvas,doc,key,click,lock,zooms}=scene(t)
  canvas.fire('wheel',{deltaMode:1,deltaY:3})
  canvas.fire('wheel',{deltaMode:2,deltaY:1})
  canvas.fire('wheel',{deltaY:92,ctrlKey:true})
  assert.deepEqual(zooms,[.24,.9])
  canvas.requestPointerLock=()=>lock(canvas)
  click()
  key('KeyW')
  input.dispose()
  input.dispose()
  assert.equal(input.read().strength,0)
  assert.equal(canvas.style.touchAction,'pan-y')
  assert.equal(doc.pointerLockElement,null)
  for(const host of [win,doc,canvas])for(const group of host.listeners.values())assert.equal(group.size,0)
})
