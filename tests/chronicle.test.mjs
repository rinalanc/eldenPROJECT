import test from 'node:test'
import assert from 'node:assert/strict'
import {createChronicle, chronicleKey} from '../eldermere/shell/chronicle.js'
import {byId,destinations,status} from '../eldermere/ink/map-sites.js'

const south=['king','willow','drowned','wyrm','whale','moon']
const frame=1/60
function slot(initial=null) {
  const values=new Map()
  if(initial!==null)values.set(chronicleKey,initial)
  return {
    writes:0,
    getItem:k=>values.get(k)??null,
    setItem(k,v){values.set(k,v);this.writes++},
    removeItem(k){values.delete(k)}
  }
}
function makeGame() {
  const calls=[]
  const people={
    position:{x:0,z:0},
    quest:{spoken:false,rang:false,key:false,open:false,treasure:false,prayer:false,bells:false},
    library:{active:false,closing:-1,turnage:-1},
    hart:{elapsed:-1}, flight:{state:'roost',active:false,answer:-1},
    mill:{lit:false,age:-1}, memory:{open:false}
  }
  const world={
    south:{
      done:new Set(),
      reset(){calls.push(['south',...this.done]);this.joined=this.done.has('moon')}
    },
    mill:{pose(...args){calls.push(['mill',...args])}},
    openVault(...args){calls.push(['open',...args])}
  }
  return {world,people,calls,ui:{paused:false},view(site){calls.push(['view',site])}}
}
function setup(storage=slot()) {
  const app=makeGame(), c=createChronicle({storage})
  c.bind(app)
  return {c,app,p:app.people,w:app.world,storage}
}
function travel(c,p,x,z,site) {
  p.position={x,z}
  c.arrive(site)
  for(let i=0;i<15;i++)c.update(frame)
}
function walk(c,p,n=15) {
  for(let i=0;i<n;i++){p.position.z+=.1;c.update(frame)}
}
function gather(c,p,w) {
  Object.assign(p.quest,{spoken:true,rang:true,key:true,prayer:true,open:true,treasure:true})
  p.mill.age=2
  p.hart.elapsed=1
  p.memory.open=true
  p.flight.answer=0
  p.library.active=true
  p.library.turnage=.4
  for(const id of south)w.south.done.add(id)
  c.update(frame)
}

test('a fresh book has 18 distinct encounters and no implicit visit',()=>{
  const {c,storage}=setup()
  assert.equal(c.total,18)
  assert.equal(new Set(c.entries.map(e=>e.id)).size,18)
  assert.deepEqual(c.entries.filter(e=>e.region==='South').map(e=>e.id),south)
  assert.equal(c.next.id,'wizard')
  assert.equal(c.entry('cave').id,'vault')
  assert.equal(c.entry('treasury').site,'vault')
  assert.equal(c.entry('no-such-place'),null)
  assert.ok(c.entries.every(e=>!e.done&&!e.visited&&e.title.length<=28&&e.hint.length<=112&&e.text.length<=140))
  c.update(frame)
  assert.equal(c.hasSave,false)
  assert.equal(c.resumeSite,'start')
  assert.equal(c.resume(),false)
  assert.equal(storage.writes,0)
})

test('waypoint selection, aerial views and a turned-page portrait cannot earn an entry',()=>{
  const {c,p,storage}=setup()
  for(const e of c.entries)travel(c,p,0,-221,e.site)
  p.library.active=true
  p.library.turnage=7.4
  travel(c,p,140,-129,'codex')
  p.library.closing=1
  p.library.turnage=.3
  c.update(frame)
  p.library.active=false
  p.flight.active=true
  travel(c,p,-154,156,'southflight')
  walk(c,p,70)
  p.flight.active=false
  travel(c,p,41,-258,'choir')
  assert.equal(c.completed,0)
  assert.equal(c.hasSave,false)
  assert.equal(storage.writes,0)
})

test('movement records an approach, not its encounter. Crossing a court in a warp does nothing',()=>{
  const {c,app,p}=setup()
  travel(c,p,-154,156,'king')
  assert.equal(c.visited('king'),false)
  walk(c,p)
  assert.equal(c.visited('king'),true)
  assert.equal(c.discovered('king'),false)
  assert.equal(c.resumeSite,'king')
  travel(c,p,0,-55,'wizard')
  assert.equal(c.resumeSite,'king')
  app.ui.paused=true
  walk(c,p)
  app.ui.paused=false
  c.update(frame)
  assert.equal(c.visited('wizard'),false)
  walk(c,p)
  assert.equal(c.resumeSite,'wizard')
  p.position={x:0,z:540}
  c.update(frame)
  assert.equal(c.visited('moon'),false)
  assert.equal(c.resumeSite,'wizard')
})

test('boarding saves a ground checkpoint. Only ringing the high bells fills the page',()=>{
  const {c,p,storage}=setup()
  p.flight.active=true
  p.flight.state='board'
  c.update(frame)
  p.flight.state='free'
  travel(c,p,-154,165,'flight')
  walk(c,p)
  const copy=setup(storage)
  assert.equal(copy.c.resumeSite,'glasswing')
  assert.equal(copy.c.discovered('glasswing'),false)
  assert.equal(copy.c.visited('king'),false)
  p.flight.active=false
  p.flight.state='shrine'
  p.flight.answer=0
  c.update(frame)
  assert.equal(c.discovered('glasswing'),true)
})

test('every atlas waypoint can be visited on foot. Every encounter resolves to an atlas plate',()=>{
  for(const place of destinations) {
    const {c,app,p}=setup()
    app.chronicle=c
    p.library.active=place.id==='library'
    travel(c,p,place.x,place.z,place.id)
    assert.equal(status(app,place).visited,false,place.id)
    walk(c,p)
    const mark=status(app,place)
    assert.equal(mark.visited,true,place.id)
    assert.equal(mark.complete,false,place.id)
    assert.ok(byId(c.resumeSite),c.resumeSite)
  }
  const {c,app,p,w}=setup()
  app.chronicle=c
  gather(c,p,w)
  p.quest.bells=true
  c.action('cathedral')
  for(const page of c.entries) {
    const place=byId(page.site)
    assert.ok(place,page.id)
    assert.equal(status(app,place).complete,true,page.id)
  }
})

test('unlocking requires the crown key. Reload restores a playable vault and lit mill exactly once',()=>{
  const {c,p,storage}=setup()
  c.action('vault')
  assert.equal(c.discovered('vault'),false)
  p.quest.key=true
  c.action('lake')
  const held=setup(storage)
  assert.equal(held.p.quest.key,true)
  assert.equal(held.p.quest.open,false)
  assert.deepEqual(held.app.calls,[])
  p.quest.open=true
  p.mill.age=1.45
  c.update(frame)
  assert.equal(c.entry('cave').id,'treasury')
  assert.equal(c.discovered('cave'),false)
  p.quest.treasure=true
  c.update(frame)
  const saved=setup(storage)
  assert.equal(saved.c.resumeSite,'vault')
  assert.equal(saved.c.visited('cave'),true)
  assert.equal(saved.c.discovered('cave'),true)
  assert.equal(saved.p.mill.lit,true)
  assert.equal(saved.p.quest.treasure,true)
  assert.deepEqual(saved.app.calls,[['open'],['mill',-1,true]])
  assert.equal(saved.c.resume(),true)
  assert.deepEqual(saved.app.calls.at(-1),['view','vault'])
  const count=storage.writes
  for(let i=0;i<300;i++)saved.c.update(frame)
  assert.equal(storage.writes,count)
})

test('visiting a closed book and actually turning its page are distinct',()=>{
  const {c,p}=setup()
  p.library.active=true
  travel(c,p,140,-129,'book')
  assert.equal(c.discovered('library'),false)
  p.library.turnage=.017
  c.update(frame)
  p.library.turnage=-1
  c.update(frame)
  assert.equal(c.discovered('library'),false)
  p.library.turnage=.375
  c.update(frame)
  assert.equal(c.discovered('library'),true)
  assert.equal(c.resumeSite,'library')
  assert.equal(c.completed,1)
})

test('each southern rite survives a restart, retaining the original Set and the joined moon',()=>{
  const {c,w,storage}=setup()
  for(const id of south) {
    w.south.done.add(id)
    c.update(frame)
    assert.equal(c.resumeSite,id)
    const copy=createChronicle({storage}),app=makeGame()
    const done=app.world.south.done
    copy.bind(app)
    assert.equal(done,app.world.south.done)
    assert.deepEqual([...done],[...w.south.done])
    assert.equal(app.world.south.joined,id==='moon')
    assert.equal(copy.resume(),true)
    assert.deepEqual(app.calls.at(-1),['view',id])
  }
})

test('early cathedral bells persist without granting the final page on load',()=>{
  const {c,p,w,storage}=setup()
  p.quest.bells=true
  assert.equal(c.action('cathedral'),false)
  assert.equal(c.visited('cathedral'),true)
  assert.equal(c.finished,false)
  gather(c,p,w)
  assert.equal(c.completed,17)
  assert.equal(c.next.id,'cathedral')
  const copy=setup(storage)
  assert.equal(copy.p.quest.bells,true)
  copy.c.update(frame)
  assert.equal(copy.c.finished,false)
  const events=[]
  const unsubscribe=copy.c.subscribe(e=>events.push(e))
  assert.equal(copy.c.action('cathedral'),true)
  assert.equal(copy.c.action('cathedral'),false)
  assert.equal(events.length,1)
  assert.equal(events[0].type,'entry')
  assert.equal(events[0].finished,true)
  assert.equal(events[0].entry.id,'cathedral')
  assert.equal(events[0].total,events[0].completed)
  unsubscribe()
  const last=setup(storage)
  assert.equal(last.c.completed,last.c.total)
  assert.equal(last.c.finished,true)
  assert.equal(last.c.next,null)
  assert.equal(last.c.resumeSite,'cathedral')
  assert.deepEqual(last.p.quest,copy.p.quest)
  last.c.update(frame)
  assert.equal(events.length,1)
})

test('the first cathedral ring is a finale when every voice is already gathered',()=>{
  const {c,p,w}=setup()
  gather(c,p,w)
  p.quest.bells=true
  c.update(frame)
  assert.equal(c.finished,true)
  assert.ok(c.ending.length>60)
})

test('bad JSON, impossible unlock combinations and unknown checkpoints cannot pose the world',()=>{
  for(const raw of ['{','null','false','{"version":2}','{"version":1,"done":{},"seen":[]}']) {
    const {c,app}=setup(slot(raw))
    assert.equal(c.hasSave,false)
    assert.equal(c.resume(),false)
    assert.deepEqual(app.calls,[])
  }
  const raw=JSON.stringify({version:1,done:['treasury','vault','cathedral','bogus','__proto__','king','king'],seen:['constructor','flight',42],site:'__proto__'})
  const {c,p,app}=setup(slot(raw))
  assert.equal(c.completed,1)
  assert.equal(c.resumeSite,'king')
  assert.equal(c.discovered('vault'),false)
  assert.equal(p.quest.open,false)
  assert.equal(p.quest.treasure,false)
  assert.equal(c.resume(),true)
  assert.deepEqual(app.calls,[['south','king'],['view','king']])
})

test('storage denial on read, write or removal leaves a usable in-memory session',()=>{
  function denied(){throw Error('storage blocked')}
  for(const storage of [null,{getItem:denied,removeItem:denied},{...slot(),setItem:denied,removeItem:denied}]) {
    const {c,p}=setup(storage)
    const notes=[]
    c.subscribe(e=>notes.push(e.type))
    p.quest.spoken=true
    c.update(frame)
    assert.equal(c.persistent,false)
    assert.equal(c.completed,1)
    assert.equal(c.hasSave,true)
    assert.equal(c.resume(),true)
    p.quest.rang=true
    c.update(frame)
    assert.deepEqual(notes,['storage','entry','entry'])
    c.reset()
    assert.equal(c.hasSave,false)
    c.update(frame)
    assert.equal(c.completed,0)
  }
})

test('reset before bind and during play only clears this journey',()=>{
  const {c,p,storage}=setup()
  storage.setItem('other-game','safe')
  p.quest.key=true
  c.update(frame)
  const title=createChronicle({storage})
  assert.equal(title.hasSave,true)
  title.reset()
  assert.equal(storage.getItem(chronicleKey),null)
  assert.equal(storage.getItem('other-game'),'safe')
  const fresh=makeGame()
  title.bind(fresh)
  assert.equal(fresh.people.quest.key,false)
  fresh.people.quest.key=true
  title.update(frame)
  assert.equal(title.hasSave,true)
  title.reset()
  title.update(frame)
  assert.equal(title.hasSave,false)
  assert.equal(storage.getItem(chronicleKey),null)
})

test('a fullscreen copy preserves both frames’ progress and retires stale saves after a reset',()=>{
  const {c,p,storage}=setup()
  p.quest.spoken=true
  c.update(frame)
  const title=createChronicle({storage})
  p.quest.rang=true
  c.update(frame)
  const fullscreen=makeGame()
  title.bind(fullscreen)
  assert.equal(fullscreen.people.quest.rang,true)
  fullscreen.world.south.done.add('moon')
  title.update(frame)
  p.quest.key=true
  c.update(frame)
  const merged=setup(storage)
  assert.equal(merged.c.completed,4)
  assert.equal(merged.p.quest.key,true)
  assert.equal(merged.w.south.joined,true)
  title.reset()
  const next=setup(storage)
  next.w.south.done.add('willow')
  next.c.update(frame)
  const fresh=storage.getItem(chronicleKey)
  p.quest.open=true
  c.update(frame)
  assert.equal(c.persistent,false)
  assert.equal(storage.getItem(chronicleKey),fresh)
  assert.equal(setup(storage).c.completed,1)
})
