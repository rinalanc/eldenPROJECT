import { mouseLook } from './mouse-look.js'
import { gamepad } from '../shell/gamepad.js'
import { getSettings } from '../shell/settings.js'

const clamp=(value,lo,hi)=>Math.min(hi,Math.max(lo,value))
const movement=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ShiftLeft','ShiftRight','Space','KeyC','KeyZ','KeyX'])
const actions=new Set(['KeyF','KeyE','KeyR','KeyT','KeyG'])
const editable=target=>target?.isContentEditable||target?.closest?.('input,textarea,select,[role="textbox"]')
const neutral=()=>({x:0,z:0,strength:0,fast:false,trot:false,canter:false,lift:0,touch:false})

// The rings exist only under a finger. They do not receive pointer events
// or cover the pause menu. A shell may provide its own presentation.
function guides(doc,ui) {
  const rings=new Map()
  return (side,hand)=>{
    const ring=rings.get(side)
    if(!hand){
      if(ui?.touchStick)ui.touchStick(side,null)
      ring?.remove()
      rings.delete(side)
      return
    }
    const {ox:x,oy:y,radius:r}=hand
    const sx=hand.x-x,sy=hand.y-y
    const scale=r/Math.max(r,Math.hypot(sx,sy))
    const dx=sx*scale,dy=sy*scale
    if(ui?.touchStick)return ui.touchStick(side,{x,y,dx,dy,radius:r})
    if(!doc?.body||!getSettings().hints)return
    let guide=ring
    if(!guide){
      guide=doc.createElement('div')
      const thumb=doc.createElement('span')
      guide.setAttribute('aria-hidden','true')
      guide.style.cssText='position:fixed;pointer-events:none;top:0;left:0;z-index:12;box-sizing:border-box;border:1px solid #f5d598a6;border-radius:50%;background:#211c1633;box-shadow:0 0 0 3px #1713104d,inset 0 0 0 3px #ebd49f26'
      thumb.style.cssText='position:absolute;pointer-events:none;top:50%;left:50%;width:48%;height:48%;border:1px solid #ffe1adba;border-radius:50%;background:#f3d29242'
      if(side==='look')guide.style.opacity='.52'
      guide.style.width=guide.style.height=2*r+'px'
      guide.append(thumb)
      doc.body.append(guide)
      rings.set(side,guide)
    }
    guide.style.transform='translate('+(x-r)+'px,'+(y-r)+'px)'
    guide.firstChild.style.transform='translate(-50%,-50%) translate('+dx+'px,'+dy+'px)'
  }
}

export function controls(canvas,action,steer,zoom,inFlight,inspecting,ui) {
  const doc=canvas?.ownerDocument,win=doc?.defaultView??globalThis.window
  const keys=new Set(),hands=new Map(),listeners=[]
  const guide=guides(doc,ui)
  const touchAction=canvas?.style?.touchAction
  let mouse, move=null, dx=0,dz=0,running=false
  let paused=false,disposed=false,foreground=true
  const enabled=()=>!paused&&!disposed&&foreground&&!doc?.hidden
  function bind(target,type,listener,options) {
    target.addEventListener(type,listener,options)
    listeners.push(()=>target.removeEventListener(type,listener,options))
  }
  function look(x,y) {
    if(!Number.isFinite(x+y)||(!x&&!y))return
    const prefs=getSettings(),scale=prefs.mouse*.01
    steer(x*scale,y*scale*(prefs.invert?-1:1))
  }
  function clear() {
    keys.clear()
    mouse?.cancel()
    const ids=[...hands.keys()]
    hands.clear()
    move=null
    dx=dz=0
    running=false
    for(const id of ids) {
      try { if(canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id) } catch {}
    }
    guide('move',null)
    guide('look',null)
    gamepad.clear()
  }
  function suspend() {
    foreground=false
    clear()
  }
  function resume() {
    foreground=doc?.hasFocus?.()!==false
  }
  function keyboard(e) {
    if(!enabled()||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||
       e.isComposing||editable(e.target))return
    if((e.code==='Space'||e.code==='KeyC')&&!inFlight?.())return
    if(e.code==='Space'&&e.target?.closest?.('button,a[href],[role="button"]'))return
    if(movement.has(e.code)) {
      // OS key repeats can survive a modal dialog or a focus change.
      if(!e.repeat)keys.add(e.code)
      e.preventDefault()
    } else if(actions.has(e.code)) {
      e.preventDefault()
      if(!e.repeat)action(e.code,!!e.shiftKey)
    }
  }

  function partner(hand) {
    for(const other of hands.values())if(other!==hand&&other.touch&&other!==move)return other
  }
  function begin(e) {
    if(!enabled()||e.defaultPrevented||e.pointerType==='mouse'||hands.has(e.pointerId))return
    const touch=e.pointerType==='touch'
    if(!touch&&e.pointerType!=='pen')return
    const rect=canvas.getBoundingClientRect()
    const {clientX:x,clientY:y,pointerId:id}=e
    const left=touch&&!inspecting?.()&&x<rect.left+rect.width*.5
    const other=touch&&partner()
    if(left?move:other&&partner(other))return
    if(e.cancelable)e.preventDefault()
    mouse?.release()
    const radius=clamp(Math.min(rect.width,rect.height)*.142,44,72)
    const hand={x,y,ox:x,oy:y,touch,radius}
    hands.set(id,hand)
    if(left)move=hand
    if(touch)guide(left?'move':'look',!left&&other?null:hand)
    try { canvas.setPointerCapture?.(id) } catch {}
  }
  function drag(e) {
    const hand=hands.get(e.pointerId)
    if(!hand||!enabled())return
    const {clientX:x,clientY:y}=e
    const lastX=hand.x,lastY=hand.y
    hand.x=x
    hand.y=y
    if(hand===move){
      // A circular dead zone leaves room for a resting thumb to drift.
      const sx=x-hand.ox,sy=hand.oy-y,r=Math.hypot(sx,sy)
      const strength=clamp((r/hand.radius-.085)/.915,0,1)
      dx=strength*sx/(r||1)
      dz=strength*sy/(r||1)
      running=strength>(running ? .87 : .965)
      guide('move',hand)
      return
    }
    const other=hand.touch&&partner(hand)
    if(other){
      const before=Math.hypot(lastX-other.x,lastY-other.y)
      zoom((before-Math.hypot(x-other.x,y-other.y))*.018)
      return
    }
    if(hand.touch){
      const sx=x-hand.ox,sy=y-hand.oy
      const k=hand.radius/Math.max(hand.radius,Math.hypot(sx,sy))
      hand.ox=x-sx*k
      hand.oy=y-sy*k
      guide('look',hand)
    }
    look(x-lastX,y-lastY)
  }
  function release(e) {
    const hand=hands.get(e.pointerId)
    if(!hand)return
    hands.delete(e.pointerId)
    if(move===hand){
      dx=dz=0
      running=false
      move=null
      guide('move',null)
    }else if(hand.touch){
      const other=partner()
      if(other){other.ox=other.x;other.oy=other.y}
      guide('look',other)
    }
  }

  if(win&&canvas) {
    canvas.style.touchAction='none'
    if(doc)mouse=mouseLook(canvas,bind,look,()=>enabled()&&!hands.size,ui,clear)
    bind(win,'keydown',keyboard)
    bind(win,'keyup',e=>keys.delete(e.code),true)
    bind(win,'blur',suspend)
    bind(win,'focus',resume)
    bind(win,'pagehide',suspend)
    bind(win,'pageshow',resume)
    if(doc){
      bind(doc,'visibilitychange',()=>doc.hidden?suspend():resume())
      bind(doc,'focusin',e=>{if(editable(e.target))clear()})
    }
    bind(canvas,'pointerdown',begin)
    bind(canvas,'pointermove',drag)
    for(const name of ['lostpointercapture','pointerup','pointercancel'])bind(canvas,name,release)
    // A denied capture can send the release to another element.
    bind(win,'pointerup',release)
    bind(win,'pointercancel',release)
    bind(canvas,'touchmove',e=>{
      if(enabled()&&e.cancelable)e.preventDefault()
    },{passive:false})
    bind(canvas,'wheel',e=>{
      if(!enabled()||e.defaultPrevented||e.ctrlKey||e.metaKey)return
      e.preventDefault()
      const unit=e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1
      zoom(clamp(e.deltaY*unit,-180,180)*.005)
    },{passive:false})
    bind(canvas,'contextmenu',e=>e.preventDefault())
  }

  const down=(key,arrow)=>keys.has(key)||keys.has(arrow)?1:0
  function read() {
    if(!enabled())return neutral()
    // The shell samples the pad once per frame and consumes camera
    // deltas on the first read. Pad sensitivity is already applied there.
    const pad=gamepad.read()
    if(pad.lookX||pad.lookY)steer(pad.lookX,pad.lookY)
    if(pad.zoom)zoom(pad.zoom)
    const kx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
    const kz=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')
    const digital=kx!==0||kz!==0
    const x=digital?kx:move?dx:pad.x
    const z=digital?kz:move?dz:pad.z
    const lift=Number(keys.has('Space'))-Number(keys.has('KeyC'))
    return {
      x,z,touch:!digital&&!!move,
      strength:digital?1:move?Math.min(1,Math.hypot(dx,dz)):pad.strength,
      trot:keys.has('KeyZ')||pad.trot,canter:keys.has('KeyX')||pad.canter,
      fast:!!down('ShiftLeft','ShiftRight')||pad.fast||(!digital&&running),
      lift:inFlight?.()?clamp(lift+pad.lift,-1,1):0
    }
  }
  return {
    read,keys,clear,
    get looking(){return !!mouse?.active},
    pause(flag){
      paused=!!flag
      if(paused)mouse?.release()
      clear()
    },
    dispose(){
      if(disposed)return
      disposed=true
      mouse?.release()
      clear()
      listeners.forEach(remove=>remove())
      if(canvas?.style)canvas.style.touchAction=touchAction
    }
  }
}
