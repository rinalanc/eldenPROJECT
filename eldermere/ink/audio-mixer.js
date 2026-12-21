// Keep each player's level separate from the score's own automation.
// The two rooms fade independently and the library can open much later.
export function makeMixer(build,host=window,page=document) {
  const levels={master:1,music:1,effects:1}
  const channels={music:[],effects:[]}
  let ctx,output,pauseEnd,suspending
  let muted=false,paused=false,activated=false,shown=true,focused=page.hasFocus?.()??true
  const foreground=()=>shown && focused && !page.hidden
  const awake=()=>foreground() && !paused
  const audible=()=>awake() && !muted && levels.master>0

  function channel(parent,key) {
    const node=ctx.createGain()
    node.gain.value=levels[key]
    node.connect(parent)
    channels[key].push(node.gain)
    return node
  }
  function fade(param,value,seconds=.028) {
    const at=ctx.currentTime
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(at)
    else {
      const present=param.value
      param.cancelScheduledValues(at)
      param.setValueAtTime(present,at)
    }
    const opening=param===output.gain && value>0
    if (seconds && (ctx.state==='running' || opening)) param.linearRampToValueAtTime(value,at+seconds)
    else param.setValueAtTime(value,at)
  }
  function suspend() {
    if (ctx.state!=='running' || suspending) return
    const stop=suspending=ctx.suspend()
    stop.catch(()=>{}).then(()=>{ if (stop===suspending) suspending=null })
  }
  function resume() {
    if (ctx.state==='running' && !suspending) {
      activated=true
      return
    }
    suspending=null
    // A browser may hold this promise until the next trusted gesture.
    // Retry on input and recheck focus when the device actually opens.
    ctx.resume().then(()=>{
      activated=true
      if (!awake() && !pauseEnd) suspend()
    }).catch(()=>{})
    if (ctx.state==='running') activated=true
  }
  function sync() {
    if (!output) return
    pauseEnd=null
    if (!foreground()) {
      fade(output.gain,0,0)
      suspend()
    } else if (paused) {
      fade(output.gain,0,.011)
      // Stop the audio clock after the fade. A fast resume invalidates
      // this stop, even if another pause follows before it fires.
      if (ctx.state!=='running') return
      const end=pauseEnd=ctx.createConstantSource()
      end.offset.value=0
      end.connect(output)
      end.onended=()=>{
        end.disconnect()
        if (end===pauseEnd) {
          pauseEnd=null
          suspend()
        }
      }
      end.start()
      end.stop(ctx.currentTime+.023)
    } else {
      fade(output.gain,muted?0:levels.master)
      resume()
    }
  }
  function openDevice() {
    if (ctx) return true
    const Context=host.AudioContext || host.webkitAudioContext
    if (!Context) return false
    try {
      ctx=new Context({latencyHint:'interactive'})
      return true
    } catch { return false }
  }
  function prime() {
    if (!ctx && openDevice()) suspend()
  }
  function unlock() {
    if (!foreground() || !openDevice()) return
    if (output) {
      // Some browsers require touch or keyboard input even after a
      // controller press. Accept that first gesture in the pause menu.
      if (!paused || !activated) resume()
      return
    }
    const master=ctx.createGain()
    master.gain.value=.62
    const limiter=ctx.createDynamicsCompressor()
    limiter.threshold.value=-15
    limiter.knee.value=12
    limiter.ratio.value=4
    limiter.attack.value=.005
    limiter.release.value=.22
    // Put the user trim after the compressor so it cannot be undone by
    // changing the amount of compression at louder moments.
    output=ctx.createGain()
    output.gain.value=0
    master.connect(limiter).connect(output).connect(ctx.destination)
    build(ctx,master,channel)
    if (paused) resume()
    sync()
  }
  function setLevels(settings) {
    let changed=false
    for (const key of ['music','effects','master']) {
      const percent=settings?.[key]
      if (!Number.isFinite(percent)) continue
      const value=Math.max(0,Math.min(1,percent/100))
      if (levels[key]===value) continue
      levels[key]=value
      if (key==='master') changed=true
      else for (const param of channels[key]) fade(param,value)
    }
    if (typeof settings?.muted==='boolean' && muted!==settings.muted) {
      muted=settings.muted
      changed=true
    }
    if (changed && awake()) sync()
  }
  host.addEventListener('pointerdown',unlock,true)
  host.addEventListener('pointerup',unlock,true)
  host.addEventListener('keydown',unlock,true)
  host.addEventListener('blur',()=>{ focused=false; sync() })
  host.addEventListener('focus',()=>{ focused=true; sync() })
  host.addEventListener('pagehide',()=>{ shown=false; sync() })
  host.addEventListener('pageshow',()=>{ shown=true; focused=page.hasFocus?.()??true; sync() })
  page.addEventListener('visibilitychange',sync)
  return {
    prime,unlock,setLevels,
    setMuted(value){ setLevels({muted:!!value}) },
    toggle(){ setLevels({muted:!muted}); if (!muted) unlock() },
    get enabled(){ return !muted },
    get active(){ return !!output && audible() && ctx.state==='running' },
    setPaused(value){
      if (paused===!!value) return
      paused=!!value
      sync()
    },
  }
}
