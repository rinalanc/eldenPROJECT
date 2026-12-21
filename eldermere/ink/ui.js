import {makeFrontispiece} from '../shell/frontispiece.js'
import {createSettings, getSettings, subscribeSettings, setSetting} from '../shell/settings.js'
import '../shell/settings.css'
import {makeGamepad} from '../shell/gamepad.js'
import {makeGuide} from '../shell/guide.js'
import {makeJournal} from '../shell/journal.js'
import {makeHud} from '../shell/hud.js'
import '../shell/hud.css'
import {makeMap} from './map.js'
import {byId} from './map-sites.js'

const marker='eldermere.transition.v1'
const getIntent=()=>{
  try {
    const item=JSON.parse(sessionStorage.getItem(marker))
    sessionStorage.removeItem(marker)
    if(item?.time>Date.now()-12000 && ['begin','continue','map'].includes(item.action))return item.action
  }catch{}
}
function remember(action) {
  try{
    if(action)sessionStorage.setItem(marker,JSON.stringify({action,time:Date.now()}))
    else sessionStorage.removeItem(marker)
  }catch{}
}
const activeKeys='button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex="0"]'

export function makeUI(chronicle){
  const root=document.getElementById('veil'), canvas=document.getElementById('page')
  const prefs=getSettings()
  let game,travelling=false,ready=false,stopped=false,entered=false,paused=true,gesture=false
  let screen='title', pending=null, message='Opening the valley…'
  let device=matchMedia('(pointer:coarse)').matches?'touch':'keyboard'
  let stack=[],pausedAt=-1000
  let journalHint=chronicle.hasSave?-1:7.5
  const front=makeFrontispiece(root,select)
  const section=document.createElement('section')
  section.id='settings'
  root.append(section)
  const settings=createSettings({root:section,onBack:back})
  const guide=makeGuide(root,{onBack:back})
  const journal=makeJournal(root,{onBack:back,onMap:id=>push('map',id),onTravel:id=>game.view(id),chronicle})
  const hud=makeHud(root,{onPause:pause,onMap:map,onJournal:openJournal,onMute:mute,device,settings:prefs})
  hud.setPaused(true)
  const renew=document.createElement('section')
  renew.id='renew'
  renew.hidden=true
  renew.setAttribute('role','dialog')
  renew.setAttribute('aria-modal','true')
  renew.setAttribute('aria-labelledby','renew-title')
  renew.innerHTML='<img alt="" width="62" height="51"><h2 id="renew-title">A new journey?</h2><p>This clears the pages and places you’ve saved on this device. Your settings will stay.</p><div class="options"><button type="button" data-pad-default>Keep my journey</button><button type="button">Start anew</button></div>'
  renew.querySelector('img').src=new URL('../shell/seal.svg',import.meta.url).href
  root.append(renew)
  const [cancel,start]=renew.querySelectorAll('button')
  cancel.onclick=back
  start.onclick=()=>{
    chronicle.reset()
    // The world has moving pieces that cannot be rewound by clearing a
    // bookmark. Start from a clean engine instance after explicit confirmation.
    pending='begin'
    remember(pending)
    location.reload()
  }
  const atlas=makeMap(root,back)
  const panels={title:front.element,loading:front.element,pause:front.element,settings:section,controls:guide.element,credits:guide.element,journal:journal.element,map:atlas.element,renew}
  const pad=makeGamepad({
    isMenu:()=>screen==='play'?null:panels[screen]||root,getSettings,
    onDevice:setDevice,onNavigate:cmd=>screen==='settings'?settings.handle(cmd):false,
    onPause:()=>{unlock();if(screen==='play')pause();else back()},
    onBack:()=>{unlock();if(screen!=='play')back()},
    onMap:()=>{unlock();map()},onJournal:()=>{unlock();openJournal()},
    onAction:(code,held)=>{unlock();if(!paused)game.act(code,held)}
  })
  function setDevice(name){
    device=name
    document.body.dataset.input=name
    hud.setDevice(name)
    atlas.setDevice?.(name)
    guide.setDevice?.(name)
    journal.setDevice?.(name)
    if(name==='pad')unlock()
  }
  function unlock(){
    gesture=true
    game?.audio.unlock()
  }
  function preference(p,key){
    if(!key||key==='motion'){
      document.body.dataset.motion=p.motion?'off':'on'
      document.body.classList.toggle('reduce-motion',p.motion)
    }
    if(!key||['hints','motion'].includes(key))hud.setSettings(p)
    if(game){
      if(!key||['master','music','effects','muted'].includes(key)){
        game.audio.setLevels(p)
        hud.syncAudio()
      }
      if(key==='quality'||key==='limit')game.perf.apply()
    }
  }
  subscribeSettings(preference)
  preference(prefs)
  function mute(){
    setSetting('muted',!prefs.muted)
    if(!prefs.muted)unlock()
  }
  function suspend(value){
    paused=value
    canvas.inert=value
    root.classList.toggle('open',value)
    hud.setPaused(value)
    if(game){
      game.people.setPaused(value)
      game.audio.setPaused(value)
      game.resetClock()
    }
    if(!value)canvas.focus({preventScroll:true})
  }
  function show(name,detail){
    if(stopped)return
    const old=screen
    if(old==='settings')settings.close()
    if(old==='credits'||old==='controls')guide.hide()
    if(old==='journal')journal.hide()
    if(old==='map')atlas.hide()
    if(old==='renew')renew.hidden=true
    if(!['title','pause','loading'].includes(name))front.hide()
    screen=name
    document.body.dataset.screen=name
    if(name==='play'){
      // Hide the old viewpoint until the scene at the new position has drawn.
      if(!prefs.motion && travelling){
        root.classList.add('turning')
        requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('turning')))
      }
      travelling=false
      stack=[]
      pending=null
      entered=true
      remember(null)
      suspend(false)
      if(gesture)game.audio.unlock()
      return
    }
    if(!paused)suspend(true)
    switch(name){
      case 'title': case 'pause':
        front.show(name,{hasSave:entered||chronicle.hasSave,focus:detail})
        break
      case 'loading': front.loading(message);break
      case 'map': atlas.open(detail);break
      case 'journal':journalHint=-1;journal.open(detail);break
      case 'settings':settings.open();break
      case 'controls':case 'credits':guide.open(name,device);break
      case 'renew':renew.hidden=false;cancel.focus();break
    }
  }
  function push(name,detail){
    stack.push([screen,name==='renew'?'new':name])
    show(name,detail)
  }
  function back(){
    if(stopped)return
    if(screen==='title')return
    if(screen==='loading'){
      pending=null
      remember(null)
      show('title')
      return
    }
    if(screen==='play')return pause()
    if(screen==='pause' && performance.now()-pausedAt<135)return
    const [last,focus]=stack.pop()||['play']
    show(last,['title','pause'].includes(last)?focus:undefined)
  }
  function pause(){
    if(screen!=='play')return
    pausedAt=performance.now()
    push('pause')
  }
  function select(action){
    if(stopped)return
    unlock()
    if(!ready&&['begin','continue','map'].includes(action)){
      pending=action
      show('loading')
      return
    }
    switch(action){
      case 'title':stack=[];show('title');break
      case 'new':push('renew');break
      case 'resume':case 'continue':
        if(!entered && chronicle.hasSave && chronicle.resume())break
        show('play')
        break
      case 'begin':show('play');break
      case 'map':case 'journal':case 'controls':case 'credits':case 'settings':push(action);break
    }
  }
  function map(){
    if(screen==='map')back()
    else if(screen==='journal')push('map',journal.site)
    else if(['play','pause','title'].includes(screen))select('map')
  }
  function openJournal(){
    if(screen==='journal')back()
    else if(screen==='play'||screen==='pause')select('journal')
  }
  function setPaused(value){
    if(value)pause()
    else if(ready&&screen!=='play')show('play')
  }
  function bind(app){
    game=app
    hud.bind(game)
    atlas.bind(game)
    preference(prefs)
    game.audio.setPaused(true)
    if(gesture)game.audio.unlock()
  }
  function opened(){
    ready=true
    game.people.setPaused(true)
    document.body.dataset.ready='true'
    if(screen==='loading'&&pending){
      const action=pending
      pending=null
      if(action==='map')show('title','map')
      select(action)
    }
  }
  function key(e){
    if(stopped||e.altKey||e.metaKey||e.ctrlKey)return
    unlock()
    if(e.code==='Tab' && screen!=='play'){
      const active=panels[screen]
      if(!active)return
      const items=[...active.querySelectorAll(activeKeys)].filter(n=>n.tabIndex>=0&&n.getClientRects().length&&!n.closest('[inert]'))
      if(items.length && (e.shiftKey?document.activeElement===items[0]:document.activeElement===items.at(-1)) ){
        e.preventDefault()
        items[e.shiftKey?items.length-1:0].focus()
      }
      return
    }
    let action
    if(e.code==='Escape')action=back
    else if(e.code==='KeyM'||e.code==='KeyN')action=map
    else if(e.code==='KeyJ')action=openJournal
    else if(e.code==='KeyU')action=mute
    else if(e.code==='KeyH'&&screen==='play')action=()=>hud.toggle()
    else if(screen==='renew'&&e.code.startsWith('Arrow'))action=()=>{(document.activeElement===start?cancel:start).focus()}
    if(!action)return
    e.preventDefault();e.stopImmediatePropagation()
    if(!e.repeat)action()
  }
  window.addEventListener('keydown',key,true)
  window.addEventListener('pointerdown',unlock,true)
  // A fullscreen request steals focus from the embedded page. Keep a
  // queued journey intact and only pause a world the player has entered.
  window.addEventListener('blur',pause)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('pagehide',()=>{
    if(pending)remember(pending)
    pause()
  })
  chronicle.subscribe(event=>{
    if(event.type==='entry'){
      journalHint=-1
      if(device==='pad')pad.rumble(68,.23,.12)
      hud.toast(event.entry.title,event.finished?'Journey complete':event.completed+' of '+event.total+' pages')
      if(event.completed===event.total-1)hud.toast('A peal over Eldermere','Ring the cathedral bells.')
    }
    if(event.type==='storage')hud.toast('Journal','Progress will last for this session')
  })
  setDevice(device)
  show('title')
  const intent=getIntent()
  if(intent)select(intent)
  return {
    bind,opened,setPaused,depart(name){
      travelling=true
      root.dataset.destination=byId(name)?.title || 'Eldermere'
    },
    poll(dt){if(!stopped)pad.poll(dt)},
    stage(next){message=next;if(screen==='loading')front.loading(next)},
    stop(){stopped=true;pad.dispose();suspend(true);root.hidden=true},
    get ready(){return ready},get paused(){return paused},get screen(){return screen},get stopped(){return stopped},
    prompt:hud.prompt, notice:hud.notice, mouseLook:hud.mouseLook,
    touchStick:(side,state)=>hud.touchStick?.(side,state),
    update(people,dt,vision){
      if(!paused && journalHint>0){
        journalHint-=dt
        if(journalHint<=0 && prefs.hints && !people.touring && !people.flight?.active && !chronicle.completed){
          const action=device==='pad'?'D-pad left':device==='touch'?'Tap the book':'Press J'
          hud.toast(chronicle.title,action+' to read the first clue.')
        }
      }
      hud.update(people,dt,vision)
    },
    primeMap(){atlas.prime?.()},finishMap(){atlas.finish?.()}
  }
}
