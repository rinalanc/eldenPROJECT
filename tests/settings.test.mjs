import test from 'node:test'
import assert from 'node:assert/strict'
import {createSettings,createSettingsStore,normalise} from '../eldermere/shell/settings.js'

const fresh={
  quality:'Auto',limit:0,hints:true,motion:false,
  muted:false,master:90,music:80,effects:100,
  mouse:100,stick:100,invert:false,deadzone:16,vibration:true
}

function memory(initial=null){
  return {
    writes:0,
    getItem(key){assert.equal(key,'eldermere.settings.v1');return initial},
    setItem(key,value){assert.equal(key,'eldermere.settings.v1');this.writes++;initial=value}
  }
}

test('new and corrupt profiles use the defaults and respect system motion',()=>{
  assert.deepEqual(normalise(),fresh)
  for(const input of [null,[],1,true,'incomplete',Object.create({muted:true})])
    assert.deepEqual(normalise(input,true),{...fresh,motion:true})
  const broken=createSettingsStore({storage:memory('{'),reduce:true})
  assert.deepEqual(broken.get(),{...fresh,motion:true})
  assert.equal(normalise({motion:false},true).motion,false)
  assert.equal(normalise({motion:'false'},true).motion,true)
})

test('all five renderer presets and three frame rate choices survive a reload',()=>{
  for(const quality of ['Auto','Light','Balanced','High','Ultra']){
    for(const limit of [0,30,60]){
      const storage=memory()
      const store=createSettingsStore({storage})
      store.set('quality',quality)
      store.set('limit',limit)
      const second=createSettingsStore({storage})
      assert.equal(second.get().quality,quality)
      assert.equal(second.get().limit,limit)
    }
  }
  assert.deepEqual(normalise({quality:'Cinematic',limit:120}),fresh)
  assert.deepEqual(normalise({quality:'high',limit:'60'}),fresh)
})

test('loaded values are bounded, rounded and limited to the settings schema',()=>{
  const saved=JSON.parse('{"__proto__":{"extra":1},"extra":true,"master":150,"music":-2,"effects":72.8,"mouse":220,"stick":0,"deadzone":94,"hints":1,"invert":"false","muted":"true"}')
  assert.deepEqual(normalise(saved),{...fresh,master:100,music:0,effects:73,mouse:200,stick:25,deadzone:35})
  assert.deepEqual(normalise({mouse:1,stick:245,deadzone:1}),{...fresh,mouse:25,stick:200,deadzone:5})
  assert.deepEqual(normalise({master:NaN,music:Infinity,vibration:null,deadzone:'12'}),fresh)
})

test('the live object stays stable and only meaningful edits notify listeners',()=>{
  const storage=memory(),store=createSettingsStore({storage}),prefs=store.get()
  const calls=[]
  const off=store.subscribe((value,key)=>{
    assert.equal(value,prefs)
    calls.push([key,value[key]])
  })
  assert.equal(store.set('master',0),true)
  assert.equal(store.set('master',-2),false)
  store.set('stick',150.7)
  for(const [key,value] of [['quality','ultra'],['stick','150'],['master',NaN],['muted',1],
    ['toString',false],['extra',true],['__proto__',{}]])assert.equal(store.set(key,value),false)
  off()
  store.set('invert',true)
  assert.equal(store.get(),prefs)
  assert.equal(storage.writes,3)
  assert.equal(prefs.invert,true)
  assert.deepEqual(calls,[['master',0],['stick',151]])
  assert.deepEqual(createSettingsStore({storage}).get(),prefs)
})

test('mute preserves audio levels and resetting one section commits once',()=>{
  const storage=memory(),store=createSettingsStore({storage,reduce:true})
  store.set('music',21)
  store.set('effects',73)
  store.set('master',75)
  store.set('muted',true)
  store.set('quality','Balanced')
  store.set('motion',false)
  const restored=createSettingsStore({storage,reduce:true})
  assert.deepEqual(restored.get(),{...fresh,muted:true,music:21,effects:73,master:75,quality:'Balanced'})
  restored.set('muted',false)
  assert.deepEqual(restored.get(),{...fresh,music:21,effects:73,master:75,quality:'Balanced'})
  const writes=storage.writes
  const snapshot=[]
  restored.subscribe((prefs,key)=>snapshot.push([key,prefs.master,prefs.music,prefs.effects]))
  restored.reset(['muted','master','music','effects'])
  assert.equal(storage.writes,writes+1)
  assert.deepEqual(snapshot,[['master',90,80,100],['music',90,80,100],['effects',90,80,100]])
  assert.deepEqual(restored.get(),{...fresh,quality:'Balanced'})
  restored.reset()
  assert.deepEqual(restored.get(),{...fresh,motion:true})
})

test('denied storage and failed writes keep the game usable in memory',()=>{
  const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('full')}}
  for(const storage of [null,blocked]){
    const store=createSettingsStore({storage})
    const seen=[]
    store.subscribe((prefs,key)=>seen.push(key))
    store.set('quality','Light')
    store.set('vibration',false)
    assert.equal(store.persistent,false)
    assert.deepEqual(store.get(),{...fresh,quality:'Light',vibration:false})
    assert.deepEqual(seen,['quality','vibration'])
  }
})

// Minimal focus and event surface for exercising the panel in Node.
// The real panel supplies the options, labels and event handlers.
function panel(t) {
  const doc={activeElement:null}
  const root=new EventTarget()
  const nodes=new Map()
  function node(dataset={}){
    return {
      dataset,style:{setProperty(){}},isConnected:true,
      firstElementChild:{},nextElementSibling:{},classList:{add(){},remove(){},toggle(){}},
      getBoundingClientRect:()=>({top:0,bottom:20}),
      closest(q){return q==='[data-row]'&&this.dataset.setting?{dataset:{row:this.dataset.setting},getBoundingClientRect:this.getBoundingClientRect}:null},
      setAttribute(k,v){this[k]=v},
      focus(){doc.activeElement=this},
      matches(){return this.type==='range'||this.type==='select-one'}
    }
  }
  const tabs=[node(),node(),node()],groups=[node(),node(),node()]
  const controls=Object.keys(fresh).map(setting=>{
    const el=node({setting})
    el.type=['quality','limit'].includes(setting)?'select-one':typeof fresh[setting]==='number'?'range':'button'
    return el
  })
  const opener=node()
  opener.focus()
  Object.assign(root,node(),{
    ownerDocument:doc,
    querySelectorAll(selector){return {'[role="tab"]':tabs,'[role="tabpanel"]':groups,'[data-setting]':controls}[selector]},
    querySelector(selector){
      if(!nodes.has(selector))nodes.set(selector,node())
      return nodes.get(selector)
    }
  })
  const store=createSettingsStore({storage:memory(),reduce:false})
  let closed=0
  const ui=createSettings({root,store,onBack:()=>closed++})
  t.after(()=>ui.dispose())
  function key(name,shiftKey=false){
    const event=Object.assign(new Event('keydown',{cancelable:true}),{key:name,shiftKey})
    root.dispatchEvent(event)
    return event.defaultPrevented
  }
  return {ui,root,doc,opener,store,tabs,groups,controls,key,closed:()=>closed}
}

test('dialog labels each setting and switches between panels without losing live values',t=>{
  const {ui,root,store,tabs,groups,doc,controls}=panel(t)
  assert.equal(ui.handle('next'),false)
  ui.open()
  assert.equal(ui.element,root)
  assert.equal(root.role,'dialog')
  assert.equal(root['aria-modal'],'true')
  for(const key of Object.keys(fresh)){
    assert.ok(root.innerHTML.includes('for="setting-'+key+'"'))
    assert.ok(root.innerHTML.includes('data-setting="'+key+'"'))
    assert.ok(root.innerHTML.includes('aria-describedby="setting-'+key+'-note"'))
  }
  assert.equal(ui.active,true)
  assert.equal(doc.activeElement,tabs[0])
  assert.deepEqual(groups.map(p=>p.hidden),[false,true,true])
  ui.handle('down')
  ui.handle('right')
  assert.equal(store.get().quality,'Light')
  ui.handle('down')
  ui.handle('confirm')
  assert.equal(store.get().limit,30)
  ui.handle('next')
  assert.deepEqual(groups.map(p=>p.hidden),[true,false,true])
  ui.handle('confirm')
  assert.equal(store.get().muted,true)
  ui.handle('down')
  ui.handle('left')
  assert.equal(store.get().master,85)
  assert.equal(doc.activeElement['aria-valuetext'],'85%')
  ui.handle('confirm')
  assert.equal(store.get().master,90)
  ui.handle('next')
  ui.handle('right')
  assert.equal(store.get().mouse,105)
  store.set('stick',152)
  assert.equal(controls.find(el=>el.dataset.setting==='stick').value,'152')
  ui.handle('prev')
  ui.handle('prev')
  assert.equal(doc.activeElement.value,'Light')
  assert.equal(ui.handle('unknown'),false)
})

test('keyboard focus is contained, native ranges work and Back returns to the opener once',t=>{
  const {ui,root,doc,opener,key,tabs,closed}=panel(t)
  ui.open()
  assert.equal(key('Tab',true),true)
  assert.equal(doc.activeElement,root.querySelector('[data-act="reset"]'))
  assert.equal(key('Tab'),true)
  assert.equal(doc.activeElement,tabs[0])
  key('End')
  assert.equal(doc.activeElement,tabs[2])
  key('Enter')
  assert.equal(doc.activeElement.dataset.setting,'mouse')
  assert.equal(key('ArrowRight'),false)
  assert.equal(key('ArrowUp'),false)
  assert.equal(key('Escape'),false)
  ui.handle('back')
  assert.equal(closed(),1)
  assert.equal(doc.activeElement,opener)
  assert.equal(ui.active,false)
  assert.equal(ui.handle('back'),false)
  ui.dispose()
  ui.open()
  assert.equal(ui.active,false)
})
