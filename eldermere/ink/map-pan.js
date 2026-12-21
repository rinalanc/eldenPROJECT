import {clamp,sheet} from './map-sites.js'

// Transform the two bound leaves together. HTML labels and the underlying
// engravings always move in the same coordinate space.
export function makePan(viewport,paper) {
  const fingers=new Map()
  let w=0,h=0,z=1,left=0,top=0,drag=false,tap=true,pinch=0
  const fit=()=>Math.min(w/sheet.width,h/sheet.fold)
  const min=()=>Math.max(.29,Math.min(.68,fit()))
  const origin=(u,v)=>{left=w*.5-u*z;top=h*.5-v*z}
  function render(){
    const width=z*sheet.width,height=z*sheet.height
    left=width<=w?(w-width)/2:clamp(left,w-width-16,16)
    top=height<=h?(h-height)/2:clamp(top,h-height-16,16)
    paper.style.transform='translate('+left+'px,'+top+'px) scale('+z+')'
    paper.classList.toggle('distant',z<.59)
    paper.style.setProperty('--atl-legend-size',Math.max(18,Math.min(22,14/z))+'px')
    paper.style.setProperty('--atl-beacon',String(Math.max(.87,1/z)))
  }
  function dimensions(){w=viewport.clientWidth;h=viewport.clientHeight}
  function home(target,keep=false){
    dimensions()
    if(!w||!h)return
    if(!keep)z=clamp(fit(),.76,1.8)
    const upper=target.region==='north'
    const u=w/z>=sheet.width*.98?sheet.width/2:target.u
    const v=h/z>=sheet.fold*.98?sheet.fold*(upper?.5:1.5):target.v
    origin(u,v)
    render()
  }
  function reveal(target) {
    const x=left+target.u*z,y=top+target.v*z
    const marginX=Math.min(w*.45,Math.max(72,98*z)),marginY=Math.min(h*.42,Math.max(53,61*z))
    if(x<marginX||x>w-marginX||y<marginY||y>h-marginY){
      origin(target.u,target.v)
      render()
    }
  }
  function locate(u,v){
    dimensions()
    z=clamp(Math.max(z,.9),min(),2.7)
    origin(u,v)
    render()
  }
  function zoom(factor,x=w*.5,y=h*.5){
    const px=(x-left)/z,py=(y-top)/z
    z=clamp(z*factor,min(),Math.max(2.7,fit()*1.72))
    left=x-px*z;top=y-py*z
    render()
  }
  function gesture(){
    const [a,b]=fingers.values()
    if(!b)return a
    const {x,y}=a
    return {x:(x+b.x)*.5,y:(y+b.y)*.5,span:Math.max(1,Math.hypot(x-b.x,y-b.y))}
  }
  const local=e=>{
    const box=viewport.getBoundingClientRect()
    return {x:e.clientX-box.left,y:e.clientY-box.top}
  }
  function reset(){
    tap=true;drag=false;pinch=0
    fingers.clear()
    viewport.classList.remove('moving')
  }
  viewport.addEventListener('pointerdown',e=>{
    if(e.button!==0)return
    if(!fingers.size)reset()
    fingers.set(e.pointerId,local(e))
    if(fingers.size>1){pinch=gesture().span;tap=false}
  })
  viewport.addEventListener('pointermove',e=>{
    if(!fingers.has(e.pointerId))return
    const prev=gesture(),now=local(e)
    if(tap&&Math.hypot(now.x-prev.x,now.y-prev.y)<6)return
    fingers.set(e.pointerId,now)
    if(!drag){
      tap=false;drag=true
      viewport.classList.add('moving')
      for(const id of fingers.keys())if(!viewport.hasPointerCapture(id))viewport.setPointerCapture(id)
    }
    const next=gesture()
    if(pinch&&next.span)zoom(next.span/pinch,prev.x,prev.y)
    pinch=next.span||0
    left+=next.x-prev.x;top+=next.y-prev.y
    render()
    e.preventDefault()
  })
  const end=e=>{
    fingers.delete(e.pointerId)
    pinch=fingers.size>=2?gesture().span:0
    if(!fingers.size){drag=false;viewport.classList.remove('moving')}
  }
  for(const event of ['pointerup','pointercancel'])viewport.addEventListener(event,end)
  // Touch targets relinquish implicit capture as the drag moves to the
  // viewport. Ignore their bubbling event while the finger is still down.
  viewport.addEventListener('lostpointercapture',e=>{if(e.target===viewport)end(e)})
  viewport.addEventListener('pointerleave',e=>{if(!drag)end(e)})
  viewport.addEventListener('click',e=>{
    if(!tap&&e.detail!==0){e.preventDefault();e.stopPropagation()}
    tap=true
  },true)
  viewport.addEventListener('wheel',e=>{
    e.preventDefault()
    const {x,y}=local(e)
    zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-170,170)*.0017),x,y)
  },{passive:false})
  return {home,zoom,reveal,locate,reset}
}
