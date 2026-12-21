// Pixel budgets preserve the viewport aspect in portrait, landscape and embeds.
const pixels={Light:1280*720,Balanced:1920*1080,High:2560*1440,Ultra:3840*2160}
const tiers=['Ultra','High','Balanced','Balanced','Light','Light','Light','Light']
const areas=[pixels.High,pixels.High,pixels.Balanced,1600*900,pixels.Light,1024*576,896*504,768*432]
const factors=[1,1,1,.9,.82,.68,.56,.44]
const requested=prefs=>Object.hasOwn(pixels,prefs.quality)?prefs.quality:'Auto'
const ceiling=patch=>patch?.quality==='low'?4:patch?.quality==='medium'?2:0
const periodOf=prefs=>[30,60].includes(prefs.limit)?1000/prefs.limit:0
const profiles=new WeakMap()

function profile(renderer,win) {
  if(profiles.has(renderer))return profiles.get(renderer)
  const gl=renderer.getContext()
  let gpu='',limit=renderer.capabilities.maxTextureSize
  // Read caps once, before drawing. Debug adapter strings can be unavailable.
  if(gl.MAX_RENDERBUFFER_SIZE)limit=Math.min(limit,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)||limit)
  if(gl.MAX_VIEWPORT_DIMS){
    const dims=gl.getParameter(gl.MAX_VIEWPORT_DIMS)
    if(dims)limit=Math.min(limit,dims[0],dims[1])
  }
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  if(info)gpu=gl.getParameter(info.UNMASKED_RENDERER_WEBGL)||''
  const nav=win.navigator||{}
  const touch=win.matchMedia?.('(pointer: coarse)')?.matches??(nav.maxTouchPoints>0)
  const small=touch||nav.deviceMemory<=4||nav.hardwareConcurrency<=4||
    /SwiftShader|llvmpipe|Basic Render Driver|Intel.*(?:U?HD|Iris)|Vega [3-8]\b|Mali|Adreno|PowerVR/i.test(gpu)
  const desktop=!small&&!/Laptop|Mobile|Max-Q/i.test(gpu)
  const fast=desktop&&/RTX (?:[45]0[89]0)|RX (?:7900 XT|9070 XT)/i.test(gpu)
  const strong=desktop&&/RTX (?:[345]0[789]0)|RX (?:6[89]00|7[89]00|9070)/i.test(gpu)
  const result={limit,small,start:small?4:fast?0:strong?1:2}
  profiles.set(renderer,result)
  return result
}

export function warmStartup(renderer,prefs,win=window) {
  if(ceiling(win.patch)||requested(prefs)==='Light')return false
  const {small,start}=profile(renderer,win)
  return !small&&(start<2||win.navigator?.deviceMemory>=8||requested(prefs)!=='Auto')
}

export function createPerformance({renderer,camera,canvas,press,mirror,ink,prefs,scale=1,onSize,win=window}) {
  const {small,start,limit}=profile(renderer,win)
  const best=Math.min(start,2)
  const patch=win.patch
  const multiplier=Number.isFinite(scale)?Math.max(.5,Math.min(2,scale)):1
  let quality,host,tier,step=start,period=periodOf(prefs),deadline=-Infinity
  let w=0,h=0,sampling=1,ratio=1,autoScale=1,pending=false
  let prior=null,elapsed=0,count=0,peak=0,settle=0,slow=0,steady=0
  let frameMs=0,probation=0,recovery=7

  function sampleReset() {
    prior=null
    elapsed=count=peak=slow=steady=0
    settle=3
  }
  function reset() {
    deadline=-Infinity
    sampleReset()
  }
  function resize(photoRatio) {
    const next=requested(prefs),cap=ceiling(patch)
    // Keep existing reductions on a host downgrade. An upgrade or a new
    // user choice may again use the device's preferred starting point.
    if(quality!==next||host!==cap) {
      if(quality!==next||cap<host)step=start
      quality=next
      host=cap
      probation=0
      recovery=7
    }
    pending=false
    const x=Math.max(1,win.innerWidth),y=Math.max(1,win.innerHeight)
    const auto=quality==='Auto'
    const level=Math.max(cap,auto?step:tiers.indexOf(quality))
    const nextTier=tiers[level]
    const dpr=Math.min(win.devicePixelRatio||1,cap===4?.75:cap===2?1:2)
    const deviceArea=auto&&small?1600*900:Infinity
    const hostArea=cap===4?pixels.Light:cap===2?1600*900:Infinity
    const fit=area=>Math.sqrt(area/(x*y))
    const maxRatio=Math.min(limit/Math.max(x,y),fit(hostArea),cap?dpr:Infinity)
    const base=auto?areas[best]:pixels[nextTier]
    const nominal=Math.min(dpr,fit(Math.min(deviceArea,hostArea,base)))
    // At 1080p a High to Balanced switch alone would only save cost near
    // water. Reduce the main pass on that transition in dry areas too.
    const factor=step===2&&level===2&&start<2?.94:factors[level]
    const adaptive=Math.min(dpr*factor,fit(areas[level]))
    const native=auto?Math.min(nominal,Math.max(fit(640*360),adaptive)):nominal
    const photo=Number.isFinite(photoRatio)&&photoRatio>0
    ratio=Math.min(maxRatio,photo?photoRatio:native*multiplier)
    autoScale=auto&&!photo?ratio/Math.min(maxRatio,nominal*multiplier):1
    const width=Math.max(1,Math.round(x*ratio)),height=Math.max(1,Math.round(y*ratio))
    // Ultra keeps the original four scene samples per output pixel through
    // 1440p. Large native outputs and stills are already high resolution.
    const samples=nextTier==='Ultra'&&width*height<=pixels.High+(width+height)*.5&&
      2*Math.max(width,height)<=limit?2:1
    const changed=w!==width||h!==height||sampling!==samples||tier!==nextTier
    const aspectChanged=camera.aspect!==x/y
    const bufferChanged=canvas.width!==width||canvas.height!==height
    w=width
    h=height
    tier=nextTier
    sampling=samples
    sampleReset()
    if(!changed&&!aspectChanged&&!bufferChanged)return
    camera.aspect=x/y
    camera.updateProjectionMatrix()
    const {inkPitch,inkFocus}=ink.uniforms
    inkPitch.value=sampling===2?1.68:1
    inkFocus.value=1320*Math.tan(camera.fov*Math.PI/360)*inkPitch.value/(h*sampling)
    if(bufferChanged)renderer.setSize(w,h,false)
    if(changed){
      press.resize(w,h,sampling,tier)
      mirror.resize(w,h,tier)
    }
    onSize?.({w,h,sampling,tier})
  }
  function apply() {
    const next=periodOf(prefs)
    if(period!==next){period=next;reset()}
    if(quality!==requested(prefs))resize()
  }
  function allow(now) {
    // Retain fractional refresh time, e.g. 60 frames over 144 display ticks.
    // After a genuine stall discard missed slots instead of racing to catch up.
    if(period){
      if(now+1<deadline)return false
      // A 59.94 Hz clock slips a full refresh behind 60 Hz periodically.
      // Absorb that drift without restarting the schedule on a jittery tick.
      deadline=now-deadline>period*1.5?now+period:Math.max(now,deadline+period)
    }
    // Resizing a WebGL canvas also clears it. Apply pending changes only
    // immediately before a frame that will actually draw.
    if(pending)resize()
    return true
  }
  function measure(now) {
    const dt=now-prior
    if(prior===null||dt<=0||dt>3000){
      sampleReset()
      prior=now
      return
    }
    prior=now
    if(settle){settle--;return}
    elapsed+=dt
    peak=Math.max(peak,dt)
    count++
    if(elapsed<950||count<6)return
    frameMs=elapsed/count
    // Include hitches in the public timing, but ignore one outlier per
    // window when deciding whether to rebuild the render targets.
    const load=(elapsed-peak)/((count-1)*(period||1000/60))
    elapsed=count=peak=0
    if(quality!=='Auto')return
    slow=load>1.15?slow+1:0
    steady=load<1.045?steady+1:0
    const floor=Math.max(host,best)
    if((slow>=2||load>1.5)&&step<tiers.length-1){
      if(probation)recovery=Math.min(28,2*recovery)
      probation=0
      step=Math.min(tiers.length-1,Math.max(host,step)+(load>1.9?2:1))
      pending=true
    } else if(steady>=recovery&&step>floor){
      step--
      probation=4
      pending=true
    } else if(probation>0){
      probation--
      if(!probation)recovery=7
    }
  }
  const hostChanged=()=>{pending=true}
  patch?.addEventListener?.('qualitychange',hostChanged)
  function dispose(){patch?.removeEventListener?.('qualitychange',hostChanged)}
  return {
    resize,apply,allow,measure,reset,dispose,
    get quality(){return quality},get tier(){return tier},
    get scale(){return ratio},get autoScale(){return autoScale},
    get fps(){return frameMs?1000/frameMs:0},get frameMs(){return frameMs}
  }
}
