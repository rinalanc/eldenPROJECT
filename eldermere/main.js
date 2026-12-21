import {prepareGlass} from './ink/lancets.js'
import * as THREE from 'three'
import { projectDepth } from './ink/depth.js'
import { createWorld } from './world.js'
import { createPeople } from './people.js'
import { prepareVotive } from './people/votive.js'
import { makePlate, makeInk } from './ink/nib.js'
import { makeCity } from './ink/city.js'
import { makePrint } from './ink/print.js'
import { makeLight } from './ink/light.js'
import { makeSky } from './ink/sky.js'
import { makeMirror } from './ink/mirror.js'
import { makeAudio } from './ink/audio.js'
import { makeRites } from './ink/rites.js'
import { makeGlade } from './ink/glade.js'
import { linkPrint, shareRigs, linkShadows, waitForPrint } from './ink/link.js'
import { mountReadingRoom, mixedScore } from './library/index.js'

import { getSettings } from './shell/settings.js'
import { createPerformance, warmStartup } from './shell/performance.js'

// Yield between batches of geometry. Keep the title responsive and give
// texture decoders and the GPU time to work on the previous batch.
let previousBatch=0
async function paint(){
  if(performance.now()-previousBatch<23)return
  // A chain of scheduler.yield continuations can outrank pending input,
  // animation frames and normal tasks throughout a long build. Hand each
  // substantial batch back to the browser for a full event-loop turn.
  await new Promise(resolve=>{
    if(document.hidden){setTimeout(resolve,35);return}
    const guard=setTimeout(resolve,72)
    requestAnimationFrame(()=>{clearTimeout(guard);setTimeout(resolve,0)})
  })
  previousBatch=performance.now()
}

export async function boot({ui,chronicle,canvas,survey}) {
  const prefs=getSettings(), seed=127149
  const pilgrim=prepareVotive()
  const roomSites = new Set(['library','bell','book','codex'])
  const timing={}
  const renderer=new THREE.WebGLRenderer({
    reversedDepthBuffer:true, canvas, antialias:false, alpha:false, powerPreference:'high-performance'
  })
  const canWarm=warmStartup(renderer,prefs)
  if(canWarm)prepareGlass(renderer)
  ui.stage('Lighting the sky…')
  await paint()
  renderer.info.autoReset = false
  renderer.setClearColor(0x211f20)
  const scene = new THREE.Scene()
  const camera = projectDepth(new THREE.PerspectiveCamera(48, 16 / 9, .055, 725),renderer)
  scene.name = 'Eldermere'
  scene.add(camera)
  const plate = makePlate(seed)
  const ink = makeCity(makeInk(plate))
  const press = makePrint(renderer,camera,plate,ink.uniforms.inkImpression)
  const light = makeLight(scene,renderer,ink)
  await paint()
  const heavens = makeSky(scene,plate,seed)
  await paint()
  let submit = linkPrint(renderer,scene,camera,press,heavens)

  ui.primeMap()
  await paint()
  const audio=makeAudio(camera,seed,mixedScore)
  audio.setLevels(prefs)
  audio.setPaused(true)
  audio.prime()
  const setup={scene,renderer,camera,ink,audio,ui,seed,prefs,chronicle}
  const world=await createWorld({...setup,survey:await survey,onMesh:mesh=>submit?.(mesh)},paint)
  ink.connectCity(renderer,world)
  await paint()
  const mirror = makeMirror(renderer,scene,camera,world,ink)
  ui.stage('Saddling Rowan…')
  const people = await createPeople({...setup, world, onLook:() => {
    // Relative mouse motion may start when the player is already
    // looking around, with no new pointerdown to release a guided view.
    if (ui.ready && (rites.vision.age >= 0 || rites.vision.ascent)) rites.interrupt()
  },heroModel:await pilgrim},paint)
  const glade = makeGlade({...setup,people})
  shareRigs(scene,submit)
  linkShadows(renderer,scene,camera,press.target)
  submit = null

  await paint()
  const rites = makeRites({...setup,canvas,people,heavens,world})

  let t=0,last=0,w=1,h=1,sampling=1,lastPoll=0
  const perf=createPerformance({renderer,camera,canvas,press,mirror,ink,prefs,
    onSize(size) {
      w=size.w;h=size.h;sampling=size.sampling
      if(ui.paused)refocusPoints(h*sampling)
      last=0
    }
  })
  function resetClock(){
    last=0
    perf.reset()
  }
  const app={
    ...setup,world,people,light,heavens,press,mirror,perf,resetClock,
    act(key,shift){
      const vision=rites.vision
      if(key==='KeyE' && (vision.fly||vision.inside||vision.ascent)){
        rites.interrupt()
        return
      }
      if(vision.age>=0||vision.ascent)rites.interrupt()
      people.action(key,shift)
    },
    view(name){
      ui.depart(name)
      rites.interrupt(true)
      ui.prompt()
      ui.notice('')
      if(roomSites.has(name))enterStacks()
      app.library?.reset()
      people.warp(name)
      chronicle.arrive(name)
      resetClock()
      ui.setPaused(false)
    }
  }
  // Runtime inspection is available only to tools on the local dev server.
  if(import.meta.env.DEV)window.eldermere=app
  function enterStacks(defer=false) {
    if (!app.library) app.library=mountReadingRoom(app,heavens,defer)
    if (!defer) app.library.assemble(true)
  }
  function nearStairs({x,y,z}) {
    return x>58.06 && x<66.51 && y<2.3 && Math.abs(z+129.89)<3.87
  }
  chronicle.bind(app)
  rites.restore()
  ui.bind(app)
  function refocusPoints(height) {
    const focal=height*.5*camera.projectionMatrix.elements[5]
    scene.traverse(node=>{
      if (!node.isPoints) return
      const u=node.material?.uniforms
      const scale=u?.focal || u?.focus
      if (scale) scale.value=focal
    })
  }


  perf.resize()
  window.addEventListener('resize',()=>perf.resize())
  document.addEventListener('visibilitychange',resetClock)
  // An image upload can otherwise block on every draw the driver still
  // holds. A nonblocking fence lets the first view finish while the chart
  // and the pause menu remain responsive, even on a cold driver cache.
  async function openQueue() {
    const gl=renderer.getContext()
    const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    if(!fence)return
    gl.flush()
    try {
      while(!gl.isContextLost()&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)
        await new Promise(resolve=>requestAnimationFrame(resolve))
    } finally {
      gl.deleteSync(fence)
    }
  }

  async function prepare(rooms=[scene], warmStart=true) {
    // Stop background work as soon as the player opens the chart. The
    // foreground still renders a new frame if the viewport changes.
    const idle=async()=>{
      do {
        await new Promise(resolve=>ui.paused ? setTimeout(resolve,98) :
          window.requestIdleCallback ? requestIdleCallback(resolve,{timeout:150}) : setTimeout(resolve,18))
      } while(ui.paused)
    }
    const maps = new Set(), near = new Set()
    const tasks = new Map()
    function gather(node) {
      if (!node.material) return
      const geometry = node.geometry
      const material = Array.isArray(node.material) ? node.material : [node.material]
      for (const m of material) {
        if (m.map?.image) (m.userData?.firstRide ? near : maps).add(m.map)
        if(warmStart)continue
        const stamp = [m.id, node.type, !!node.instanceMatrix, !!node.instanceColor, !!node.skeleton,
          geometry?.attributes.color?.itemSize, geometry?.morphAttributes.position?.length,
          geometry?.morphAttributes.normal?.length].join('|')
        if (!tasks.has(stamp)) tasks.set(stamp,node)
      }
    }
    if(!warmStart)for (const root of rooms) root.traverseVisible(gather)
    for (const root of rooms) root.traverse(gather)
    // Hearth panes appear through gaps in the wood in the first seconds.
    // Queue their one shared atlas before warming the far-side materials.
    if(near.size)await openQueue()
    for (const map of near) {
      await map.image.decode?.().catch(()=>{})
      await idle()
      const began=performance.now()
      renderer.initTexture(map)
      timing.firstUpload=Math.max(timing.firstUpload||0,Math.round(performance.now()-began))
      maps.delete(map)
    }
    let longest = 0
    if (!warmStart && renderer.extensions.has('KHR_parallel_shader_compile')) {
      const queue = [...new Set(tasks.values())]
      for (let i=0;i<queue.length;i+=12) {
        await idle()
        const start = performance.now()
        const target = renderer.getRenderTarget()
        let pending
        try {
          // Match the colour space and lighting of the engraving pass.
          renderer.setRenderTarget(press.target)
          pending = queue.slice(i,i+12).map(node=>renderer.compileAsync(node,camera,scene))
        } finally {
          renderer.setRenderTarget(target)
        }
        longest = Math.max(longest,performance.now()-start)
        await Promise.all(pending)
      }
    }
    for (const texture of maps) {
      await idle()
      // Retain just this image for its upload. Decoding all atlases together
      // while the shader compiler is busy can evict them before first use.
      await texture.image.decode?.().catch(()=>{})
      if(ui.paused)await idle()
      const start = performance.now()
      renderer.initTexture(texture)
      longest = Math.max(longest,performance.now()-start)
    }
    if (!warmStart) return
    timing.longestBatch = Math.round(longest)
    timing.prepared = Math.round(performance.now())
  }

  let first=true
  function frame(now) {
    if(ui.stopped)return
    if(!first)ui.poll(lastPoll?Math.max(0,Math.min(.1,(now-lastPoll)*.001)):0)
    lastPoll=now
    if(!first&&!ui.paused&&!perf.allow(now)){requestAnimationFrame(frame);return}
    const ms=last?Math.max(0,Math.min(now-last,250)):0
    const dt=Math.max(.00001, Math.min(ms*.001,.0667))
    if(first||!ui.paused) {
      if(!first)perf.measure(now)
      t += dt
      if (!app.library) {
        if (!people.mounted && !people.touring && !people.flight?.active && nearStairs(people.position)) enterStacks(true)
      } else if (!app.library.assembled && app.library.assemble(people.position.x>=74)) {
        prepare(app.library.roots,false)
      }
      people.update(dt,t)
      if(!first)chronicle.update(dt)
      // The southern skyline extends back across both valleys in flight.
      const far=people.flight.active ? 1700 : 725
      // Without clip control use more of the fixed-depth range on the open
      // road, returning to close focus near the traveller and the armillary.
      let near=.055
      if(!camera.reversedDepth&&!people.memory?.open&&!people.mill?.active&&!app.library?.active) {
        const gap=camera.position.distanceTo(people.position)
        near+=.30*THREE.MathUtils.smoothstep(gap,3.6,6.2)
      }
      if(camera.far!==far||Math.abs(camera.near-near)>.00001){
        camera.near=near
        camera.far=far
        camera.updateProjectionMatrix()
      }
      const vision = rites.update(dt,t,h*sampling)
      people.hero.votive?.skin.material.userData.vigil.set(vision.eclipse,vision.constrict,vision.after)
      ui.update(people,dt,vision)
      world.evocation?.(vision)
      app.library?.pose(dt,t,h*sampling)
      world.update(dt,t,people)
      const focus = h * sampling * .5 / Math.tan(camera.fov * Math.PI / 360)
      vision.glade = glade(dt,t,focus)
      const region = light.update(t,vision.light,focus,vision)
      ink.uniforms.inkFocus.value *= ink.uniforms.inkPitch.value
      heavens.update(t,vision.gaze,focus,region,vision)
      app.library?.light(dt,t,region,focus)
      audio.update(dt,t,people.position,region,people.flight)
    }
    if (first || !ui.paused || !last) {
      renderer.info.reset()
      mirror.render()
      press.draw(scene,1,rites.vision.closure,rites.vision.air)
    }
    last=now
    if(!first)requestAnimationFrame(frame)
  }
  ui.stage('Opening the Scarlet Wood…')
  await Promise.all([world.ready,people.hart?.ready])
  await waitForPrint(renderer,()=>ui.stopped,8500)
  if(ui.stopped)return
  frame(performance.now())
  await openQueue()
  // Submit the second wave only once the first view is on the GPU.
  // Compiling the whole set in one pass shares light collection and
  // reaches the transparent and morphed variants still hidden by trees.
  if(renderer.extensions.has('KHR_parallel_shader_compile')){
    const target=renderer.getRenderTarget()
    try {
      renderer.setRenderTarget(press.target)
      renderer.compile(scene,camera)
      renderer.getContext().flush()
    } finally {
      renderer.setRenderTarget(target)
    }
  }
  first=false
  last=lastPoll=0
  ui.finishMap()
  ui.opened()
  requestAnimationFrame(frame)
  if(canWarm)prepare()
}
