import test from 'node:test'
import assert from 'node:assert/strict'
import {waitForPrint} from '../eldermere/ink/link.js'

function setup(...programs) {
  const gl = {isContextLost:() => false}
  return {
    extensions:{has:name => name === 'KHR_parallel_shader_compile'},
    info:{programs}, getContext:() => gl,
  }
}

test('the first draw waits asynchronously for existing variants, never resubmitting materials', async () => {
  let ready = false, polls = 0, warm = 0
  const pending = {program:{}, isReady(){ polls++; return ready }}
  const cached = {program:{}, isReady(){ warm++; return true }}
  const renderer = setup(pending,cached)
  const waiting = waitForPrint(renderer)
  assert.equal(polls,1)
  renderer.info.programs.push({program:{}, isReady:() => assert.fail('late program')})
  ready = true
  await waiting
  assert.equal(polls,2)
  assert.equal(warm,1)
  assert.deepEqual(renderer.info.programs.slice(0,2),[pending,cached])
})

test('unsupported contexts, missing probes and released programs never force link queries', async () => {
  await waitForPrint({extensions:{has:() => false}})
  let invalid = 0
  await waitForPrint(setup({program:{}},{program:undefined,isReady:() => assert.fail('disposed')},
    {program:{},isReady(){ invalid++; return null }}))
  assert.equal(invalid,1)
  const renderer = setup({program:{},isReady:() => assert.fail('cancelled')})
  await waitForPrint(renderer,() => true)
  await waitForPrint(renderer,undefined,0)
})

test('a pending link releases on stop, context loss, context replacement or disposal', async () => {
  for (const reason of ['stop','lost','replaced','disposed']) {
    let polls = 0, stopped = false
    const pending = {program:{},isReady(){ polls++; return false }}
    const renderer = setup(pending)
    const waiting = waitForPrint(renderer,() => stopped)
    if (reason === 'stop') stopped = true
    if (reason === 'lost') renderer.getContext().isContextLost = () => true
    if (reason === 'replaced') renderer.info.programs = []
    if (reason === 'disposed') pending.program = undefined
    await waiting
    assert.equal(polls,1,reason)
  }
})

test('slow probes yield without starving later variants or exceeding the polling budget', async t => {
  let now = 0
  const events = []
  t.mock.method(performance,'now',() => now)
  t.mock.method(globalThis,'setTimeout',(resolve,ms) => {
    events.push(ms)
    now += ms
    queueMicrotask(resolve)
  })
  const slow = {program:{},isReady(){ events.push('slow'); now += 5; return false }}
  const fast = {program:{},isReady(){ events.push('fast'); return true }}
  await waitForPrint(setup(slow,fast),undefined,22)
  assert.deepEqual(events,['slow',10,'fast',7])
  assert.equal(now,22)
})
