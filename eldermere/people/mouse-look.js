// A world click must start and finish on the canvas. A menu closing,
// pointer cancellation, a drag or a synthetic touch click cannot capture.
export function mouseLook(canvas, bind, steer, enabled, ui, unlocked) {
  const doc=canvas.ownerDocument
  const win=doc.defaultView || window
  let press=null, click=null, pending=null, mode='', point=null
  let refocus=false, focusTime=-Infinity
  const owns=()=>doc.pointerLockElement===canvas
  const ready=()=>enabled()&&!doc.hidden&&doc.hasFocus?.()!==false
  const plain=e=>e.isTrusted&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&
    !e.sourceCapabilities?.firesTouchEvents&&e.button===0
  const inside=e=>{
    const r=canvas.getBoundingClientRect?.()
    return !r||(e.clientX>=r.left&&e.clientY>=r.top&&e.clientX<r.right&&e.clientY<r.bottom)
  }
  function change(next) {
    const active=!!mode
    mode=next
    if(active!==!!next)ui?.mouseLook?.(!!next)
  }
  function drop() {
    const id=press?.id
    press=null
    try { if(id!==undefined&&canvas.hasPointerCapture?.(id))canvas.releasePointerCapture(id) } catch {}
  }
  function cancel() {
    drop()
    click=pending=point=null
  }
  function exit() {
    if(!owns())return
    // Browsers can revoke a lock between the check and the request.
    try { doc.exitPointerLock?.()?.catch?.(()=>{}) } catch {}
  }
  function release() {
    cancel()
    change('')
    exit()
  }
  function denied(request) {
    if(!request||request!==pending||owns())return
    pending=null
    if(!ready()||doc.pointerLockElement)return
    change('local')
  }
  function granted(request) {
    if(!owns()||mode==='locked')return
    if(!request||pending!==request||!ready())return exit()
    pending=point=null
    change('locked')
  }
  bind(canvas,'pointerdown',e=>{
    click=null
    if(e.pointerType!=='mouse'||!e.isPrimary||mode||pending||press||
       !ready()||doc.pointerLockElement||e.defaultPrevented||
       e.ctrlKey||e.metaKey||e.altKey||e.sourceCapabilities?.firesTouchEvents||
       (e.button!==0&&e.button!==2)||e.timeStamp-focusTime<64)return
    press={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false,eligible:plain(e)}
    try { canvas.setPointerCapture?.(e.pointerId) } catch {}
  })
  function drag(e) {
    if(!press||press.id!==e.pointerId||!ready())return
    const dx=e.clientX-press.x,dy=e.clientY-press.y
    if(!press.drag&&Math.hypot(dx,dy)<=4)return
    press.drag=true
    press.x=e.clientX
    press.y=e.clientY
    if(dx||dy)steer(dx,dy)
  }
  bind(canvas,'pointermove',drag)
  bind(canvas,'pointerup',e=>{
    if(!press||press.id!==e.pointerId)return
    drag(e)
    if(press?.eligible&&!press.drag&&plain(e)&&inside(e)&&ready()){
      click={id:press.id,x:e.clientX,y:e.clientY,time:e.timeStamp}
    }
    drop()
  })
  bind(canvas,'lostpointercapture',e=>{if(press?.id===e.pointerId)drop()})
  bind(canvas,'pointercancel',e=>{if(press?.id===e.pointerId)drop();click=null})
  for(const name of ['pointercancel','pointerup'])bind(win,name,e=>{
    if(e.target!==canvas&&e.pointerId===press?.id)drop()
  })
  bind(canvas,'click',e=>{
    const tap=click
    click=null
    if(!tap||!plain(e)||e.defaultPrevented||e.detail===0||
       (e.pointerType&&e.pointerType!=='mouse')||
       (e.pointerId>0&&e.pointerId!==tap.id)||e.timeStamp-tap.time>500||
       Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>4||
       mode||pending||doc.pointerLockElement||!ready())return
    const request=pending=point={x:e.clientX,y:e.clientY}
    if(!canvas.requestPointerLock)return denied(request)
    try {
      // Legacy implementations signal only via pointerlockchange/error.
      canvas.requestPointerLock()?.then?.(()=>granted(request),()=>denied(request))
    } catch { denied(request) }
  })
  bind(doc,'pointerlockchange',()=>{
    if(owns())return granted(pending)
    if(mode==='locked'){
      // Native Escape may never arrive as a key event. Explicit pause,
      // blur and disposal disarm this path before leaving the lock.
      change('')
      unlocked?.()
      if(ready()&&!doc.pointerLockElement)ui?.setPaused?.(true)
    }else if(doc.pointerLockElement)release()
  })
  bind(doc,'pointerlockerror',()=>denied(pending))
  bind(doc,'mousemove',e=>{
    if((!mode&&!pending)||!ready()||e.sourceCapabilities?.firesTouchEvents)return
    let x,y
    if(mode==='locked') {
      if(!owns())return
      x=e.movementX
      y=e.movementY
    }else{
      // Some hosts neither grant the lock nor signal rejection. Accept
      // canvas motion while waiting, then switch to native deltas if
      // granted. Never count the trip outside the canvas on re-entry.
      if(doc.pointerLockElement||e.target!==canvas){point=null;return}
      if(!mode)change('local')
      const last=point
      point={x:e.clientX,y:e.clientY}
      if(!last)return
      x=point.x-last.x
      y=point.y-last.y
    }
    if((x||y)&&Number.isFinite(x+y))steer(x*.68,y*.76)
  })
  bind(canvas,'mouseleave',()=>{point=null})
  bind(doc,'visibilitychange',()=>{if(doc.hidden)release()})
  bind(win,'pagehide',release)
  bind(win,'blur',()=>{refocus=true;release()})
  bind(win,'focus',e=>{
    if(refocus)focusTime=e.timeStamp
    refocus=false
  })
  return {release,cancel,get active(){return !!mode}}
}
