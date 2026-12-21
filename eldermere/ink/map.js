import {byId,destinations,distance,here,nearest,north,point,position,ride,routeLine,sites,south,status} from './map-sites.js'
import {frame} from './map-frame.js'
import {makePan} from './map-pan.js'
import './map.css'
import {showPlate} from './plate.js'

export const atlasMark='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 7l9-3 8 3 9-3v21l-9 3-8-3-9 3zM12 4v5m0 12v4M20 7v4m0 12v5"/><path d="M7 18l7-3 4-4 2 4 5-3m-4-1 4 1-1 4"/></svg>'
const plates=import.meta.glob(['./map-plates/*.webp','./openings/*.webp'],{eager:true,query:'?url',import:'default'})
const dawn=new URL('../assets/dawn.jpg',import.meta.url).href
const preview=id=>plates['./map-plates/'+id+'.webp']||plates['./openings/'+id+'.webp']||dawn
const directions={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up'}

export function makeMap(root,onBack) {
  const panel=document.createElement('section')
  panel.id='atlas'
  panel.setAttribute('role','dialog')
  panel.setAttribute('aria-modal','true')
  panel.setAttribute('aria-label','Map of Eldermere')
  panel.hidden=true
  root.append(panel)
  const get=s=>panel.querySelector(s)
  const all=s=>Array.from(panel.querySelectorAll(s))
  const focus=el=>el?.focus({preventScroll:true})
  let app,pan,selected,route,primed=false,observer,lastPoint
  const buttons=new Map(),links=new Map(),airways=new Map()
  const leaf=()=>selected.region==='south'?south:north
  function bind(value){app=value}
  function hide(){
    panel.hidden=true
    observer?.disconnect()
    pan?.reset()
  }
  function close(){
    hide()
    onBack?.()
  }
  function travel(id){
    hide()
    app.view(id)
  }
  function rideHere(){
    if(!route)return
    hide()
    app.ui.setPaused(false)
    if(!route.resume)app.people.followRoad(selected.id)
  }
  function sky(show=false){
    const course=app.world?.skyway,air=app.people.flight
    const region=show?selected.region:air?.southern?'south':'north'
    const path=get('.flight-route')
    if(!course||(!show&&!air?.active)){path.setAttribute('d','');return}
    if(!airways.has(region)){
      const track=region==='south'?course.long:course
      const points=[]
      if(track?.sample)for(let d=0;d<track.length;d+=3.8)points.push(track.sample(d))
      airways.set(region,routeLine(points))
    }
    path.setAttribute('d',airways.get(region))
  }
  function showPin(){
    const p=position(app.people),[x,y]=point(p.x,p.z),pin=get('#pin')
    pin.style.left=x+'px'
    pin.style.top=y+'px'
    pin.style.setProperty('--atl-yaw',(-p.heading)+'rad')
    pin.classList.toggle('in-air',!!app.people.flight?.active)
    pin.setAttribute('aria-label','Your position near '+nearest(app.people).title)
  }
  function updateStatus(){
    for(const site of destinations){
      const {visited,complete,label}=status(app,site)
      for(const el of [buttons.get(site.id),links.get(site.id)]){
        el.classList.toggle('atl-visited',visited)
        el.classList.toggle('atl-complete',complete)
        el.setAttribute('aria-label',site.title+', '+label)
      }
    }
  }
  function choose(place,mode='reveal'){
    const before=selected
    selected=place
    const {id,title,verse,region}=place,southern=region==='south'
    const active=buttons.get(id),old=buttons.get(before?.id)
    if(old){
      old.setAttribute('aria-pressed','false');old.tabIndex=-1
      old.removeAttribute('data-pad-default')
      links.get(before.id).removeAttribute('aria-current')
    }
    active.setAttribute('aria-pressed','true')
    active.setAttribute('data-pad-default','')
    active.tabIndex=0
    links.get(id).setAttribute('aria-current','true')
    for(const tab of all('[data-region]'))tab.setAttribute('aria-selected',String(tab.dataset.region===region))
    const p=position(app.people)
    const near=here(place,p)&&!app.people.flight?.active
    route=ride(app,place)
    const labels=status(app,place)
    const visits=leaf().filter(site=>status(app,site).visited).length
    get('#atl-leaf-name').textContent=southern?'Southern Road':'Northern Road'
    get('#unlocked').textContent=southern?south.filter(s=>s.id!=='gate'&&status(app,s).complete).length+' of 6 awakened':visits+' of '+north.length+' visited'
    const range=route?route.length+' m by road':Math.round(distance(place,p))+' m away'
    get('#smallprint').textContent=near?'You are here'+(labels.complete?'  ·  '+labels.label:''):labels.label+'  ·  '+range
    get('#nameplate').textContent=title
    get('#inscription').textContent=verse
    const pic=get('#picture')
    showPlate(pic,id,preview(id))
    pic.alt=title
    get('.road-route').setAttribute('d',routeLine(route?.points))
    get('#journey').hidden=!route
    get('#journey').textContent=route?.resume?'Continue ride':'Ride here'
    get('#passage').setAttribute('aria-label','Fast travel to '+title)
    get('#circuit span').textContent=southern?'Ride all six':'Guided ride'
    get('#circuit').title=southern?'Ride the Southern Road from the Thorn Gate':'Take the northern road from the Scarlet Wood'
    get('#fly-over').title=southern?'Take the long flight over the Southern Road':'Take the Glasswing over the northern valley'
    if(mode==='home')pan.home(place)
    else if(mode!=='stay')pan.reveal(place)
    if(before?.region!==region)sky()
  }
  function index(isOpen){
    const list=get('.atl-index')
    list.hidden=!isOpen
    get('.atl-glass').hidden=isOpen
    get('.atl-tools').hidden=isOpen
    get('#back-list').setAttribute('aria-expanded',String(isOpen))
    if(isOpen){
      focus(links.get(selected.id))
      links.get(selected.id).scrollIntoView({block:'nearest',inline:'nearest'})
    }
  }
  function selectTab(region){
    index(false)
    const place=selected.region===region?selected:nearest(app.people,region)
    choose(place,'home')
    focus(buttons.get(place.id))
  }
  function step(delta){
    const list=leaf()
    const place=list[(list.indexOf(selected)+delta+list.length)%list.length]
    index(false)
    choose(place)
  }
  function showPosition(){
    index(false)
    const p=position(app.people),place=nearest(app.people)
    choose(place,'stay')
    pan.locate(...point(p.x,p.z))
  }
  function moveFocus(el,dir) {
    if(el.dataset.region){
      if(dir==='left'||dir==='right')selectTab(el.dataset.region==='north'?'south':'north')
      else if(dir==='down')focus(buttons.get(selected.id))
      else return false
      return true
    }
    if(!el.dataset.port)return false
    const from=sites.get(el.dataset.port)
    const vertical=dir==='up'||dir==='down',sign=dir==='left'||dir==='up'?-1:1
    let best,score=Infinity
    for(const site of destinations) {
      const dx=site.u-from.u,dy=site.v-from.v
      const along=(vertical?dy:dx)*sign,across=Math.abs(vertical?dx:dy)
      if(along<26||across>1.65*along)continue
      const weight=along+across*1.37
      if(weight<score){best=site;score=weight}
    }
    if(best){
      choose(best)
      focus(buttons.get(best.id))
    } else if(dir==='up')focus(get('[data-region="'+selected.region+'"]'))
    else if(dir==='left')focus(get('#atl-locate'))
    else focus(get('#passage'))
    return true
  }
  function build(){
    if(pan)return
    panel.innerHTML=frame(app.world)
    const glass=get('.atl-glass')
    pan=makePan(glass,get('.atl-sheet'))
    for(const el of all('[data-port]')){
      const place=sites.get(el.dataset.port)
      buttons.set(place.id,el)
      el.onfocus=()=>{
        if(selected&&place!==selected&&el.matches(':focus-visible'))choose(place)
      }
      el.onclick=e=>{
        choose(place)
        if(e.detail===0)focus(get('#passage'))
      }
    }
    for(const link of all('[data-site-link]')){
      const place=sites.get(link.dataset.siteLink)
      links.set(place.id,link)
      link.onclick=()=>{
        index(false)
        choose(place,'home')
        focus(buttons.get(place.id))
      }
    }
    for(const el of all('[data-region]'))el.onclick=()=>selectTab(el.dataset.region)
    get('#back-list').onclick=()=>{
      const open=get('.atl-index').hidden
      index(open)
      if(!open){pan.reveal(selected);focus(buttons.get(selected.id))}
    }
    get('#close-map').onclick=close
    get('#atl-prev').onclick=()=>step(-1)
    get('#atl-next').onclick=()=>step(1)
    get('#atl-locate').onclick=showPosition
    get('#atl-plus').onclick=()=>pan.zoom(1.28)
    get('#atl-minus').onclick=()=>pan.zoom(1/1.28)
    get('#passage').onclick=()=>travel(selected.id)
    get('#journey').onclick=rideHere
    get('#circuit').onclick=()=>travel(selected.region==='south'?'southride':'tour')
    const air=get('#fly-over')
    air.onclick=()=>travel(selected.region==='south'?'southflight':'flight')
    air.onfocus=air.onpointerenter=()=>sky(true)
    air.onblur=air.onpointerleave=()=>sky(false)
    panel.addEventListener('click',e=>{if(e.target===panel)close()})
    panel.addEventListener('padnavigate',e=>{
      if(['up','down','left','right'].includes(e.detail)&&moveFocus(e.target,e.detail))e.preventDefault()
    })
    panel.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return
      const dir=directions[e.key]
      if(dir&&moveFocus(e.target,dir))e.preventDefault()
      if(get('.atl-index').hidden&&['+','=','-','0'].includes(e.key)){
        e.preventDefault()
        if(e.key==='0')pan.home(selected)
        else pan.zoom(e.key==='-'?1/1.28:1.28)
      }
      if(e.key==='Tab'){
        const controls=all('button:not(:disabled)').filter(b=>b.tabIndex>=0&&b.getClientRects().length)
        if(e.shiftKey&&e.target===controls[0]){e.preventDefault();focus(controls.at(-1))}
        else if(!e.shiftKey&&e.target===controls.at(-1)){e.preventDefault();focus(controls[0])}
      }
    })
    let width=0,height=0
    observer=new ResizeObserver(()=>{
      const host=get('.atl-chart')
      if(panel.hidden||!selected||width===host.clientWidth&&height===host.clientHeight)return
      width=host.clientWidth;height=host.clientHeight
      if(get('.atl-index').hidden)pan.home(selected)
    })
  }
  function open(siteId){
    if(!app)return
    build()
    panel.hidden=false
    index(false)
    const p=app.people,now=position(p)
    const same=lastPoint&&distance(now,lastPoint)<.05&&p.arrival?.id===lastPoint.id
    const target=byId(siteId)||(same&&selected)||(p.touring&&sites.get(p.destination))||nearest(p)
    lastPoint={...now,id:p.arrival?.id}
    showPin()
    updateStatus()
    choose(target,'home')
    sky()
    observer.observe(get('.atl-chart'))
    focus(buttons.get(target.id))
  }
  // Bind must stay synchronous and cheap while the world is assembling.
  // On an idle frame after loading, warm the hidden sheet without forcing
  // layout. Open can still build it first on devices without idle time.
  function prime(){primed=true}
  function finish(){
    if(primed&&app&&!pan)window.requestIdleCallback?.(slot=>{
      if(slot.timeRemaining()>28&&!pan)build()
    })
    primed=false
  }
  function setDevice(device){panel.dataset.device=device||'keyboard'}
  return {bind,open,hide,close,prime,finish,setDevice,element:panel,get visible(){return !panel.hidden}}
}
