import test from 'node:test'
import assert from 'node:assert/strict'
import {frame} from '../eldermere/ink/map-frame.js'
import {north,south,destinations,sites,byId,point,nearest,status,position,ride,here,routeLine,sheet} from '../eldermere/ink/map-sites.js'
import {courts,sites as courtsById,roads} from '../eldermere/world/south/chart.js'
import {makeLand} from '../eldermere/world/land.js'
import {southRoad} from '../eldermere/people/south-road.js'
import {makePan} from '../eldermere/ink/map-pan.js'

const chapters='start wizard bridge lookout valley hart lake hermit cave raven rampart capital garden cathedral nave traveller rowan mill armillary glasswing library'.split(' ')
test('The index includes every original viewpoint and southern court exactly once',()=>{
  assert.deepEqual(north.map(s=>s.id),chapters)
  assert.deepEqual(south.map(s=>s.id),['gate',...courts.map(c=>c.id)])
  assert.equal(sites.size,28)
  for(const entry of destinations) {
    assert.equal(byId(entry.id),entry)
    assert.ok(entry.verse&&entry.title)
    const [x,y]=point(entry.x,entry.z)
    assert.ok(x>0&&x<sheet.width&&y>0&&y<sheet.height)
    assert.ok(entry.u>58&&entry.u<sheet.width-58&&entry.v>45&&entry.v<sheet.height-45)
  }
  assert.equal(byId('vault').id,'cave')
  assert.equal(byId('treasury').id,'cave')
  assert.equal(byId('book').id,'library')
  assert.equal(byId('constructor'),undefined)
})
test('The print, native controls and navigation lines share a single survey',()=>{
  const html=frame(makeLand())
  for(const {id,title} of destinations) {
    assert.equal(html.split('data-port="'+id+'"').length,2)
    assert.equal(html.split('data-site-link="'+id+'"').length,2)
    assert.ok(html.includes('aria-label="'+title+'"'))
  }
  assert.equal((html.match(/<button [^>]*data-port=/g)||[]).length,28)
  assert.doesNotMatch(html,/NaN|undefined|Infinity/)
  assert.match(html,/class="flight-route"/)
  assert.match(html,/class="road-route"/)
  assert.equal(routeLine([]),'')
  assert.equal(routeLine([{x:0,z:0},[0,16]]),'M482 653L482 806.3')
  assert.equal(here(byId('gate'),{x:0,z:0}),false)
  assert.ok(point(0,0)[1]<sheet.fold&&point(0,16)[1]>sheet.fold)
  assert.ok(point(-10,-10)[0]<point(10,-10)[0])
})
test('The active viewpoint breaks a shared arrival tie without moving the pin',()=>{
  const people={position:{x:0,z:0},arrival:{id:'traveller'}}
  assert.equal(nearest(people).id,'traveller')
  people.position.z=-215
  assert.equal(nearest(people).id,'capital')
  people.arrival.id='rowan'
  assert.equal(nearest(people).id,'rowan')
  people.library={active:true}
  assert.equal(nearest(people).id,'library')
  people.library.active=false
  people.flight={active:true,heading:1.4,root:{position:{x:-160,z:396}}}
  assert.deepEqual(position(people),{x:-160,z:396,heading:1.4})
  assert.equal(nearest(people).id,'wyrm')
})
test('Visits, solved events and the original southern answers remain distinct',()=>{
  const chronicle={visited:id=>id==='bridge',discovered:id=>id==='cave'}
  const app={chronicle,world:{south:{done:new Set(['moon'])}}}
  assert.equal(status(app,byId('start')).label,'Unvisited')
  assert.equal(status(app,byId('bridge')).label,'Visited')
  assert.equal(status(app,byId('cave')).label,'Completed')
  assert.equal(status(app,byId('moon')).label,'Awakened')
  assert.equal(status(app,byId('moon')).visited,true)
})
test('Ride here follows reachable routes and disappears at both southern arrival points',()=>{
  const app={people:{position:{x:0,z:16},mapLine:()=>[{x:0,z:57},{x:-3,z:61}]}}
  const place=byId('king')
  assert.equal(ride(app,place).length,46)
  assert.equal(ride(app,byId('nave')),null)
  app.people.touring=true
  app.people.destination='king'
  assert.equal(ride(app,place).resume,true)
  for(const z of [156,166,184]) {
    app.people.position={x:-154,z}
    assert.ok(here(place,app.people.position))
    assert.equal(ride(app,place),null)
  }
  app.people.position={x:0,z:0}
  assert.equal(ride(app,place),null)
  app.people.position.z=105
  app.people.flight={active:true}
  assert.equal(ride(app,place),null)
  app.people.flight.active=false
  app.people.mapLine=()=>[]
  assert.equal(ride(app,place),null)
})
test('All six bridle paths terminate beside the corresponding engraving',()=>{
  const guide=southRoad({south:{roads,courts,sites:courtsById}})
  const position={x:0,z:16}
  const people={position,mapLine:id=>guide.mapLine(position,id)}
  for(const site of south.slice(1)){
    const journey=ride({people},site)
    const last=journey.points.at(-1)
    assert.equal(last.x,site.x)
    assert.equal(last.z,site.z+10)
    assert.ok(here(site,last))
    const [u,v]=point(last.x,last.z)
    assert.ok(Math.hypot(u-site.u,v-site.v)<5)
    assert.ok(journey.length>=Math.floor(Math.hypot(last.x-position.x,last.z-position.z)))
  }
})
test('A touch drag survives implicit capture leaving a landmark button',()=>{
  const events={},classList={toggle(){},add(){},remove(){}}
  const viewport={
    clientWidth:390,clientHeight:490,classList,
    getBoundingClientRect:()=>({left:0,top:0}),
    addEventListener(type,handler){events[type]=handler},
    setPointerCapture(){},hasPointerCapture(){return false}
  }
  const sheet={classList,style:{setProperty(){}}}
  const pan=makePan(viewport,sheet)
  pan.home(byId('bridge'))
  const finger=(x,y)=>({pointerId:1,button:0,clientX:x,clientY:y,preventDefault(){}})
  events.pointerdown(finger(201,192))
  events.pointermove(finger(184,199))
  const first=sheet.style.transform
  events.lostpointercapture({...finger(184,199),target:{}})
  events.pointermove(finger(120,206))
  assert.notEqual(sheet.style.transform,first)
  events.pointerup(finger(120,206))
  const ended=sheet.style.transform
  events.pointermove(finger(90,211))
  assert.equal(sheet.style.transform,ended)
})
