import * as THREE from 'three'
import { makeKeeper } from './owl.js'
import { vec, range, damp, clamp, mix, turn, delta } from './etch.js'

const {sin,cos,PI,hypot,atan2,sqrt,min,max,abs}=Math
const EAST=-PI*.5
const distance=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const along=(p,q)=>atan2(p.x-q.x,p.z-q.z)
const stride=(speed,d)=>min(speed,.357+sqrt(max(0,d)*7.31))

// The controller is only imported by the chapter loader. It steers through
// the same gallery collision solver as a free walk. The folio animation
// is synchronized to travelled distance, not an assumed playback rate.
export function mountLibrarian({people,world,ink,ui,audio,defer=false}) {
  const hall=world.library,path=hall.path
  const root=new THREE.Group(),head=new THREE.Group()
  root.name='Keeper of the Long Library'
  head.name='Ivory face'
  root.add(head)
  people.group.add(root)
  head.position.y=.791
  const [origin,end]=hall.perches
  const bell=hall.bell||{x:110.25,y:-4.42,z:-129.61}
  const foot=path.sample(path.bell),goal=path.sample(path.book)
  const player=people.position
  const hero=people.group.getObjectByName('The wayfarer')
  const shadow=people.group.children.find(c=>c.name==='Weight of the living')
  const gesture={event:'',age:100,grip:vec(),release:0}
  const s={
    root,head,path,hero,shadow,leading:vec().copy(origin),active:false,near:'',
    age:-1,intro:-1,arrival:-1,guided:false,free:true,progress:0,press:0,
    turnage:-1,closing:-1,leave:false,lookX:0,lookY:0,zoom:0,manual:100,
    heading:EAST,orbit:EAST,pitch:-.06,cameraYaw:EAST,speed:0,bow:0,look:0,tilt:0,
    gesture,warp,action,move,drag,wheel,update,step,
    assemble:(complete=false)=>keeper.assemble(complete),get assembled(){return keeper.assembled}
  }
  let rate=0,prepare=false,lock=0
  const cue=(id,where=player,volume=1,tone=1)=>audio?.play?.('library'+id,where,volume,tone)
  const keeper=makeKeeper({root,head,ink,path,origin,end,cue,defer})
  const bellAim=vec().copy(bell),leafAim=vec(140.878,-2.492,-129.601)
  function reset(){
    s.age=s.intro=s.arrival=s.turnage=s.closing=-1
    s.progress=0
    s.press=s.lookX=s.lookY=s.zoom=s.speed=s.bow=s.look=s.tilt=0
    s.heading=s.orbit=s.cameraYaw=EAST
    s.pitch=-.06
    s.manual=100
    s.guided=prepare=s.leave=false
    s.free=true
    s.near=gesture.event=''
    gesture.release=rate=lock=0
    gesture.age=100
  }
  function warp(id) {
    const last=s.active
    reset()
    s.active=['library','bell','book','codex'].includes(id)
    root.visible=s.active
    if(!s.active){if(last)hall.pose?.(s);return null}
    keeper.assemble(true)
    const atBook=id==='book'||id==='codex'
    s.progress=atBook?path.book:id==='bell'?path.bell:path.start
    const p=path.sample(s.progress)
    if(atBook){s.age=25;s.intro=22;s.arrival=5}
    if(id==='codex')s.turnage=7.4
    s.near=atBook?'book':'bell'
    s.free=false
    hall.pose?.(s)
    follow(0,0)
    return [p.x,p.z,s.heading,false,s.orbit,s.pitch,4.56]
  }
  // Enter the below-ground chapter by descending the first flight
  // of steps on the far side of the hermitage.
  function move(p,yaw,orbit) {
    if(p.x<67.28||p.x>71.97||abs(p.z-foot.z)>1.51)return false
    reset()
    s.active=root.visible=true
    s.heading=yaw
    s.lookX=delta(EAST,orbit)
    s.orbit=s.cameraYaw=orbit
    s.progress=path.closest(p.x,p.z)
    s.manual=0
    hall.pose?.(s)
    follow(0,0)
    return true
  }
  function interrupt(){
    if(!s.free){
      s.lookX=delta(EAST,s.cameraYaw)
      s.orbit=s.cameraYaw
      s.lookY=0
    }
    s.manual=0
    s.guided=prepare=false
    if(s.intro>=0&&s.intro<.417)s.age=s.intro=-1
    if(s.closing<0&&s.turnage>=0&&s.turnage<.368)s.turnage=-1
    s.free=true
  }
  function drag(x,y){
    interrupt()
    s.lookX-=x*.0047
    s.lookY=clamp(s.lookY-y*.0038,-1.067,.884)
  }
  function wheel(d){
    interrupt()
    s.zoom=clamp(s.zoom+d,-2.91,4.1)
  }
  function guide(){
    if(s.age<0)s.age=0
    s.manual=100
    s.guided=true
    s.free=false
    s.lookX=s.lookY=s.zoom=rate=0
  }
  function action(key) {
    if(key==='KeyR'||key==='KeyT') {
      if(s.guided){interrupt();return}
      guide()
      return
    }
    if(key!=='KeyE'||lock>0)return
    lock=.35
    if(s.near==='exit'){s.leave=true;return}
    if(s.near==='book'&&s.closing<0){
      guide()
      prepare=true
      if(distance(player,goal)<.016)turnLeaf()
      return
    }
    if(s.near==='bell'||s.near==='resume'||s.near==='stairs'){
      guide()
      if(s.intro<0&&distance(player,foot)<.016)press()
    }
  }
  function press(){
    s.heading=EAST
    s.intro=rate=s.speed=0
    s.progress=path.bell
    s.near=''
    gesture.release=0
  }
  function turnLeaf(){
    s.guided=prepare=false
    s.near=''
    rate=s.speed=0
    s.heading=EAST
    gesture.release=0
    if(s.turnage>=6.8){
      s.closing=0
      s.turnage=6.8
      cue('Close',goal,.87)
    }else if(s.turnage<0){
      s.turnage=0
    }
  }
  function walk(dt,key) {
    const dx=player.x,dz=player.z
    if(key.strength>.08)interrupt()
    s.orbit=turn(s.orbit,EAST+s.lookX,19,dt)
    s.pitch=damp(s.pitch,-.06+s.lookY,15,dt)
    let nx=dx,nz=dz,yaw=s.heading
    if(s.guided){
      const begin=s.intro<0
      const target=begin?foot:goal
      const remaining=distance(player,target)
      if(remaining<.023){
        nx=target.x;nz=target.z
        yaw=EAST
        if(begin)press()
        else {
          s.guided=false
          if(s.arrival<0)s.arrival=0
          if(prepare)turnLeaf()
          rate=s.speed=0
        }
      }else if(begin||s.intro>=3.41){
        const targetD=begin?path.bell:path.book
        const near=path.sample(s.progress)
        const onRoad=distance(player,near)<.691
        const sign=s.progress>targetD?-1:1
        const side=hall.guidePoint?.(player,targetD)
        const next=side||(onRoad?path.sample(s.progress+sign*min(abs(targetD-s.progress),.501)):near)
        const d=distance(player,next)
        const desired=along(player,next)
        rate=damp(rate,stride(begin?2.54:2.894,remaining),6.67,dt)
        const step=min(d,rate*dt)
        nx-=sin(desired)*step
        nz-=cos(desired)*step
        const farther=path.sample(s.progress+sign*min(abs(targetD-s.progress),1.337))
        yaw=onRoad&&!side?along(player,farther):desired
        yaw+=delta(yaw,EAST)*range(remaining,.92,.16)
      }
    } else {
      if(key.strength>.08)yaw=s.orbit+atan2(-key.x,key.z)
      rate=damp(rate,key.strength*(key.fast?4.52:1.89),9.83,dt)
      if(rate<.017)rate=0
      nx-=sin(yaw)*dt*rate
      nz-=cos(yaw)*dt*rate
    }
    s.heading=turn(s.heading,yaw,10.76,dt)
    const q=world.resolveMove(nx,nz,dx,dz,.34)
    player.set(q.x,world.heightAt(q.x,q.z),q.z)
    s.progress=path.closest(q.x,q.z)
    const travel=hypot(q.x-dx,q.z-dz)
    s.speed=damp(s.speed,dt?travel/dt:0,17.23,dt)
    if(s.speed<.024)s.speed=0
    if(!s.leave&&player.x<66.351&&abs(player.z-foot.z)<1.76)s.leave='walk'
    if(s.intro>3.41&&s.arrival<0&&distance(player,goal)<.832&&!s.guided)s.arrival=0
  }
  function step(side) {
    const page=s.progress>path.first&&s.progress<path.last
    cue(page?'Step':'Sole',player,.484,1+.061*side+.028*sin(s.progress*2.4))
  }
  function follow(dt,t){
    keeper.pose(s,dt,t,player)
    s.look=damp(s.look,clamp(delta(s.heading,along(player,s.leading)),-1.3,1.3)*range(distance(player,s.leading),10,4),7,dt)
    s.tilt=damp(s.tilt,clamp(atan2(s.leading.y-player.y-1.59,max(.5,distance(player,s.leading))),-.39,.526),4,dt)
  }
  function prompt(){
    s.near=''
    if(!s.guided){
      if(s.progress<path.entry+.434&&sin(s.heading)>.169)s.near='exit'
      else if(s.intro<0&&s.progress<path.start-.32)s.near='stairs'
      else if(distance(player,goal)<2.01&&s.closing<0&&(s.turnage>=6.8||s.turnage<0)&&!hall.guidePoint?.(player,path.book))s.near='book'
      else if(s.intro<0&&distance(player,foot)<8.34)s.near='bell'
      else if(s.intro>3.41&&s.arrival<0)s.near='resume'
    }
    const text=s.near==='book'?(s.turnage>=6.8?'Close the book':'Open the book'):
      s.near==='bell'?'Ring for the librarian':s.near==='resume'?'Follow the librarian':
      s.near==='stairs'?'Descend to the library':s.near==='exit'?'Return to Stillwater':''
    if(text)ui?.prompt?.('E',text)
    else ui?.prompt?.()
  }
  function update(dt,t,key){
    if(!s.active)return
    s.manual+=dt
    lock=max(0,lock-dt)
    const prev=s.intro
    for(const id of ['age','intro','arrival'])if(s[id]>=0)s[id]+=dt
    if(s.closing>=0){
      s.closing+=dt
      s.turnage=6.8*(1-s.closing/3.5)
      if(s.closing>=3.5-1e-6)s.turnage=s.closing=-1
    }else if(s.turnage>=0)s.turnage+=dt
    walk(dt,key)
    if(prev<.582&&s.intro>=.582)cue('Bell',bell,.929)
    if(prev<2.04&&s.intro>=2.04)cue('Spring',origin,.713)
    if(s.closing<0&&s.turnage>=.368&&s.turnage-dt<.368)cue('Leaf',goal,.87)
    if(s.closing<0&&s.turnage>=3.36&&s.turnage-dt<3.36)cue('Bloom',goal,.763)
    s.press=range(s.intro,.501,.638)*(1-range(s.intro,.831,1.058))
    hall.pose?.(s)
    follow(dt,t)
    gesture.age=s.turnage>=0?s.turnage:s.intro
    gesture.event=gesture.age>=0&&gesture.age<2.24?(s.turnage>=0?'folio':'ringer'):''
    if(s.free)gesture.release=min(1,gesture.release+dt*5.67)
    if(gesture.event==='folio'){
      if(hall.corner)hall.corner(.396,.072,leafAim,s.turnage)
      else hall.leaf?.(.396,.072,leafAim)
      gesture.grip.copy(leafAim)
    }else{
      gesture.grip.copy(bellAim)
      gesture.grip.y-=s.press*.032
    }
    prompt()
  }
  root.visible=false
  return s
}
