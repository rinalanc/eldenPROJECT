import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { makeMixer } from '../eldermere/ink/audio-mixer.js'
import { makeAudio } from '../eldermere/ink/audio.js'
import { mixedScore } from '../eldermere/people/library-audio.js'

// Model final AudioParam targets and signal routing without opening any
// devices. End-of-fade notifications are delivered explicitly by each test.
class Param {
  value=0
  changes=0
  setValueAtTime(value){
    assert.ok(Number.isFinite(value))
    this.value=value
    this.changes++
  }
  cancelScheduledValues(){}
  linearRampToValueAtTime(value){ this.setValueAtTime(value) }
  exponentialRampToValueAtTime(value){ this.setValueAtTime(value) }
  setTargetAtTime(value){ this.setValueAtTime(value) }
}
class Device {
  state='suspended'
  currentTime=1
  sampleRate=22050
  nodes=[]
  destination={outputs:[]}
  listener={}
  pauses=[]
  resumes=0
  async resume(){
    this.resumes++
    if (this.blocked) throw Error('Waiting for input')
    this.state='running'
  }
  async suspend(){ this.state='suspended' }
  node(kind,params=[]){
    const node={
      kind,outputs:[],
      connect(parent){ this.outputs.push(parent); return parent },
      disconnect(){ this.outputs=[] },
      start(){},stop(){},setPosition(){},setPeriodicWave(){},
    }
    for(const key of params) node[key]=new Param()
    this.nodes.push(node)
    return node
  }
  createConstantSource(){
    const end=this.node('end',['offset'])
    this.pauses.push(end)
    return end
  }
  createGain(){
    const node=this.node('gain',['gain'])
    node.gain.value=1
    return node
  }
  createDynamicsCompressor(){ return this.node('limiter',['threshold','knee','ratio','attack','release']) }
  createBuffer(channels,length,sampleRate){
    const data=Array.from({length:channels},()=>new Float32Array(length))
    return {length,sampleRate,getChannelData:i=>data[i]}
  }
  createPeriodicWave(){ return {} }
  createConvolver(){ return this.node('hall') }
  createBiquadFilter(){ return this.node('filter',['frequency','Q']) }
  createPanner(){ return this.node('panner',['positionX','positionY','positionZ']) }
  createStereoPanner(){ return this.node('pan',['pan']) }
  createDelay(){ return this.node('delay',['delayTime']) }
  createOscillator(){ return this.node('source',['frequency','detune']) }
  createBufferSource(){ return this.node('source',['playbackRate']) }
  async decodeAudioData(){ return {duration:49} }
}
function setup() {
  const ctx=new Device()
  const host=Object.assign(new EventTarget(),{AudioContext:class {constructor(){return ctx}},navigator:{}})
  const page=Object.assign(new EventTarget(),{hidden:false})
  const fire=type=>host.dispatchEvent(new Event(type))
  const hide=hidden=>{page.hidden=hidden; page.dispatchEvent(new Event('visibilitychange'))}
  const stages=[]
  const mixer=makeMixer((device,master,channel)=>{
    const output=master.outputs[0].outputs[0]
    const room=()=>({music:channel(master,'music').gain,effects:channel(master,'effects').gain})
    stages.push({master,output:output.gain,room,...room()})
  },host,page)
  return {mixer,ctx,host,page,fire,hide,stages}
}

test('absolute levels survive a mute, repeated notifications and opening a second room',()=>{
  const {mixer,stages,fire}=setup()
  mixer.setLevels({muted:true,master:90,music:80,effects:100})
  mixer.prime()
  assert.equal(stages.length,0)
  fire('pointerdown')
  const {output,music,effects,master,room}=stages[0]
  assert.equal(output.value,0)
  assert.equal(mixer.enabled,false)
  mixer.setLevels({master:50,music:25,effects:0})
  const inner=room()
  mixer.toggle()
  const changes=music.changes
  for(let i=0;i<40;i++)mixer.setLevels({master:50,music:25,effects:0})
  assert.equal(music.changes,changes)
  assert.deepEqual([master.gain.value,output.value,music.value,inner.music.value,effects.value,inner.effects.value],
    [.62,.5,.25,.25,0,0])
  output.cancelAndHoldAtTime=()=>{}
  mixer.setLevels({master:0,music:-8,effects:150})
  assert.equal(mixer.enabled,true)
  assert.equal(mixer.active,false)
  mixer.setMuted(true)
  mixer.setLevels({master:87,music:NaN,effects:Infinity})
  assert.equal(output.value,0)
  mixer.setMuted(false)
  assert.deepEqual([output.value,music.value,inner.music.value,effects.value,inner.effects.value],[.87,0,0,1,1])
  assert.equal(mixer.active,true)
})

test('pause fades cannot suspend a resumed game and focus cannot override a paused game',()=>{
  const {mixer,ctx,stages,fire,hide}=setup()
  mixer.unlock()
  const {output}=stages[0]
  mixer.setPaused(true)
  mixer.setPaused(false)
  ctx.pauses[0].onended()
  assert.equal(mixer.active,true)
  mixer.setPaused(true)
  ctx.pauses[1].onended()
  assert.equal(ctx.state,'suspended')
  fire('blur')
  hide(true)
  fire('focus')
  hide(false)
  mixer.unlock()
  mixer.setLevels({master:60})
  assert.equal(ctx.state,'suspended')
  assert.equal(output.value,0)
  mixer.setPaused(false)
  assert.equal(output.value,.6)
  fire('blur')
  hide(true)
  hide(false)
  assert.equal(output.value,0)
  fire('focus')
  assert.equal(mixer.active,true)
  fire('pagehide')
  assert.equal(ctx.state,'suspended')
  fire('pageshow')
  assert.equal(output.value,.6)
})

test('controller activation can retry after browser denial or interruption without rebuilding',async()=>{
  const {mixer,ctx,stages,fire}=setup()
  ctx.blocked=true
  mixer.unlock()
  await Promise.resolve()
  assert.equal(mixer.active,false)
  ctx.blocked=false
  fire('keydown')
  assert.equal(mixer.active,true)
  ctx.state='interrupted'
  mixer.unlock()
  fire('pointerup')
  assert.equal(mixer.active,true)
  assert.equal(stages.length,1)
})

test('startup is silent without a device and retries after a failed prime',()=>{
  const {mixer,host,stages,fire}=setup()
  const Context=host.AudioContext
  delete host.AudioContext
  mixer.unlock()
  host.AudioContext=class {constructor(){throw Error('No device')}}
  mixer.prime()
  fire('pointerdown')
  assert.equal(stages.length,0)
  host.webkitAudioContext=Context
  delete host.AudioContext
  fire('pointerup')
  assert.equal(mixer.active,true)
})

test('a trusted gesture can unlock a paused game silently after a denied controller start',async()=>{
  const {mixer,ctx,fire,stages}=setup()
  mixer.setPaused(true)
  ctx.blocked=true
  mixer.unlock()
  await Promise.resolve()
  ctx.blocked=false
  fire('pointerup')
  await Promise.resolve()
  assert.equal(ctx.resumes,2)
  assert.equal(stages[0].output.value,0)
  assert.equal(ctx.state,'suspended')
  assert.equal(ctx.pauses.length,0)
  mixer.setPaused(false)
  assert.equal(mixer.active,true)
})

test('a delayed browser resume is suspended again when focus was lost in the meantime',async()=>{
  const {mixer,ctx,fire,stages}=setup()
  let complete
  ctx.resume=()=>new Promise(resolve=>{complete=()=>{ctx.state='running'; resolve()}})
  mixer.unlock()
  fire('blur')
  complete()
  await Promise.resolve()
  assert.equal(ctx.state,'suspended')
  assert.equal(stages[0].output.value,0)
})

test('game sources, early reflections and late echoes pass through one category per path',async t=>{
  const {ctx,host,page}=setup()
  const fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)})
  for(const [key,value] of Object.entries({window:host,document:page,fetch})){
    const prior=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,value})
    t.after(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key])
  }
  const trims=new Map()
  const audio=makeAudio(new PerspectiveCamera(),123,(ctx,master,random,outside,channel)=>
    mixedScore(ctx,master,random,outside,(parent,key)=>{
      const node=channel(parent,key)
      trims.set(node,key)
      return node
    }))
  const p={x:0,y:0,z:0}
  const state={city:0,valley:0,opening:0,cave:0,libraryDepth:0}
  const update=()=>audio.update(.016,ctx.currentTime,p,state)
  function routes(action){
    const start=ctx.nodes.length,paths=new Set()
    function follow(node,keys=[],wet=false){
      if (node===ctx.destination) {
        assert.equal(keys.length,1,'sound bypassed or crossed multiple user trims')
        paths.add(keys[0]+(wet?' echo':' direct'))
      }
      if (trims.has(node)) keys=[...keys,trims.get(node)]
      // Modulators ending in an AudioParam do not emit audio themselves.
      for(const parent of node.outputs??[])follow(parent,keys,wet||node.kind==='hall')
    }
    action()
    for(const node of ctx.nodes.slice(start))if(node.kind==='source') follow(node)
    return [...paths].sort()
  }
  const effects=['effects direct','effects echo'],music=['music direct','music echo']
  const both=[...effects,...music]
  assert.deepEqual(routes(audio.unlock),both)
  await new Promise(resolve=>setImmediate(resolve))
  assert.equal(trims.size,2)
  update()
  audio.play('mill',p)
  await new Promise(resolve=>setImmediate(resolve))
  state.rill={age:.513,weight:1,state:{active:true}}
  assert.deepEqual(routes(update),effects)
  state.rill.age=2.41
  assert.deepEqual(routes(update),both)
  state.rill.age=4.13
  assert.deepEqual(routes(update),music)
  delete state.rill
  for(const name of ['footstep','splash','wings','south-drowned','south-whale','south-wyrm']){
    assert.deepEqual(routes(()=>audio.play(name,p)),effects,name)
  }
  assert.deepEqual(routes(()=>audio.play('procession',p)),music)
  for(const name of ['armillary','launch','wizard','hartBell','south-king','south-willow','south-moon','cathedral']){
    assert.deepEqual(routes(()=>audio.play(name,p)),both,name)
  }
  audio.setLevels({music:0,effects:43})
  state.libraryDepth=1
  state.library={active:true}
  assert.deepEqual(routes(update),music)
  assert.equal(trims.size,4)
  assert.deepEqual(routes(()=>audio.play('libraryWing',p)),effects)
  assert.deepEqual(routes(()=>audio.play('librarySpring',p)),both)
  assert.deepEqual(routes(()=>audio.play('libraryBloom',p)),music)
  for(const [trim,key] of trims)assert.equal(trim.gain.value,key==='music'?0:.43)
  audio.setLevels({music:72,effects:0})
  state.libraryDepth=0
  state.library.active=false
  update()
  for(const [trim,key] of trims)assert.equal(trim.gain.value,key==='music'?.72:0)
  const cues=[]
  audio.onCue(name=>cues.push(name))
  audio.setMuted(true)
  assert.deepEqual(routes(()=>{audio.play('splash',p); audio.play('cathedral',p)}),[])
  assert.deepEqual(cues,['splash','cathedral'])
})
