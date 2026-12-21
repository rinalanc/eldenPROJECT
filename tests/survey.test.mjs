import test from 'node:test'
import assert from 'node:assert/strict'
import {Worker as Thread} from 'node:worker_threads'
import {Scene,PerspectiveCamera,MeshBasicMaterial} from 'three'
import {makeLand} from '../eldermere/world/land.js'
import {makeStudio} from '../eldermere/world/carve.js'
import {makeMoor} from '../eldermere/world/south/moor.js'
import {underprint} from '../eldermere/world/south/underprint.js'
import {startSurvey} from '../eldermere/world/south/survey.js'

function environment(t) {
  const desktop = {hardwareConcurrency:8,deviceMemory:8}
  function install(key,value) {
    const old = Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{configurable:true,writable:true,value})
    t.after(()=>{
      if (old) Object.defineProperty(globalThis,key,old)
      else delete globalThis[key]
    })
  }
  install('navigator',desktop)
  install('matchMedia',()=>({matches:false}))
  install('Worker',undefined)
  return desktop
}

test('small devices use the local path without starting a second survey',async t=>{
  const nav = environment(t)
  assert.equal(await startSurvey(),null)
  let starts = 0
  globalThis.Worker = class {constructor(){starts++;throw Error('unexpected worker')}}
  nav.deviceMemory = 4
  assert.equal(await startSurvey(),null)
  nav.deviceMemory = 8
  nav.hardwareConcurrency = 2
  assert.equal(await startSurvey(),null)
  nav.hardwareConcurrency = 8
  nav.userAgentData = {mobile:true}
  assert.equal(await startSurvey(),null)
  nav.userAgentData.mobile = false
  globalThis.matchMedia = ()=>({matches:true})
  assert.equal(await startSurvey(),null)
  assert.equal(starts,0)
})

test('an embed can block workers at construction or during script loading',async t=>{
  environment(t)
  globalThis.Worker = class {constructor(){throw Error('blocked')}}
  assert.equal(await startSurvey(),null)
  for (const signal of ['onerror','onmessageerror']) {
    let stopped = 0
    globalThis.Worker = class {
      constructor(){queueMicrotask(()=>this[signal]({preventDefault(){}}))}
      terminate(){stopped++}
    }
    assert.equal(await startSurvey(),null)
    assert.equal(stopped,1)
  }
})

function sameBytes(a,b,label) {
  assert.equal(a.constructor,b.constructor,label)
  const bytes = x=>Buffer.from(x.buffer,x.byteOffset,x.byteLength)
  assert.ok(bytes(a).equals(bytes(b)),label)
}

function assemble(t,survey) {
  const land = makeLand(survey), {south} = land
  const scene = new Scene(), camera = new PerspectiveCamera()
  const submitted = []
  const studio = makeStudio({
    scene,camera,ink:()=>new MeshBasicMaterial(),
    onMesh:m=>submitted.push([m.name,m.material.name,m.castShadow,m.receiveShadow])
  })
  t.after(()=>studio.dispose())
  makeMoor({studio,south})
  return {land,south,studio,submitted,meshes:studio.group.children}
}

test('the worker transfers one bit-identical valley, route grid and ordered moor',async t=>{
  environment(t)
  // Run the production worker entry in a separate isolate and transfer
  // the original buffers through a real message port. No canvas or GPU.
  const adapter = `
    const {workerData,parentPort}=require('node:worker_threads')
    globalThis.postMessage=(data,list)=>parentPort.postMessage({data,count:list.length},list)
    import(workerData)
  `
  let error, transfers, terminated = false
  globalThis.Worker = class {
    constructor(url) {
      this.thread = new Thread(adapter,{eval:true,workerData:url.href,execArgv:[]})
      this.thread.once('message',event=>{
        transfers=event.count
        this.onmessage(event)
      })
      this.thread.once('error',reason=>{
        error=reason
        this.onerror({preventDefault(){}})
      })
    }
    terminate(){terminated=true;this.thread.terminate()}
  }
  const survey = await startSurvey()
  assert.ifError(error)
  assert.ok(survey)
  assert.ok(terminated)
  assert.equal(survey.tiles.length,64)
  assert.equal(transfers,5+6*survey.tiles.length)
  const local = assemble(t,null), loaded = assemble(t,survey)
  const {land,south,meshes} = loaded
  assert.equal(land.ys,survey.ys)
  assert.equal(south.grid,survey.grid)
  assert.deepEqual(land.xs,local.land.xs)
  assert.deepEqual(land.ts,local.land.ts)
  sameBytes(land.ys,local.land.ys,'north elevations')
  for (const key of ['heights','ranges','owner','paths']) {
    sameBytes(south.grid[key],local.south.grid[key],key)
  }
  assert.deepEqual(land.sites,local.land.sites)
  assert.deepEqual(land.branch,local.land.branch)
  assert.deepEqual(land.sideRoads,local.land.sideRoads)
  assert.deepEqual(loaded.submitted,local.submitted)
  assert.equal(meshes.length,132)
  for (let i=0;i<meshes.length;i++) {
    const a = meshes[i].geometry, b = local.meshes[i].geometry
    assert.ok(a.boundingBox.equals(b.boundingBox))
    assert.ok(a.boundingSphere.equals(b.boundingSphere))
    sameBytes(a.index.array,b.index.array,'indices '+i)
    assert.deepEqual(Object.keys(a.attributes),Object.keys(b.attributes))
    for (const [key,attr] of Object.entries(a.attributes)) {
      assert.equal(attr.itemSize,b.attributes[key].itemSize)
      sameBytes(attr.array,b.attributes[key].array,key+' '+i)
      if (i<survey.tiles.length) assert.equal(attr.array,survey.tiles[i][key])
    }
  }

  // Both the broad ground shadow and the support index are installed
  // after the transfer. Exercise their mutations and the north seam.
  const nav={footprints:()=>[{x:0,z:41,rx:2,rz:1,lo:7,hi:22,round:true}]}
  for (const {studio,south} of [local,loaded]) underprint({studio,south,nav})
  for (let i=0;i<meshes.length;i++) {
    sameBytes(meshes[i].geometry.attributes.color.array,
      local.meshes[i].geometry.attributes.color.array,'shadow '+i)
  }
  for (const z of [-86,15.999,16,16.001,23.4,43.8,188.2,291.73,587.67]) {
    for (let x=-24.25;x<=24.25;x+=.125) {
      assert.equal(land.heightAt(x,z),local.land.heightAt(x,z))
      assert.equal(south.gripY(x,z),local.south.gripY(x,z))
    }
  }
  south.support((x,z)=>x===0&&z===552?91:null)
  assert.equal(land.heightAt(0,552),91)
  assert.equal(south.gripY(0,552),91)
  assert.notEqual(local.south.gripY(0,552),91)
})
