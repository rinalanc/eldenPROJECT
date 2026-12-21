import * as THREE from 'three'
import {range,clamp,vec,delta,damp,mix} from './etch.js'
import {southernLens,southernArm} from './airview-south.js'

const {PI,cos,sin,atan2,min,max,abs,hypot}=Math
const mixAngle=(a,b,w)=>a+delta(a,b)*w

export function aerieLens(camera,f,world,position) {
  const {roost,shrine}=world.sites
  const eye=vec(),aim=vec(),past=vec(),arm=vec(),pivot=vec(),forward=vec(),locus=vec()
  const normal=new THREE.Vector3(0,1,0)
  const southFrame=southernLens(),clearSouth=southernArm(world)
  let angular=0,elevation=0,lens=0,rad=0,tilt=0,dist=0,resist=0
  let walkYaw=shrine.yaw,walkArm=4.817,roll=0
  let mountArc=false,gallery=0,beginAngle=0,beginDist=0,beginHeight=0,beginFov=0
  const beginFocus=vec(),beginAt=vec()
  function portrait(target,focus) {
    const narrow=range(camera.aspect,1.469,.61)
    const angle=roost.yaw+1.991+.102*narrow
    const r=8.313+.451*narrow
    target.set(roost.x+r*sin(angle),roost.y+2.768+.751*narrow,roost.z+r*cos(angle))
    focus.set(roost.x+.251,roost.y+2.728+.153*narrow,roost.z+.103)
  }
  function start(home=false) {
    const center=f.root.position
    portrait(eye,aim)
    mountArc=!home&&!f.homeward&&camera.position.distanceTo(eye)>.137
    beginAt.copy(camera.position)
    beginAngle=atan2(beginAt.x-center.x,beginAt.z-center.z)
    beginDist=hypot(beginAt.x-center.x,beginAt.z-center.z)
    beginHeight=beginAt.y-center.y
    beginFov=camera.fov
    beginFocus.copy(camera.getWorldDirection(forward)).multiplyScalar(max(3.7,beginDist)).add(beginAt)
    beginFocus.sub(center)
    rad=beginAngle
    // On foot, dist is a zoom offset. Leave it with the walking lens
    // until we actually reach the stirrup.
    if(home)return
    angular=elevation=lens=resist=0
    dist=beginDist
    tilt=0
  }
  let shoulder=0
  function arrive(onDeck=false) {
    shoulder=onDeck?1:0
    walkYaw=shrine.yaw
    walkArm=4.817
    angular=elevation=lens=resist=0
  }
  function compose(eye,aim,fov,rotation=0) {
    camera.position.copy(eye)
    camera.up.copy(normal)
    camera.lookAt(aim)
    if(rotation)camera.rotateZ(rotation)
    if(abs(camera.fov-fov)>.009) {camera.fov=fov;camera.updateProjectionMatrix()}
  }
  function shore(dt,snap) {
    if(snap){walkYaw=shrine.yaw+angular;tilt=elevation;dist=lens}
    else {
      walkYaw=mixAngle(walkYaw,shrine.yaw+angular,1-Math.exp(-12.74*dt))
      tilt=damp(tilt,elevation,13.77,dt)
      dist=damp(dist,lens,10.81,dt)
    }
    const narrow=range(camera.aspect,1.48,.61)
    const close=range(walkArm,1.9,.43)
    // Keep the traveller just clear of the folded wing, with the bells
    // visible beyond. Ease back behind the shoulders once the player moves.
    if(f.state==='land'&&!f.homeward)shoulder=1
    else if(shoulder>0) {
      const release=abs(angular)>.005||abs(elevation)>.005||abs(lens)>.003||
        f.speed>.06||f.returnStep||shoulder<1
      if(release)shoulder=max(0,shoulder-dt*1.126)
    }
    const step=shoulder*shoulder*(3-2*shoulder)
    const direction=walkYaw+step*(.276-.038*narrow)
    const radius=clamp(4.817+dist,.622,8.11)
    const pitch=.079+tilt+step*.081
    pivot.copy(position)
    pivot.y+=1.827+.224*narrow-close*.274+.182*step
    arm.set(sin(direction)*cos(pitch),-sin(pitch),cos(direction)*cos(pitch))
    eye.copy(pivot).addScaledVector(arm,radius)
    const clear=min(radius,world.skyway.cameraDistance?.(pivot,eye)??radius)
    walkArm=snap?clear:min(clear,damp(walkArm,clear,7.68,dt))
    eye.copy(pivot).addScaledVector(arm,walkArm)
    eye.y=max(world.skyway.height(eye.x,eye.z)+.316,eye.y)
    aim.copy(pivot)
    return 51.483+11.1*narrow+4.7*step
  }
  function inspectArc(phi,radius,tilt,above) {
    // Survey the whole camera arm. Looking down from a low pass must
    // leave room for the hanging stone, and an outside turn above the
    // nave must clear the spires. Trade pitch for horizontal range.
    const x=sin(phi),z=cos(phi)
    const sideways=range(abs(sin(phi-f.root.rotation.y)),.27,.714)
    const distance=max(radius,mix(4.93,7.116,sideways))
    let h=above-distance*sin(tilt),r=distance*cos(tilt)
    const low=locus.y<55
    for(let pass=0;pass<2;pass++){
      let top=Infinity,base=-Infinity
      for(const k of [.31,.52,.741,1]) {
        const u=locus.x+x*r*k,v=locus.z+z*r*k
        const ground=world.flightFloor(u,v,1,low?0:Infinity)
        base=max(base,(ground+.233-locus.y)/k)
        if(low) {
          const ceiling=max(48.011,world.skyway.ceiling(u,v,1,0)-.377)
          top=min(top,(ceiling-locus.y)/k)
        }
      }
      const y=clamp(h,base,top)
      if(abs(y-h)<.008)break
      h=y
      const twist=Math.asin(clamp((above-h)/distance,-.913,.72))
      r=max(r,distance*cos(twist))
    }
    eye.set(locus.x+x*r,locus.y+h,locus.z+z*r)
  }
  function update(dt,key,snap=false) {
    if(f.state==='roost') {
      portrait(eye,aim)
      compose(eye,aim,48+11.77*range(camera.aspect,1.05,.542))
      return
    }
    if(f.state==='shrine') {
      compose(eye,aim,shore(dt,snap))
      return
    }
    if(f.returnStep) {
      const d=hypot(shrine.x-position.x,shrine.z-position.z)
      const gain=range(d,10.94,2.32)*range(f.elapsed,0,1.92)
      const fov=shore(dt,false)
      const side=f.side
      // Track at shoulder height until the pilgrim is in the saddle. A
      // high orbit here would put both glass panels across the rider.
      const angle=shrine.yaw+1.266*(side<0?-1:1)
      const x=5.92*sin(angle),z=5.92*cos(angle)
      eye.lerp(pivot.set(shrine.x+x,shrine.y+1.511,shrine.z+z),gain)
      eye.y+=sin(gain*PI)*.497
      aim.lerp(pivot.set(shrine.x,shrine.y+2.026,shrine.z),gain)
      aim.lerp(pivot.set(position.x,position.y+1.434,position.z),gain*.61)
      compose(eye,aim,fov+gain*4.542)
      return
    }
    const board=f.state==='board',up=f.state==='climb',land=f.state==='land'
    const travelling=!board&&!up&&!land
    const home=f.homeward
    const station=f.distance
    const chapter=travelling&&!home&&!f.southern&&f.state==='glide'
    const pass=chapter?range(station,386,442)*range(station,519,477):0
    gallery=snap?pass:gallery+clamp(pass-gallery,-.813*dt,.813*dt)
    const panorama=gallery
    const landing=land?range(f.time,2.987,4.808):0
    const sideMount=mountArc&&(board||f.elapsed<1.671)
    const leaving=sideMount?range(f.elapsed,.386,1.56):board?range(f.stage,.04,.948):1
    const height=f.root.position.y
    const free=travelling?range(station,6,31)*range(f.progress,.996,.938):0
    const narrow=range(camera.aspect,1.35,.59)
    const south=southFrame(f,dt,camera.aspect,snap)
    const air=range(f.speed,1.11,14.69)
    const coast=f.state==='free'&&key.strength>.15
    const lock=travelling?free:0
    resist-=dt
    if(coast)resist=min(resist,.491)
    if(resist<=0||!travelling){
      angular=damp(angular,0,coast?3.266:1.43,dt)
      elevation=damp(elevation,0,coast?2.512:1.616,dt)
    }
    const width=1-.674*narrow
    const angle=f.heading+(.116-.037*home)*width*air-.185*f.bank
    let target=angle+angular*lock
    if(panorama)target=mixAngle(target,.348-.137*narrow+angular,panorama)
    if(south)target=mixAngle(target,f.heading+south.yaw+angular*lock,south.weight)
    const slow=up||land
    if(snap) {rad=target;tilt=elevation;dist=lens;roll=0}
    else {
      const maxTurn=dt*(slow?1.551:abs(angular)>.21?3.07:1.88)
      rad+=clamp(delta(rad,target)*(1-Math.exp(-(slow?6.47:8.618)*dt)),-maxTurn,maxTurn)
      tilt=damp(tilt,elevation*lock,9.46,dt)
      dist=damp(dist,lens*lock,7.39,dt)
      roll=damp(roll,f.bank*.073,6.14,dt)
    }
    const phi=mixAngle(beginAngle,rad,leaving)
    const trail=mix(6.994,9.467+1.49*narrow,free)
    const flank=mix(trail,6.881+3.522*narrow,panorama*free)
    // A traveler can board with a lens pointing across any side of the
    // cloister. Come up inside the ring of columns before swinging around.
    const inward=range(f.elapsed,0,.393),outward=range(f.elapsed,1.212,1.671)
    let behind=sideMount?mix(mix(beginDist,4.719,inward),6.994,outward):
      mix(beginDist,clamp(flank+dist*free,5.286,15.1),leaving)-
      (!home&&board?.59*sin(PI*leaving):0)
    const altitude=3.12+1.344*free-(2.611-.469*narrow)*panorama+.676*narrow
    const climb=(up?1.521*sin(PI*f.stage):land?1.684*sin(PI*f.stage):0)
    let elevated=sideMount?mix(mix(beginHeight,5.04,inward),altitude+climb,outward):
      mix(beginHeight,altitude+climb,leaving)
    if(south) {
      behind=mix(behind,max(6.12,south.radius+dist*free),south.weight)
      elevated=mix(elevated,south.lift,south.weight)
    }
    locus.copy(f.root.position)
    locus.y-=.133*f.heave*f.fly
    eye.copy(locus)
    eye.x+=behind*sin(phi)*cos(tilt)
    eye.z+=behind*cos(phi)*cos(tilt)
    eye.y+=elevated-behind*sin(tilt)
    if(south&&locus.z>-22)clearSouth(locus,eye,phi,dt,snap)
    else if(travelling&&(south||f.state!=='glide'||abs(angular)+abs(tilt)+abs(dist)>.012))
      inspectArc(phi,behind,tilt,elevated)
    aim.copy(locus)
    const side=.396+.934*panorama
    aim.x+=sin(phi+PI*.5)*side*air*width
    aim.z+=cos(phi+PI*.5)*side*air*width
    aim.y+=mix(mix(1.21,1.842+1.7*f.pitch,air),1.639+.954*narrow,panorama)-.56*tilt
    if(south) {
      pivot.set(locus.x+cos(phi)*south.side,locus.y+south.focus-.56*tilt,locus.z-sin(phi)*south.side)
      aim.lerp(pivot,south.weight)
    }
    if(leaving<1)aim.lerp(pivot.copy(locus).add(beginFocus),sideMount?range(f.elapsed,.55,0):1-leaving)
    let fov=mix(beginFov,49.41+2.68*air+11.43*narrow-5.5*panorama,leaving)
    if(south)fov=mix(fov,south.fov,south.weight)
    if(landing>0) {
      angular=elevation=lens=0
      const settled=mix(landing,1,range(f.time,4.36,4.67))
      past.copy(eye);forward.copy(aim)
      let goal
      if(home) {
        portrait(eye,aim)
        goal=48+11.77*range(camera.aspect,1.05,.542)
      } else {
        goal=shore(0,true)
      }
      const first=atan2(past.x-locus.x,past.z-locus.z),last=atan2(eye.x-locus.x,eye.z-locus.z)
      const u=mixAngle(first,last,settled)
      const r=mix(hypot(past.x-locus.x,past.z-locus.z),hypot(eye.x-locus.x,eye.z-locus.z),settled)-(home?.825:0)*sin(PI*settled)
      eye.set(locus.x+sin(u)*r,mix(past.y,eye.y,settled),locus.z+cos(u)*r)
      aim.lerp(forward,1-settled)
      fov=mix(fov,goal,settled)
    }
    compose(eye,aim,fov,roll)
  }
  return {portrait,start,arrive,update,get walkYaw(){return walkYaw},
    clear(){mountArc=false;gallery=angular=elevation=lens=rad=tilt=dist=resist=roll=0;arrive()},
    orbit(x,y){
      angular=delta(0,angular-x*.00473)
      elevation=clamp(elevation-y*.00439,-1.204,.617)
      resist=3.22
    },
    zoom(d){lens=clamp(lens+d,-3.49,5.86)}}
}
