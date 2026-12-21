import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {createPerformance,warmStartup} from '../eldermere/shell/performance.js'
import {makePrint} from '../eldermere/ink/print.js'
import {makeMirror} from '../eldermere/ink/mirror.js'
import {projectDepth} from '../eldermere/ink/depth.js'

const fast='ANGLE (NVIDIA, NVIDIA GeForce RTX 5080 (0x00002C02) Direct3D11)'
function device({quality='Auto',limit=0,width=1920,height=1080,dpr=1,gpu='',touch=false,
  ram=8,threads=12,host,texture=16384,buffer=16384,viewport=16384,scale}={}) {
  const patch=host?Object.assign(new EventTarget(),{quality:host}):null
  const win={innerWidth:width,innerHeight:height,devicePixelRatio:dpr,patch,
    navigator:{deviceMemory:ram,hardwareConcurrency:threads,maxTouchPoints:touch?5:0}}
  const gl={
    MAX_RENDERBUFFER_SIZE:1,MAX_VIEWPORT_DIMS:2,
    getExtension:()=>gpu?{UNMASKED_RENDERER_WEBGL:3}:null,
    getParameter:key=>[null,buffer,[viewport,viewport],gpu][key],
  }
  const canvas={width:300,height:150},camera={fov:48,updateProjectionMatrix(){}}
  const prefs={quality,limit},ink={uniforms:{inkPitch:{},inkFocus:{}}}
  const draws=[],passes=[],mirrors=[],events=[]
  const renderer={getContext:()=>gl,capabilities:{maxTextureSize:texture},
    setSize(w,h,style){
      assert.equal(style,false)
      draws.push([w,h])
      canvas.width=w;canvas.height=h
    }}
  const press={resize:(...args)=>passes.push(args)}
  const mirror={resize:(...args)=>mirrors.push(args)}
  const perf=createPerformance({win,renderer,camera,canvas,press,mirror,ink,prefs,scale,onSize:s=>events.push(s)})
  perf.resize()
  let t=0
  function run(hz,seconds,jitter=0){
    let accepted=0
    const n=Math.round(seconds*hz)
    for(let i=0;i<n;i++){
      const now=t+i*1000/hz+jitter*Math.sin(i*.9)
      if(perf.allow(now)){perf.measure(now);accepted++}
    }
    t+=n*1000/hz
    return accepted
  }
  const change=value=>{patch.quality=value;patch.dispatchEvent(new Event('qualitychange'))}
  return {perf,win,canvas,camera,prefs,ink,events,draws,passes,mirrors,run,change,
    gap:ms=>{t+=ms},size:()=>[canvas.width,canvas.height],warm:()=>warmStartup(renderer,prefs,win)}
}

test('manual presets resize print, history and reflections together and stay fixed under load',()=>{
  const f=device({width:2560,height:1440,dpr:2})
  for(const [tier,w,h,sampling] of [
    ['Ultra',3840,2160,1],['High',2560,1440,1],['Balanced',1920,1080,1],['Light',1280,720,1]
  ]){
    f.prefs.quality=tier
    f.perf.apply()
    f.run(12,8)
    assert.deepEqual(f.size(),[w,h])
    assert.deepEqual(f.events.at(-1),{w,h,sampling,tier})
    assert.deepEqual(f.passes.at(-1),[w,h,sampling,tier])
    assert.deepEqual(f.mirrors.at(-1),[w,h,tier])
    assert.equal(f.perf.quality,tier)
    assert.equal(f.perf.autoScale,1)
  }
})

test('Ultra keeps four samples through 1440p and respects hardware ceilings and capture size',()=>{
  const f=device({quality:'Ultra',width:2560,height:1440})
  assert.deepEqual(f.passes.at(-1),[2560,1440,2,'Ultra'])
  assert.equal(f.ink.uniforms.inkPitch.value,1.68)
  const expected=1320*Math.tan(24*Math.PI/180)*1.68/2880
  assert.ok(Math.abs(f.ink.uniforms.inkFocus.value-expected)<1e-10)
  f.perf.resize(1.5)
  assert.deepEqual(f.passes.at(-1),[3840,2160,1,'Ultra'])
  f.perf.resize()
  assert.deepEqual(f.passes.at(-1),[2560,1440,2,'Ultra'])
  for(const caps of [{texture:4096},{buffer:4096},{viewport:4096}]){
    const wide=device({...caps,quality:'Ultra',width:8000,height:800})
    assert.deepEqual(wide.passes.at(-1),[4096,410,1,'Ultra'])
    wide.perf.resize(4)
    assert.deepEqual(wide.size(),[4096,410])
  }
})

test('zero-size, portrait and unchanged resizes keep a valid lens and avoid extra allocations',()=>{
  const f=device({width:0,height:0})
  assert.deepEqual(f.size(),[1,1])
  assert.equal(f.camera.aspect,1)
  Object.assign(f.win,{innerWidth:360,innerHeight:800,devicePixelRatio:3})
  f.perf.resize(new Event('resize'))
  f.perf.resize()
  f.perf.apply()
  assert.equal(f.passes.length,2)
  assert.equal(f.draws.length,2)
  assert.equal(f.camera.aspect,360/800)
  assert.deepEqual(f.size(),[720,1600])
  assert.deepEqual(device({scale:.75}).size(),[1440,810])
})

test('Auto identifies high-end desktop, constrained, touch and hidden adapters',()=>{
  for(const [spec,tier,warm] of [
    [{gpu:fast},'Ultra',true],
    [{gpu:'GeForce RTX 4070'},'High',true],
    [{gpu:'RTX 5080 Laptop GPU'},'Balanced',true],
    [{},'Balanced',true],
    [{gpu:'ANGLE (Intel(R) Iris(R) Xe Graphics)'},'Light',false],
    [{gpu:'SwiftShader'},'Light',false],
    [{gpu:fast,ram:4},'Light',false],
    [{gpu:fast,threads:4},'Light',false],
    [{gpu:fast,touch:true},'Light',false],
    [{gpu:fast,host:'medium'},'Balanced',false],
    [{gpu:fast,host:'low'},'Light',false],
  ]){
    const f=device(spec)
    assert.equal(f.perf.tier,tier,JSON.stringify(spec))
    assert.equal(f.warm(),warm)
    if(tier==='Light')assert.ok(f.canvas.width<=1280)
  }
  const unknown=device({quality:'obsolete',limit:-1})
  assert.equal(unknown.perf.quality,'Auto')
  assert.equal(unknown.run(144,2),288)
})

test('caps retain fractional refresh intervals, reject bursts and reset immediately',()=>{
  for(const hz of [30,50,59.94,60,75,90,100,120,144,165,240]){
    for(const limit of [30,60,0]){
      const f=device({limit,quality:'High'})
      const expected=15*Math.min(hz,limit||hz)
      assert.ok(Math.abs(f.run(hz,15,.29)-expected)<=1,'refresh '+hz+' limit '+limit)
    }
  }
  const f=device({limit:30})
  assert.deepEqual([0,10,87,99].map(f.perf.allow),[true,false,true,false])
  f.perf.reset()
  assert.equal(f.perf.allow(99),true)
  f.prefs.limit=60
  f.perf.apply()
  assert.equal(f.perf.allow(101),true)
  assert.equal(f.perf.allow(109),false)
  assert.equal(f.draws.length,1)
})

test('isolated long frames, display gaps and a deliberate 30 fps limit do not force a downgrade',()=>{
  for(const limit of [0,30,60]){
    const f=device({limit,gpu:fast})
    for(let k=0;k<4;k++){
      f.run(60,1)
      f.gap(276)
    }
    f.gap(60000)
    f.run(60,3)
    assert.equal(f.perf.tier,'Ultra')
    assert.equal(f.events.length,1)
    assert.ok(Math.abs(f.perf.fps-(limit||60))<.1)
  }
})

test('sustained pressure lowers cost and a failed recovery extends the hold period',()=>{
  const f=device({gpu:fast})
  f.run(48,1.4)
  assert.equal(f.perf.tier,'Ultra')
  f.run(48,1)
  assert.equal(f.perf.tier,'High')
  assert.equal(f.events.at(-1).sampling,1)
  assert.equal(f.draws.length,1)
  f.run(60,8)
  assert.equal(f.perf.tier,'Ultra')
  f.run(36,2)
  assert.equal(f.perf.tier,'High')
  f.run(60,9)
  assert.equal(f.perf.tier,'High')
  f.run(60,7)
  assert.equal(f.perf.tier,'Ultra')
  f.run(17,6)
  assert.equal(f.perf.tier,'Light')
  assert.ok(f.perf.autoScale<.6)
})

test('Auto can rescue very slow devices and later restore a capped mobile resolution',()=>{
  const f=device({touch:true})
  const start=f.canvas.width
  f.run(1.5,12)
  assert.ok(f.canvas.width<start)
  f.run(60,32)
  assert.equal(f.perf.tier,'Balanced')
  assert.ok(f.canvas.width<=1600)
})

test('a High to Balanced reduction saves main-pass work at 1080p, even far from water',()=>{
  const f=device({gpu:'NVIDIA GeForce RTX 4070',host:'high'})
  assert.equal(f.perf.tier,'High')
  f.run(48,2.3)
  assert.equal(f.perf.tier,'Balanced')
  assert.ok(f.canvas.width<1920)
  f.run(20,6)
  let area=f.canvas.width*f.canvas.height
  for(const cap of ['medium','low']){
    f.change(cap)
    f.run(60,.2)
    assert.equal(f.perf.tier,'Light')
    assert.ok(f.canvas.width*f.canvas.height<=area)
    area=f.canvas.width*f.canvas.height
  }
})

test('host changes wait until the next admitted frame and preserve the chosen preset',()=>{
  const f=device({host:'high',quality:'Ultra',width:1280,height:720,dpr:2,limit:30})
  f.run(120,1)
  f.change('medium')
  f.perf.apply()
  assert.deepEqual(f.size(),[2560,1440])
  f.run(120,.1)
  assert.deepEqual(f.passes.at(-1),[1280,720,1,'Balanced'])
  f.change('low')
  f.run(120,.1)
  assert.deepEqual(f.passes.at(-1),[960,540,1,'Light'])
  f.perf.resize(3)
  assert.deepEqual(f.size(),[960,540])
  assert.equal(f.prefs.quality,'Ultra')
  f.change('high')
  f.run(120,.1)
  assert.deepEqual(f.passes.at(-1),[2560,1440,2,'Ultra'])
  f.perf.dispose()
  f.change('low')
  f.run(120,.1)
  assert.equal(f.perf.tier,'Ultra')
})

test('30 and 60 caps tolerate jitter on a matching fractional refresh clock',()=>{
  for(const hz of [29.97,30,59.94,60]){
    const f=device({limit:Math.round(hz),quality:'Balanced'})
    const frames=Math.round(120*hz)
    let accepted=0,seed=9
    for(let i=0;i<frames;i++){
      seed=(1664525*seed+1013904223)>>>0
      if(f.perf.allow(1000*i/hz+3*seed/2**32))accepted++
    }
    assert.ok(frames-accepted<=2,'missed '+(frames-accepted)+' refreshes at '+hz)
  }
})

test('real print and mirror use fewer targets in Light, then resume with clean history',()=>{
  // Real Three objects and a call recorder. No WebGL context or display required.
  const output=[],scene=new THREE.Scene(),paper=new THREE.Texture()
  let target=null
  const renderer={
    capabilities:{reversedDepthBuffer:true},shadowMap:{autoUpdate:true},
    getRenderTarget:()=>target,setRenderTarget:value=>{target=value},
    render:()=>output.push(target),
  }
  const camera=projectDepth(new THREE.PerspectiveCamera(48,16/9,.055,725),renderer)
  camera.position.set(51.53,3,-122)
  camera.lookAt(51.53,-2,-132)
  const water=new THREE.Mesh(new THREE.PlaneGeometry(22,22))
  water.name='Stillwater'
  water.rotation.x=-Math.PI/2
  water.position.set(51.53,-2,-132)
  water.geometry.computeBoundingBox()
  scene.add(water)
  const uniforms={inkMirror:{value:paper},inkMirrorMix:{value:0},inkMirrorVP:{value:new THREE.Matrix4()},
    inkOffering:{value:new THREE.Vector4()}}
  const mirror=makeMirror(renderer,scene,camera,{group:scene},{uniforms})
  const press=makePrint(renderer,camera,paper)
  let historyPage,reflector
  try{
    for(const [tier,sampling,expected,mirrorWidth] of [
      ['Ultra',2,4,1152],['Light',1,2,0],['Balanced',1,4,640],['High',1,4,890]
    ]){
      output.length=0
      press.resize(1920,1080,sampling,tier)
      mirror.resize(1920,1080,tier)
      mirror.render()
      press.draw(scene)
      assert.equal(press.target.width,1920*sampling)
      assert.equal(press.target.height,1080*sampling)
      assert.equal(press.target.depthTexture.type,THREE.FloatType)
      assert.equal(press.history,tier!=='Light')
      assert.equal(mirror.active,tier!=='Light')
      assert.equal(mirror.size?.[0]??0,mirrorWidth)
      assert.equal(output.length,expected)
      assert.equal(target,null)
      assert.equal(water.visible,true)
      assert.equal(renderer.shadowMap.autoUpdate,true)
      if(tier==='Ultra'){
        reflector=output[0]
        historyPage=output.at(-2)
      }else if(tier==='Light'){
        assert.equal(historyPage.width,4)
        assert.equal(reflector.width,4)
        assert.equal(uniforms.inkMirror.value,paper)
        assert.equal(uniforms.inkMirrorMix.value,0)
      }
    }
    press.resize(3840,2160,1,'Ultra')
    assert.equal(press.history,false)
  }finally{
    mirror.dispose()
    press.dispose()
    water.geometry.dispose()
    water.material.dispose()
    paper.dispose()
  }
})
