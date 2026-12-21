import test from 'node:test'
import assert from 'node:assert/strict'
import {hudCommands, hudContext, makeHud, northBearing, readingTime} from '../eldermere/shell/hud.js'

test('the active encounter takes precedence over riding and touring',()=>{
  assert.equal(hudContext(), 'walk')
  assert.equal(hudContext({riding:true}), 'mounted')
  assert.equal(hudContext({riding:true,touring:true}),'guided')
  assert.deepEqual(hudCommands('guided'),[['R','Stop ride']])
  assert.equal(hudContext({memory:{age:0,open:true}}),'armillary')
  assert.equal(hudContext({memory:{age:5.39,open:true}}),'study')
  assert.equal(hudContext({mill:{active:true},touring:true}),'mill')
  assert.deepEqual(hudCommands('mill'),[['E','Return']])
  assert.deepEqual(hudCommands('study'),[['E','Close']])
  assert.equal(hudContext({flight:{state:'shrine',active:false,answer:-1}}),'bells')
  assert.equal(hudContext({flight:{state:'shrine',active:false,answer:2}}),'shrine')
  assert.deepEqual(hudCommands('shrine'),[['R','Fly home']])
})

test('the Library suppresses mount shortcuts and only follows the owl when appropriate',()=>{
  const library={active:true,guided:false,free:false,turnage:-1}
  const people={library,mounted:true}
  assert.deepEqual(hudCommands(hudContext(people)),[['R','Follow the owl']])
  library.guided=true
  assert.deepEqual(hudCommands(hudContext(people)),[['R','Walk freely']])
  library.turnage=0
  assert.deepEqual(hudCommands(hudContext(people)),[])
  library.free=true
  library.guided=false
  assert.equal(hudContext(people),'library')
  library.active=false
  assert.equal(hudContext(people),'mounted')
})

test('landing follows the same bounds as the pilot, including both endpoints',()=>{
  function commands(state,distance=0,remaining=0) {
    const flight={active:true,state,distance,progress:distance/(distance+remaining)}
    return hudCommands(hudContext({flight}))
  }
  for(const state of ['land','board','climb','approach'])assert.deepEqual(commands(state),[])
  assert.deepEqual(commands('glide',35.99,300),[])
  assert.deepEqual(commands('glide',36,97),[['E','Land']])
  assert.deepEqual(commands('glide',250,96.99),[])
  assert.deepEqual(commands('free'),[['E','Land'],['R','Glide']])
})

test('the compass follows camera azimuth and keeps its bearing when looking vertically',()=>{
  const camera={matrixWorld:{elements:{8:1,10:0}}}
  assert.equal(northBearing(camera),Math.PI/2)
  camera.matrixWorld.elements={8:-1,10:0}
  assert.equal(northBearing(camera),-Math.PI/2)
  camera.matrixWorld.elements={8:0,10:0}
  assert.equal(northBearing(camera,1,2),2)
  assert.equal(northBearing(null,.45),.45)
  assert.equal(readingTime('The lake'),4.2)
  assert.equal(readingTime('The lake','Long '.repeat(90)),9)
})

// A small event fixture for the HUD's static markup. No renderer, display,
// gamepad, device permissions or extra test packages are needed.
class Node extends EventTarget {
  constructor(ownerDocument,tag='div') {
    super()
    Object.assign(this,{ownerDocument,tag,children:[],attrs:{},dataset:{},hidden:false,
      style:{setProperty(k,v){this[k]=v}}})
    const names=new Set()
    this.classList={
      add:k=>names.add(k),remove:k=>names.delete(k),contains:k=>names.has(k),
      toggle:(k,on)=>on?names.add(k):names.delete(k)
    }
  }
  append(...nodes){for(const n of nodes){this.children.push(n);n.parent=this}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes)}
  remove(){this.parent.children=this.parent.children.filter(n=>n!==this)}
  get childElementCount(){return this.children.length}
  get firstElementChild(){return this.children[0]}
  get lastElementChild(){return this.children.at(-1)}
  setAttribute(k,v){
    this.attrs[k]=v
    if(k==='id')this.id=v
    if(k==='class')for(const name of v.split(' '))this.classList.add(name)
    if(k==='hidden')this.hidden=true
    if(k.startsWith('data-'))this.dataset[k.slice(5)]=v
  }
  set innerHTML(markup){
    this.html=markup
    this.children=[]
    const stack=[this]
    for(const [,end,tag,attrs] of markup.matchAll(/<(\/?)([a-z]+)\b([^>]*)>/gi)){
      if(end){stack.pop();continue}
      const child=new Node(this.ownerDocument,tag)
      for(const [,k,v] of attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g))child.setAttribute(k,v??'')
      stack.at(-1).append(child)
      if(!attrs.endsWith('/'))stack.push(child)
    }
  }
  querySelectorAll(sel){
    const matches=n=>sel.startsWith('#')?n.id===sel.slice(1):
      sel.startsWith('.')?n.classList.contains(sel.slice(1)):
      sel.startsWith('[data-')?sel.slice(6,-1) in n.dataset:n.tag===sel
    return this.children.flatMap(n=>[...(matches(n)?[n]:[]),...n.querySelectorAll(sel)])
  }
  querySelector(sel){
    return sel.split(' ').reduce((node,s)=>node.querySelectorAll(s)[0],this)
  }
  click(){this.onclick?.({detail:0})}
}
function fixture(device='keyboard'){
  const doc=Object.assign(new EventTarget(),{defaultView:new EventTarget(),createElement:tag=>new Node(doc,tag)})
  const root=new Node(doc),log=[]
  const app={people:{action:k=>log.push(k),lift:a=>log.push(a)},audio:{enabled:true}}
  const hud=makeHud(root,{device,onPause:()=>log.push('pause'),onJournal:()=>log.push('journal'),
    onMap:()=>log.push('map'),onMute:()=>{app.audio.enabled=!app.audio.enabled}})
  hud.bind(app)
  return {root,hud,app,log,find:sel=>root.querySelector(sel)}
}
function press(target,event,id) {
  target.dispatchEvent(Object.assign(new Event(event,{cancelable:true}),{pointerId:id,button:0}))
}

test('the four quick actions reflect live audio and stop when paused or hidden',()=>{
  const {hud,find,log,root}=fixture()
  const audio=find('#audio')
  assert.equal(audio.attrs['aria-pressed'],'true')
  audio.click()
  assert.equal(audio.attrs['aria-pressed'],'false')
  assert.equal(audio.attrs['aria-label'],'Enable sound')
  for(const id of ['book-button','journal-button','pause'])find('#'+id).click()
  assert.deepEqual(log,['map','journal','pause'])
  hud.setPaused(true)
  find('#journal-button').click()
  hud.setPaused(false)
  hud.toggle(false)
  find('#pause').click()
  assert.equal(hud.toggle(),true)
  assert.equal(log.length,3)
  hud.dispose()
  hud.dispose()
  assert.equal(root.childElementCount,0)
})

test('an interaction remains actionable when optional tips recede, with correct device changes',()=>{
  const {hud,app,find,log}=fixture()
  hud.update(app.people,8)
  assert.ok(hud.element.classList.contains('hud-quiet'))
  hud.prompt('E','Open the book')
  const prompt=find('#prompt')
  assert.equal(prompt.hidden,false)
  assert.equal(prompt.lastElementChild.textContent,'Open the book')
  hud.setDevice('pad')
  assert.match(prompt.firstElementChild.html,/Bottom button/)
  hud.setSettings({hints:false,motion:true})
  hud.setDevice('touch')
  assert.equal(prompt.firstElementChild.hidden,true)
  prompt.click()
  hud.prompt('F','Mount Rowan')
  prompt.click()
  hud.prompt()
  prompt.click()
  assert.deepEqual(log,['KeyE','KeyF'])
  assert.equal(prompt.hidden,true)
})

test('a cutscene or pause never consumes reading time or lets rewards cover dialogue',()=>{
  const {hud,app,root,find}=fixture()
  const visible=sel=>find(sel).classList.contains('visible')
  hud.notice('A bell beneath the hill','Another answers.')
  hud.toast('Journal updated','The Hollow')
  hud.setPaused(true);hud.update(app.people,9);hud.setPaused(false)
  root.classList.add('cinematic');hud.update(app.people,9)
  assert.ok(visible('#notice'))
  assert.equal(visible('.hud-toast'),false)
  root.classList.remove('cinematic')
  hud.update(app.people,5)
  assert.equal(visible('#notice'),false)
  hud.update(app.people,.02)
  assert.ok(visible('.hud-toast'))
  hud.update(app.people,6)
  assert.equal(visible('.hud-toast'),false)
})

test('touch lift cancels opposite fingers and releases on blur, pause, loss and transit',()=>{
  const {hud,app,root,log,find}=fixture('touch')
  app.people.flight={active:true,state:'free'}
  hud.update(app.people,.1)
  const [down,up]=find('#touch').querySelectorAll('[data-lift]')
  press(up,'pointerdown',1)
  press(down,'pointerdown',2)
  press(down,'pointerup',2)
  press(up,'lostpointercapture',1)
  assert.deepEqual(log,[1,0,1,0])
  press(up,'pointerdown',3)
  root.ownerDocument.defaultView.dispatchEvent(new Event('blur'))
  press(up,'pointerdown',4)
  hud.setPaused(true);hud.setPaused(false)
  press(down,'pointerdown',5)
  app.people.flight.state='land'
  hud.update(app.people,.1)
  assert.deepEqual(log.slice(4),[1,0,1,0,-1,0])
  assert.ok(find('#touch').hidden)
})

test('both touch rings mirror input coordinates and are removed independently',()=>{
  const {hud,find}=fixture('touch')
  const state={x:80,y:120,radius:60,dx:60,dy:0}
  hud.touchStick('move',state)
  hud.touchStick('look',state)
  const move=find('.hud-left'),look=find('.hud-right')
  assert.equal(move.style.width,'120px')
  assert.equal(move.style.transform,'translate(20px,60px)')
  assert.equal(move.firstElementChild.style.transform,'translate(60px,0px)')
  assert.ok(move.classList.contains('extended'))
  hud.touchStick('look',null)
  assert.equal(look.hidden,true)
  assert.equal(move.hidden,false)
  hud.setPaused(true)
  assert.equal(move.hidden,true)
})

test('touch targets follow the active verb without duplicating a nearby mount',()=>{
  const {hud,find,app,log}=fixture('touch')
  const call=find('#touch').querySelectorAll('[data-key]').find(b=>b.dataset.key==='KeyF')
  assert.equal(call.textContent,'Call')
  assert.equal(call.hidden,false)
  hud.prompt('F','Mount Rowan')
  assert.equal(call.hidden,true)
  find('#prompt').click()
  hud.prompt()
  app.people.mounted=true
  hud.update(app.people,.1)
  assert.equal(call.textContent,'Get off')
  call.click()
  assert.deepEqual(log,['KeyF','KeyF'])
  hud.setSettings({hints:false})
  hud.setDevice('pad')
  app.people.flight={active:true,state:'free'}
  hud.update(app.people,.1)
  const land=find('#aloft').querySelectorAll('button').find(b=>b.dataset.key==='KeyE')
  assert.equal(land.lastElementChild.textContent,'Land')
  land.click()
  assert.equal(log.at(-1),'KeyE')
})

test('a missed pointer capture still permits a clean off-button release',()=>{
  const {hud,app,root,log,find}=fixture('touch')
  app.people.flight={active:true,state:'free'}
  hud.update(app.people,.1)
  const up=find('#touch').querySelectorAll('[data-lift]')[1]
  up.setPointerCapture=()=>{throw new Error('Capture declined')}
  press(up,'pointerdown',3)
  press(root.ownerDocument.defaultView,'pointerup',3)
  press(up,'lostpointercapture',3)
  assert.deepEqual(log,[1,0])
})

test('duplicate journal rewards are coalesced both in the queue and during display',()=>{
  const {hud,app,find}=fixture()
  const earn=()=>hud.toast({title:'The Hollow',subtitle:'4 of 12 pages'})
  earn()
  earn()
  hud.update(app.people,.05)
  earn()
  hud.toast('The Lake','5 of 12 pages')
  hud.update(app.people,10)
  hud.update(app.people,.05)
  assert.equal(find('.hud-toast b').textContent,'The Lake')
  hud.toast('')
  assert.equal(find('.hud-toast').classList.contains('visible'),false)
})
