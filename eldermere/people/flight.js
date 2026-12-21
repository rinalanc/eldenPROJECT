import { clamp,mix,range,damp,delta,turn,vec,TAU } from './etch.js'
import { glasswing } from './moth.js'
import { coursePilot } from './airroute.js'
import { aerieLens } from './airview.js'

const {sin,cos,atan2,hypot,PI,abs,min,max}=Math
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const aimed=(a,b,w)=>a+delta(a,b)*w
const rest=1.138

export function createFlight({group,hero,world,ink,camera,play,ui,contacts}) {
  const moth=glasswing(group,ink),{root}=moth
  const {skyway,sites}=world,{roost,shrine,choir}=sites
  const position=hero.root.position
  const f={root,head:moth.head,thorax:moth.thorax,roundels:moth.roundels,tips:moth.tips,
    wings:root,state:'roost',sail:0,guided:false,active:false,near:'',homeward:false,southern:false,
    heave:0,arrival:-1,answer:-1,wind:0,altitude:0,awake:0,wingbeat:0,progress:0,
    bank:0,speed:0,heading:roost.yaw,pitch:0,distance:0,elapsed:0,rider:0,fly:0,
    walking:roost.yaw,stage:0,perch:1,effort:0,time:0,passage:0}
  const pilot=coursePilot(world,f)
  const view=aerieLens(camera,f,world,position)
  const bridle={flight:true,rail:moth.thorax,busy:false,side:1,exertion:0,wind:0}
  const horse={pitch:0,bank:0,phase:0,lift:0}
  const spot=vec(),offset=vec(),nearFoot=vec(),center=vec()
  const footsteps=s=>play('footstep',position,.46,1+.04*s)
  const level=(x,z)=>f.state==='shrine'||homeDeck?skyway.height(x,z):world.heightAt(x,z)
  let timer=0,homeDeck=false,touch=0,cycle=0,effort=0,perch=1,fly=0,wind=0,phase=0
  let yaw=0,walk=0,cue=0,raise=0,pace=0,approach=[]
  let targetLift=0,startYaw=0,firstYaw=0,boardingWake=0
  function pad(site,x,z,p=vec()) {
    const c=cos(site.yaw),s=sin(site.yaw)
    return p.set(site.x+c*x+s*z,site.y,site.z+c*z-s*x)
  }
  function close(site,x,z,r) {
    const c=cos(site.yaw),s=sin(site.yaw)
    const u=(x-site.x)*c-(z-site.z)*s,d=(z-site.z)*c+(x-site.x)*s
    const along=clamp(d,-1.491,2.019),a=hypot(u,d-along)
    const limit=.582+r
    if(a>=limit)return {x,z}
    const p=pad(site,a>.0001?u*limit/a:limit,along+(d-along)*limit/(a||1),offset)
    return {x:p.x,z:p.z}
  }
  function canopy(a,b) {
    if(f.state!=='roost'||(a.x-roost.x)**2+(a.z-roost.z)**2>17*17)return Infinity
    const heading=roost.yaw,c=cos(heading),s=sin(heading)
    const gap=hypot(a.x-roost.x,a.z-roost.z)
    const garden=5.504+range(gap,4.43,9.21)*12.77
    const span=a.distanceTo(b)
    const n=max(1,Math.ceil(span/.217)),step=span/n
    for(let i=1;i<=n;i++){
      const q=i/n,y=mix(a.y,b.y,q)-roost.y
      const x=mix(a.x,b.x,q)-roost.x,z=mix(a.z,b.z,q)-roost.z
      if(x*x+z*z>garden*garden)return max(.394,step*(i-1))
      if(y<.259||y>2.24)continue
      const u=x*c-z*s,d=x*s+z*c
      const stretch=clamp(d,-1.161,2.387)
      const taper=range(d,.11,2.931)
      const width=.781-.217*taper
      if(u*u+(d-stretch)**2+(y-1.168+.18*taper)**2<width*width)return max(.394,i*step-.241)
    }
    return Infinity
  }
  const preset=pad(roost,1.966,-.874)
  const cameraYaw=roost.yaw+1.991
  const marker=[preset.x,preset.z,roost.yaw+1.971,false,cameraYaw,-.097,7.22]
  function poseMoth(t,dt) {
    // Hindwings carry the end of a downstroke after the forewings turn.
    // Alternate a short group of strokes with an unpowered, flexing glide.
    const transit=['glide','free','approach'].includes(f.state)
    const launching=f.state==='climb',landing=f.state==='land'
    const moving=transit||launching||landing
    const rise=transit?1:launching?range(timer,.04,.794):landing?range(timer,3.37,2.383):0
    const inflation=launching?range(timer,.314,1.55):landing?range(timer,3.27,2.199):transit?1:0
    const airspeed=range(f.speed,0,14.3)
    const slipstream=landing?range(timer,4.22,2.49):moving?1:0
    wind=damp(wind,mix(.49,1,airspeed)*slipstream,5.91,dt)
    const glide=transit?range(sin(f.passage*.86-.23),.26,.91)*range(f.speed,6,13.1)*range(abs(f.bank),.44,.084):0
    const exert=transit?mix(clamp(.87+.371*abs(f.bank)+.27*f.pitch,.72,1.081)*(1-.836*glide),.132,f.sail):1.15
    const climbing=clamp(f.pitch*2)
    const hz=moving?mix(.831+.121*climbing-.141*glide,1.154,1-airspeed):.23+.084*f.awake
    const previous=cycle
    cycle=(cycle+dt*hz)%1
    const angle=TAU*cycle
    phase=PI*.5+angle+.292*(1-cos(angle))
    const restPulse=.042+.059*f.awake
    effort=damp(effort,mix(restPulse,exert,rise),6.34,dt)
    if(previous<.14&&cycle>=.14&&effort>.237&&moving)play('wings',root.position,.459+.481*effort,.912+.076*hz)
    const underRoof=f.homeward?landing:launching
    const protect=underRoof?range(center.y,34.86,24.47):0
    // A deeply cupped first stroke keeps both wing tips above the walls
    // until the animal has risen clear of the old cypress.
    // Bring the glass panels upright as the traveller steps past the wing
    // root. Preserve their angle across the change to walking controls.
    const tuck=f.state==='shrine'?1:landing&&homeDeck?range(timer,3.25,4.7):
      f.homeward&&f.state==='board'?range(f.stage,.975,.184):0
    const folded=.932-.154*f.awake+.032*sin(t*1.67)+.136*tuck
    perch=mix(folded,.859*protect,inflation)
    fly=rise
    const heave=-.743*sin(phase-.39)+.251*cos(2*phase-.42)
    const load=f.rider
    root.position.copy(center)
    let lift=rise*(heave*.172*effort+.051*sin(t*2.23))
    if(f.state==='free'||f.state==='approach'||f.southern&&center.z>=0) {
      const {x,y,z}=center
      let below=world.flightFloor(x,z,6.4,y),above=min(skyway.bounds.roof,skyway.ceiling(x,z,6.4,y))
      // Altitude 55 is a divider only around the floating abbey. In the
      // south it is ordinary open air, even above the highest spires.
      if(z<0){
        if(y<55&&world.flightFloor(x,z)>55)above=min(above,54.982)
        if(y>=55)below=max(below,55)
      }
      lift*=range(lift>0?above-y:y-below,0,.416)
    }
    root.position.y+=lift
    const bearing=aimed(f.heading,-.058,f.sail*.917)
    root.rotation.set(f.pitch+.042*effort*rise*cos(phase-.694),bearing,
      f.bank+.021*rise*sin(1.125*t), 'YXZ')
    moth.pose(t,phase,effort,perch,f.bank,wind,fly,load,f.awake,f.sail)
    f.heave=heave*effort
    f.wingbeat=cycle
    f.fly=fly
    f.effort=effort
    f.perch=perch
    f.wind=wind
    f.altitude=max(0,center.y-world.heightAt(center.x,center.z)-rest)
  }
  function wait(dt,t) {
    const distance=gap(position,roost)
    f.near=distance<4.86?'roost':''
    root.visible=distance<47.16
    if(!root.visible&&dt>0){f.awake=0;return}
    f.awake=dt>0?damp(f.awake,.47*range(distance,7.46,3.44),2.91,dt):.47*range(distance,7.46,3.44)
    poseMoth(t,dt)
  }
  function reset(softLanding=false) {
    // A chapter change resets the air clock. Touching down at the roost
    // only changes who is driving the camera, so keep the wing phase.
    if(!softLanding){cycle=wind=0;effort=.052}
    touch=timer=walk=pace=cue=fly=f.progress=f.distance=f.elapsed=f.passage=f.pitch=f.bank=f.speed=f.rider=0
    f.returnStep=f.active=f.guided=homeDeck=f.homeward=f.southern=false
    f.arrival=f.answer=-1
    f.near=''
    f.state='roost'
    f.heading=roost.yaw
    f.stage=f.time=f.awake=f.sail=0
    perch=1
    skyway.active(false)
    center.copy(roost).y+=rest
    hero.root.rotation.set(0,0,0,'XYZ')
    view.clear()
  }
  function begin(south=false) {
    if(f.state!=='shrine'&&f.state!=='roost')return
    const home=f.state==='shrine'
    const site=home?shrine:roost
    homeDeck=home
    f.homeward=home
    f.southern=!home&&south===true&&!!skyway.long
    f.active=f.guided=true
    f.near=''
    boardingWake=f.awake
    f.state='board'
    f.passage=f.elapsed=timer=0
    f.answer=-1
    f.progress=f.distance=f.speed=0
    f.heading=site.yaw
    f.walking=yaw=hero.root.rotation.y
    f.pitch=f.bank=f.stage=0
    f.rider=0
    skyway.active(true,!home)
    root.visible=true
    // Select the nearer stirrup and take the outer path past the head.
    const c=cos(site.yaw),s=sin(site.yaw)
    const x=(position.x-site.x)*c-(position.z-site.z)*s,z=(position.z-site.z)*c+(position.x-site.x)*s
    const side=bridle.side=f.side=x>=0?1:-1
    f.returnStep=home
    approach=[]
    if(home&&z<-8.81) {
      if(z<-13.16)approach.push(pad(site,0,-11.29))
      approach.push(pad(site,side*1.66,-8.17))
    }
    if(z<-1.99)approach.push(pad(site,side*(home?1.89:1.58),-1.938))
    if(z>2.367)approach.push(pad(site,side*1.62,2.394))
    // At the upper shrine, board between the two forward legs. Fold
    // the wings above the rider until both feet are off the ground.
    const n=pad(site,side*(home?1.795:1.264),home?-.796:.569,nearFoot)
    approach.push(n)
    pace=walk=0
    view.start(home)
    play('moth',root.position,.97,1)
    ui?.prompt?.()
  }
  function launch() {
    const mark=(homeDeck?skyway.home:f.southern?skyway.long:skyway).sample(0)
    startYaw=f.heading
    firstYaw=atan2(-mark.dx,-mark.dz)
    targetLift=mark.y
    f.state='climb'
    f.stage=timer=cycle=0
    play('launch',root.position,.914,1)
  }
  function advance(dt) {
    const p=approach[0]
    if(!p)return
    const d=gap(position,p),target=atan2(position.x-p.x,position.z-p.z)
    const velocity=mix(1.479,3.711,range(gap(position,nearFoot),.81,4.623))
    pace=damp(pace,velocity,8.31,dt)
    const stride=min(d,dt*pace)
    yaw=turn(yaw,target,10.7,dt)
    position.lerp(p,stride/max(.0001,d))
    position.y=level(position.x,position.z)
    walk=damp(walk,stride/(dt||1),12,dt)
    if(d<=stride+.001) {
      approach.shift()
      if(!approach.length){
        startYaw=yaw
        timer=0
        if(homeDeck){f.returnStep=false;view.start()}
      }
    }
  }
  function climb() {
    const site=homeDeck?shrine:roost,q=range(timer,.311,3.86)
    f.stage=q
    center.y=mix(site.y+rest,targetLift,q)-.089*range(timer,0,.24)*range(timer,.58,.29)
    f.heading=homeDeck?startYaw+PI*range(timer,.54,3.78):aimed(startYaw,firstYaw,q)
    f.pitch=.164*sin(PI*q)
    f.rider=1
    if(timer>=3.86){
      pilot.start(homeDeck,0,f.southern)
      center.copy(pilot.p)
      timer=0
      f.passage=0
    }
  }
  function land() {
    const site=homeDeck?shrine:roost
    const q=range(timer,.107,3.166)
    f.stage=q
    center.copy(site)
    center.y=mix(raise,site.y+rest,q)-.074*range(timer,3.029,3.174)*range(timer,3.41,3.174)
    // Finish the turn at the actual roost bearing. The tangent of the
    // returning spline is not precisely opposite the stationary mount.
    const turnHome=PI+delta(startYaw+PI,site.yaw)
    f.heading=homeDeck?aimed(startYaw,site.yaw,q):startYaw+turnHome*range(timer,.08,2.899)
    f.pitch=.104*sin(q*PI)
    f.bank*=1-range(timer,0,.69)
    f.speed=0
    if(!cue&&timer>3.022) {cue=1;play('land',root.position,.883,1)}
    bridle.side=1
    // The ground contact sits outside the pair of walking legs.
    pad(site,homeDeck?1.934:1.966,homeDeck?-.626:-.874,nearFoot)
    f.rider=range(timer,4.68,3.651)
    if(timer<4.852)return
    timer=f.time=0
    f.heading=site.yaw
    f.stage=f.speed=f.rider=f.bank=f.pitch=0
    f.active=f.guided=f.southern=false
    f.near=homeDeck?'shrine':'roost'
    f.state=homeDeck?'shrine':'roost'
    f.arrival=homeDeck?0:-1
    position.copy(nearFoot)
    yaw=homeDeck?shrine.yaw:marker[2]
    hero.root.rotation.set(0,yaw,0,'XYZ')
    if(!homeDeck)skyway.active(false)
    view.arrive(homeDeck)
  }
  function stepIsland(dt,key) {
    f.arrival+=dt
    const target=view.walkYaw+atan2(-key.x,key.z)
    if(key.strength>.04)yaw=turn(yaw,target,10.9,dt)
    const goal=key.strength*(key.fast?4.09:1.758)*clamp(.37+.63*cos(yaw-target))
    pace=damp(pace,goal,8.86,dt)
    const q=close(shrine,position.x-sin(yaw)*dt*pace,position.z-cos(yaw)*dt*pace,.342)
    const p=skyway.walk(q.x,q.z,position.x,position.z)
    walk=damp(walk,gap(position,p)/(dt||1),15,dt)
    position.copy(p)
    f.speed=walk
    f.walking=yaw
    if(gap(position,choir)<3.61)f.near='bell'
    else f.near=gap(position,shrine)<3.925?'shrine':''
    if(f.near==='bell'&&(f.answer<0||f.answer>16.2))ui?.prompt?.('E','Ring the bells')
    else ui?.prompt?.()
  }
  function poseRider(t,dt,key) {
    const fwd=f.rider,off=f.state==='land',on=f.state==='board'
    let base=walk,effort=0
    if(on&&!approach.length) {
      yaw=aimed(startYaw,f.heading,range(timer,.04,.664))
      walk=damp(walk,0,11,dt)
      effort=range(timer,.08,.527)*range(timer,1.324,.822)
    } else if(off&&timer>3.375) {
      const u=range(timer,3.491,4.687)
      yaw=aimed(f.heading,homeDeck?shrine.yaw:marker[2],u)
      effort=range(timer,3.376,3.881)*range(timer,4.657,4.17)
    } else if(fwd>=1)yaw=f.heading
    bridle.exertion=effort
    bridle.busy=effort>0
    bridle.wind=wind
    bridle.beat=f.heave
    bridle.bank=f.bank
    if(fwd>.0001||off||on&&!approach.length) {
      moth.seat.getWorldPosition(spot)
      // Use the same hip pivot as the palfrey. The rider counters the
      // bank with the spine while the thighs turn with the saddle.
      const angle=aimed(yaw,root.rotation.y,fwd)
      hero.root.rotation.set(root.rotation.x*fwd,angle,root.rotation.z*fwd,'YXZ')
      offset.set(0,-1.676,-.006).applyQuaternion(hero.root.quaternion)
      spot.add(offset)
      const translate=on?range(timer,.471,1.172):off?range(timer,4.48,3.607):1
      position.copy(nearFoot).lerp(spot,translate)
      position.y=mix(nearFoot.y,spot.y,fwd)+effort*.123
      if(fwd>=1&&translate>=1)position.copy(spot)
      base=0
    } else hero.root.rotation.set(0,yaw,0,'XYZ')
    horse.phase=phase*.5
    horse.bank=-.369*f.bank
    const answering=f.answer>=0&&f.answer<3.28&&gap(position,choir)<3.7
    const prayer=answering?range(f.answer,0,.681)*range(f.answer,2.96,1.88):0
    const watching=fwd?-.32*f.bank+.122*sin(t*.76):0
    hero.pose(t,dt,base,fwd,horse,level,footsteps,watching,prayer,-.24*f.bank,
      bridle,.174*fwd+.137*sin(t*.92)*fwd+.21*prayer,0,0,fwd>.01?bridle:null)
    f.walking=yaw
    hero.root.visible=true
    contacts(fwd,bridle.busy)
  }
  function update(dt,t,key) {
    f.time=timer+=dt
    f.elapsed+=dt
    if(f.answer>=0)f.answer=min(20,f.answer+dt)
    if(f.state==='shrine')stepIsland(dt,key)
    else if(f.state==='board') {
      if(approach.length)advance(dt)
      else {
        f.rider=range(timer,.219,1.065)
        f.stage=range(timer,0,1.363)
        if(timer>=1.363)launch()
      }
    } else if(f.state==='climb')climb()
    else if(f.state==='land')land()
    else {
      f.passage+=dt
      key.lift=clamp(key.lift+touch,-1,1)
      const arrived=pilot.update(dt,key)
      center.copy(pilot.p)
      if(arrived){
        f.state='land'
        cue=timer=f.stage=walk=pace=0
        startYaw=f.heading
        raise=center.y
        homeDeck=!f.homeward
      }
    }
    f.time=timer
    f.awake=f.state==='board'?mix(boardingWake,1,range(f.elapsed,0,.844)):
      f.state==='land'?mix(1,homeDeck?.82:.47,range(timer,3.51,4.78)):
      f.state==='shrine'?.82:f.state==='roost'?.47:1
    poseMoth(t,dt)
    poseRider(t,dt,key)
    view.update(dt,key)
    if(f.state==='roost')return true
    return false
  }
  function action(code) {
    if(f.state==='shrine') {
      if(code==='KeyR'||code==='KeyT'||code==='KeyE'&&f.near==='shrine'){begin();return}
      if(code==='KeyE'&&f.near==='bell'&&(f.answer<0||f.answer>16.2)) {
        f.answer=0
        world.chime()
        play('choir',choir,1,1)
        ui?.prompt?.()
      }
      return
    }
    if(code==='KeyR'||code==='KeyT')pilot.resume(false)
    if(code==='KeyE')pilot.resume(true)
  }
  function warp(id,t) {
    wait(0,t)
    const south=id==='southflight',inAir=id==='flight'||south
    if(id!=='shrine'&&!inAir&&id!=='choir')return
    f.awake=1
    skyway.active(true)
    root.visible=true
    ui?.prompt?.()
    if(inAir) {
      pilot.start(false,south?null:458,south)
      center.copy(pilot.p)
      f.elapsed=f.southern?f.distance/14.83:30.179
      f.passage=f.southern?f.elapsed+1.181:31.36
      f.active=f.guided=true
      f.rider=fly=wind=1
      effort=f.southern?.84:.132
      cycle=.24
    } else {
      f.state='shrine'
      f.awake=.82
      f.near='bell'
      f.heading=shrine.yaw
      homeDeck=true
      f.arrival=0
      yaw=shrine.yaw
      center.copy(shrine).y+=rest
      position.set(40.917,72.56,-255.167)
    }
    const key={strength:0,x:0,z:0,lift:0}
    poseMoth(t,0)
    poseRider(t,0,key)
    view.arrive()
    view.update(0,key,true)
  }
  return Object.assign(f,{reset,begin,wait,warp,marker,action,update,close,canopy,portrait:view.portrait,
    orbit:view.orbit,zoom:view.zoom,lift(axis){touch=axis}})
}
