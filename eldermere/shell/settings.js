// Keep the preferences independent of the DOM. Input reads the same live
// object on every frame, while render and audio can subscribe to changes.
const storageKey='eldermere.settings.v1'
const defaults={
  quality:'Auto',limit:0,hints:true,motion:false,
  muted:false,master:90,music:80,effects:100,
  mouse:100,stick:100,invert:false,deadzone:16,vibration:true
}
const choices={quality:['Auto','Light','Balanced','High','Ultra'],limit:[0,30,60]}
const bounds={master:[0,100],music:[0,100],effects:[0,100],mouse:[25,200],stick:[25,200],deadzone:[5,35]}

function valid(key,value) {
  if(!Object.hasOwn(defaults,key))return
  if(Object.hasOwn(choices,key))return choices[key].includes(value)?value:undefined
  if(typeof defaults[key]==='boolean')return typeof value==='boolean'?value:undefined
  if(!Number.isFinite(value))return
  const [min,max]=bounds[key]
  return Math.min(max,Math.max(min,Math.round(value)))
}

export function normalise(saved,reduce=false) {
  const prefs={...defaults,motion:!!reduce}
  if(!saved||typeof saved!=='object'||Array.isArray(saved))return prefs
  for(const key of Object.keys(prefs)){
    if(Object.hasOwn(saved,key))prefs[key]=valid(key,saved[key])??prefs[key]
  }
  return prefs
}

function browserStorage() {
  try{return globalThis.localStorage}catch{return null}
}
function reducedMotion() {
  return globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false
}

export function createSettingsStore({storage=browserStorage(),reduce=reducedMotion()}={}) {
  let saved,persistent=!!storage
  try{saved=JSON.parse(storage?.getItem(storageKey)??'null')}catch{}
  const initial=normalise(null,reduce),prefs=normalise(saved,reduce)
  const listeners=new Set()
  function change(patch) {
    const changed=[]
    for(const [key,candidate] of Object.entries(patch)){
      const value=valid(key,candidate)
      if(value===undefined||prefs[key]===value)continue
      prefs[key]=value
      changed.push(key)
    }
    if(!changed.length)return false
    try{
      storage?.setItem(storageKey,JSON.stringify(prefs))
      persistent=!!storage
    }catch{
      // A denied or full storage area must not block local controls.
      persistent=false
    }
    // Commit the whole group before announcing a section reset.
    for(const key of changed)for(const notify of listeners)notify(prefs,key)
    return true
  }
  function subscribe(fn) {
    listeners.add(fn)
    return ()=>listeners.delete(fn)
  }
  function reset(keys=Object.keys(initial)) {
    return change(Object.fromEntries(keys.map(key=>[key,initial[key]])))
  }
  return {
    get:()=>prefs,set:(key,value)=>change({[key]:value}),reset,subscribe,
    get persistent(){return persistent}
  }
}

const settings=createSettingsStore()
export const getSettings=settings.get
export const setSetting=settings.set
export const subscribeSettings=settings.subscribe
export const resetSettings=settings.reset

const qualityNotes={
  Auto:'Adjusts resolution and reflections as you play to keep movement smooth.',
  Light:'Uses up to 720p and turns off live water reflections.',
  Balanced:'Uses up to 1080p with lower resolution reflections.',
  High:'Uses up to 1440p with full water reflections.',
  Ultra:'Renders up to native 4K. At 1440p or below, uses 2× sampling when supported.'
}
const sections=[
  {
    title:'Display',
    items:[
      ['quality','Picture quality'],
      ['limit','Frame rate','Choose a frame rate limit or let the game follow your display.'],
      ['hints','Control hints','Show optional movement and control tips as you explore.'],
      ['motion','Reduce motion','Soften camera movement and menu transitions.']
    ]
  },
  {
    title:'Sound',
    items:[
      ['muted','Mute all sound','Silence the game without changing the levels below.'],
      ['master','Master volume','Adjust the overall volume of the game.'],
      ['music','Music','Set the volume of the score.'],
      ['effects','Sound effects','Adjust footsteps, hoofbeats and the sounds of the world.']
    ]
  },
  {
    title:'Controls',
    items:[
      ['mouse','Look sensitivity','Set how quickly the camera turns with a mouse or touch.'],
      ['stick','Stick sensitivity','Adjust how quickly the right stick turns the camera.'],
      ['invert','Invert vertical look','Reverse up and down when looking around.'],
      ['deadzone','Stick dead zone','Increase this if the camera or character drifts at rest.'],
      ['vibration','Vibration','Allow vibration on supported controllers.']
    ]
  }
]

const sprig=`<svg viewBox="0 0 166 44" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 22h68c29 0 32-14 54-12 11 1 15 7 19 12-4 5-8 11-19 12-22 2-25-12-54-12"/>
  <path d="M55 22Q69 17 77 7q-3 9-12 12m-19 3q10 1 18 9-3-6-9-9m14 0q12 4 20 14-2-7-9-13m8-3q11-4 15-14-10 4-15 14zm12 8q10 1 17 11-12-2-17-11zm4-13q8-8 14-9m8 11q-4 4-1 8t8 1q5-5-1-10-8-6-23 0m-15 7q13-5 24 4 7 6 16 3"/>
  <path d="m12 22 4-2 4 2-4 2zm24 0 7-4 7 4-7 4zm73-1 4-2 4 2-4 2zm40 1 7-4 7 4-7 4z" fill="currentColor"/>
</svg>`
const arrow=`<svg viewBox="0 0 15 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round">
  <path d="m13 1-9 10 9 10m0-15-4 5 4 5" stroke-width="1.55"/>
</svg>`
const label=(key,value)=>key==='limit'?value?value+' FPS':'Unlimited':value
function row([key,name,note]) {
  const id='setting-'+key
  const attr=`id="${id}" data-setting="${key}" aria-describedby="${id}-note"`
  let control
  if(choices[key]){
    const items=choices[key].map(v=>`<option value="${v}">${label(key,v)}</option>`).join('')
    control=`<div class="set-select">
      <button type="button" data-step="-1" tabindex="-1" aria-label="Previous ${name.toLowerCase()}">${arrow}</button>
      <select ${attr}>${items}</select>
      <button type="button" data-step="1" tabindex="-1" aria-label="Next ${name.toLowerCase()}">${arrow}</button>
    </div>`
  }else if(bounds[key]){
    const [min,max]=bounds[key]
    control=`<div class="set-level">
      <input ${attr} type="range" min="${min}" max="${max}" step="1">
      <span aria-hidden="true"></span>
    </div>`
  }else{
    control=`<button ${attr} class="set-switch" type="button" role="switch" aria-checked="false"
      aria-labelledby="${id}-name"><span aria-hidden="true"></span><i aria-hidden="true"></i></button>`
  }
  return `<div class="set-row" data-row="${key}">
    <div class="set-text">
      <label for="${id}" id="${id}-name">${name}</label>
      <span id="${id}-note">${note||''}</span>
    </div>
    ${control}
  </div>`
}

function markup(){
  const tabs=sections.map(({title},i)=>`<button type="button" role="tab" id="set-tab-${i}" aria-controls="set-panel-${i}" data-tab="${i}">${title}</button>`).join('')
  const panels=sections.map(({items},i)=>`<div id="set-panel-${i}" class="set-panel" role="tabpanel" aria-labelledby="set-tab-${i}" data-pad-scroll hidden>${items.map(row).join('')}</div>`).join('')
  return `<div class="set-frame">
    <div class="set-mast">${sprig}<h2 id="set-title">Settings</h2>${sprig}</div>
    <div class="set-tabs" role="tablist" aria-label="Settings sections">${tabs}</div>
    ${panels}
    <div class="set-foot">
      <button type="button" data-act="back">${arrow}Back</button>
      <span role="status" aria-atomic="true"></span>
      <button type="button" data-act="reset"></button>
    </div>
  </div>`
}

// Use native selects and range inputs for touch and assistive technology.
// Gamepad actions and the visible chevrons go through the same store.
const wrap=(n,length)=>(n+length)%length
export function createSettings({root=document.querySelector('#settings')||document.querySelector('#veil'),onBack=()=>{},store=settings}={}) {
  const doc=root.ownerDocument
  // The shell may supply its prepared dialog or the shared overlay.
  // Never hide or replace the rest of the overlay while building it.
  const owned=root.id==='veil'&&!root.querySelector('#settings')
  if(owned)root=root.appendChild(doc.createElement('section'))
  else if(root.id==='veil')root=root.querySelector('#settings')
  if(!root.id)root.id='settings'
  const controls=new Map(),scope=new AbortController()
  const listen=(name,fn)=>root.addEventListener(name,fn,{signal:scope.signal})
  root.hidden=true
  root.setAttribute('role','dialog')
  root.setAttribute('aria-modal','true')
  root.setAttribute('aria-labelledby','set-title')
  root.innerHTML=markup()
  const tabs=[...root.querySelectorAll('[role="tab"]')]
  const panels=[...root.querySelectorAll('[role="tabpanel"]')]
  const reset=root.querySelector('[data-act="reset"]')
  const back=root.querySelector('[data-act="back"]')
  const status=root.querySelector('[role="status"]')
  for(const el of root.querySelectorAll('[data-setting]'))controls.set(el.dataset.setting,el)
  let tab=0,origin=null
  const keys=()=>sections[tab].items.map(item=>item[0])
  const focusables=()=>[tabs[tab],...keys().map(k=>controls.get(k)),back,reset]

  function sync(prefs,key) {
    const el=controls.get(key),value=prefs[key]
    if(!el)return
    if(choices[key]){
      el.value=String(value)
      if(key==='quality')root.querySelector('#setting-quality-note').textContent=qualityNotes[value]
    }else if(bounds[key]){
      const [min,max]=bounds[key]
      el.value=String(value)
      el.style.setProperty('--fill',(value-min)/(max-min)*100+'%')
      el.setAttribute('aria-valuetext',value+'%')
      el.nextElementSibling.textContent=value+'%'
    }else{
      el.setAttribute('aria-checked',String(value))
      el.firstElementChild.textContent=value?'On':'Off'
      if(key==='motion')root.classList.toggle('set-still',value)
    }
  }
  function message(text='Changes apply immediately') {
    const note=store.persistent?text:'Changes last for this session'
    if(status.textContent!==note)status.textContent=note
  }
  const unsubscribe=store.subscribe((prefs,key)=>{
    sync(prefs,key)
    if(!root.hidden)message('Saved on this device')
  })
  function focus(el){
    el.focus({preventScroll:true})
    const row=el.closest('[data-row]')
    if(row){
      const scroller=panels[tab]
      const view=scroller.getBoundingClientRect(),rect=row.getBoundingClientRect()
      if(rect.top<view.top)scroller.scrollTop+=rect.top-view.top
      else if(rect.bottom>view.bottom)scroller.scrollTop+=rect.bottom-view.bottom
    }
  }
  function section(index,first=false) {
    tab=wrap(index,sections.length)
    tabs.forEach((el,i)=>{
      el.setAttribute('aria-selected',String(i===tab))
      el.tabIndex=i===tab?0:-1
      panels[i].hidden=i!==tab
    })
    panels[tab].scrollTop=0
    reset.textContent='Reset '+sections[tab].title.toLowerCase()
    message()
    focus(first?controls.get(keys()[0]):tabs[tab])
  }
  function open(){
    if(!root.hidden||scope.signal.aborted)return
    origin=doc.activeElement
    root.classList.remove('set-nav')
    for(const key of controls.keys())sync(store.get(),key)
    root.hidden=false
    section(tab)
  }
  function close(){
    if(root.hidden)return
    root.hidden=true
    if(origin?.isConnected&&!origin.closest('[hidden], [inert]'))origin.focus({preventScroll:true})
    origin=null
  }
  function adjust(key,step) {
    const value=store.get()[key],list=choices[key]
    if(list)store.set(key,list[wrap(list.indexOf(value)+step,list.length)])
    else if(bounds[key])store.set(key,value+step*(key==='deadzone'?1:5))
    else store.set(key,step>0)
  }
  function handle(action){
    if(root.hidden)return false
    root.classList.add('set-nav')
    const items=focusables()
    const active=doc.activeElement
    const key=active?.closest('[data-row]')?.dataset.row
    const index=items.indexOf(key?controls.get(key):active)
    const step=['prev','up','left'].includes(action)?-1:1
    switch(action){
      case 'back':
        close()
        onBack()
        break
      case 'prev':case 'next':
        section(tab+step,true)
        break
      case 'up':case 'down':
        focus(items[wrap(Math.max(index,0)+step,items.length)])
        break
      case 'left':case 'right':
        if(key)adjust(key,step)
        else if(active===back||active===reset)focus(active===back?reset:back)
        else section(tab+step)
        break
      case 'confirm':case 'accept':
        if(!key){
          if(active===back||active===reset)active.click()
          else focus(items[1])
        }else if(bounds[key]){
          store.reset([key])
          message('Value reset')
        }else if(choices[key])adjust(key,1)
        else store.set(key,!store.get()[key])
        break
      default:return false
    }
    return true
  }

  listen('pointerdown',()=>root.classList.remove('set-nav'))
  listen('click',event=>{
    const button=event.target.closest('button')
    if(root.hidden||!button)return
    if(button===back)handle('back')
    else if(button===reset){
      store.reset(keys())
      message('Defaults restored')
    }else if(button.dataset.tab!==undefined)section(Number(button.dataset.tab))
    else if(button.dataset.step){
      const key=button.closest('[data-row]').dataset.row
      adjust(key,Number(button.dataset.step))
      focus(controls.get(key))
    }else if(button.dataset.setting){
      const key=button.dataset.setting
      store.set(key,!store.get()[key])
    }
  })
  function update(event){
    const el=event.target,key=el.dataset.setting
    if(!root.hidden&&key&&(bounds[key]||choices[key]))store.set(key,key==='quality'?el.value:Number(el.value))
  }
  listen('input',update)
  listen('change',update)

  listen('keydown',event=>{
    // The shell owns Escape and browser Back, even when focus is in a row.
    if(root.hidden||event.altKey||event.ctrlKey||event.metaKey||event.key==='Escape'||event.key==='Backspace')return
    const key=event.key,active=doc.activeElement
    if(key==='Tab'){
      const items=focusables()
      const index=items.indexOf(active)
      focus(items[wrap(index+(event.shiftKey?-1:1),items.length)])
    }else if(key==='ArrowUp'||key==='ArrowDown'){
      if(active?.matches('select, input[type="range"]'))return
      handle(key==='ArrowUp'?'up':'down')
    }else if(key==='ArrowLeft'||key==='ArrowRight'){
      if(active?.type==='range'&&!event.shiftKey)return
      handle(key==='ArrowLeft'?'left':'right')
    }else if(key==='PageUp'||key==='PageDown'){
      if(active?.type==='range')return
      handle(key==='PageUp'?'prev':'next')
    }else if(active===tabs[tab]&&(key==='Home'||key==='End')){
      section(key==='Home'?0:tabs.length-1)
    }else if(active===tabs[tab]&&(key==='Enter'||key===' ')){
      handle('confirm')
    }else return
    event.preventDefault()
    event.stopPropagation()
  })

  function dispose(){
    close()
    scope.abort()
    unsubscribe()
    if(owned)root.remove()
  }
  return {element:root,open,close,handle,dispose,get active(){return !root.hidden}}
}
