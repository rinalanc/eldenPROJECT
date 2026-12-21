import * as THREE from 'three'
import { vantage } from './ink/watch.js'
import { joint, vec, clamp, mix, range, damp, turn, delta } from './people/etch.js'
import { palfrey } from './people/palfrey.js'
import { traveler } from './people/traveler.js'
import { invest } from './people/votive.js'
import { pilgrim } from './people/pilgrim.js'
import { controls } from './people/input.js'
import { encounters } from './people/encounters.js'
import { ridingSchool,horseRadius,shoulder as mareFront,haunch as mareBack } from './people/riding.js'
import { journey } from './people/journey.js'
import { traces, contactShade } from './people/traces.js'
import { createFlight } from './people/flight.js'
import { createMill } from './people/mill.js'
import { createMemory } from './people/memory.js'
import { southRoad } from './people/south-road.js'
import { approachLens } from './people/pilgrimage.js'
import { alternateLens } from './people/lens.js'

const {sin,cos,atan2,hypot,PI}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)

export async function createPeople({scene,camera,renderer,world,ink,audio,ui,onLook,heroModel=null,chronicle,prefs},paint) {
  const group=joint(scene,'Wayfarers')
  const pigment=(kind,hatch=.85,scale=.89)=>ink({color:0xffffff,vertexColors:true,kind,side:THREE.DoubleSide,hatch,scale})
  const materials={
    cloth:pigment('cloth'),fur:pigment('fur',.84,.79),horse:pigment('horse'),
    hide:pigment('hide',.843,.89),hermit:pigment('hermit',.844,.89),gold:pigment('gold',.796,.81),
    hart:pigment('hart',.87,.86),ivory:pigment('ivory',.86,.91),
    bell:ink({color:0xffffff,vertexColors:true,kind:'gold',side:THREE.DoubleSide,hatch:.71,emissive:0xe69a45,emissiveIntensity:.147}),
    glint:new THREE.MeshBasicMaterial({vertexColors:true})
  }
  // The dew and the guard hairs share this finish, with distinct rigs.
  materials.glint.userData.firstRide=true
  const mare=palfrey(group,materials.horse), hero=invest(heroModel?pilgrim(group,materials.cloth,true):traveler(group,materials.cloth),ink,heroModel)
  await paint()
  const position=hero.root.position, mount=mare.root.position
  const pivot=vec(), sight=vec(), desired=vec(), previousEye=vec()
  const previousLook=new THREE.Quaternion()
  const oldPivot=vec(),oldSight=vec(),futureEye=vec(),futurePivot=vec()
  const stillEye=vec(), stillFocus=vec(), keyEye=vec(), keyFocus=vec()
  let shoulder=false, inspection=0, departing=0
  let vaultPortrait=false, vaultX=0, vaultZ=0
  let shot='', composition=0, stable=0, focusTime=0, crossing=false
  // The gallery can be installed after the valley, while the player is
  // already walking. Ask the current terrain for the placement of each foot.
  const {sites,south}=world
  const heightAt=(x,z)=>world.heightAt(x,z)
  heightAt.gripY=south?.gripY
  let t=0, paused=false, touring=false, riding=false, seat=0, yaw=0, speed=0, moving=0
  let orbit=0, pitch=.104, radius=7.9, viewAngle=0, viewPitch=.104, zoom=0, boom=7.9
  let lastStep=0, finish=0
  // Two rider studies open with the camera broadside to the road.
  // The first forward stride takes the road. Pan behind the rider as
  // she sets off, leaving steering and manual camera input in control.
  let leadOut=null
  // A snort belongs to the horse rather than to the listener. Trigger it
  // when Rowan actually dips her muzzle and allow time between breaths.
  const muzzle=vec()
  let breathAfter=0,headWasDown=false
  const attention={point:position,age:10,calling:false}
  let intro=0, manual=0, settling=false, bow=0, lean=0,look=0,tilt=0,signal=10
  const play=(id,p=position,volume=1,pitch=1)=>{
    if(id==='whistle'){signal=0;return}
    audio?.play?.(id,p,volume,pitch)
  }
  const notice=(title,sub='')=>ui?.notice?.(title,sub)
  const story=encounters({group,hero,world,play,notice,materials,ink})
  await paint()
  const saddle=ridingSchool({world,mare,position,play,camera})
  const homeGuide=journey(world,story)
  const marchGuide=south?southRoad(world,c=>{if(!south.activate(c,play))return false;approach.look();bow=.79;return true},notice):null
  let guide=homeGuide
  const track=traces(group,mare,heightAt)
  const contacts=contactShade(group,hero,mare,heightAt)
  const flight=world.skyway?createFlight({group,hero,world,ink,camera,play,ui,contacts}):null
  await paint()
  const memory=createMemory({world,materials,play})
  const mill=createMill({world,group,materials,play})
  const clearance=(a,b)=>Math.min(world.cameraDistance(a,b),flight?.canopy(a,b)??Infinity)
  const fitCamera=alternateLens(clearance)
  const approach=approachLens(south,clearance)
  const aloft=()=>flight&&flight.state!=='roost'
  let library=null
  let boarding=false,braking=false
  function takeOver() {
    approach.cancel()
    if(mill.active)mill.close()
    shoulder=false
    intro=10
    manual=3
    touring=false
    settling=false
    focusTime=0
    crossing=false
  }
  const input=controls(renderer?.domElement,action,(x,y)=>{
    if(x||y)onLook?.()
    if(library?.active)return library.drag(x,y)
    if(memory.open)return memory.orbit(x,y)
    if(aloft())return flight.orbit(x,y)
    if(inspection>.01)departing=1.318
    takeOver()
    leadOut=null
    viewAngle-=x*.0047
    viewPitch=clamp(viewPitch-y*.0038,-1.13,.88)
  },d=>{
    if(library?.active)return library.wheel(d)
    if(memory.open)return memory.zoomBy(d)
    if(aloft())return flight.zoom(d)
    takeOver()
    zoom=clamp(zoom+d,-4.7,5.4)
  },()=>flight?.active,()=>memory.open,ui)
  function place(p,x,z) {
    p.set(x,heightAt(x,z),z)
  }
  function move(p,x,z,r) {
    if(!riding&&!touring&&dist(p,mount)<2.11) {
      // Rowan occupies a capsule across her shoulder and haunch, even
      // while the rider is on foot and approaching from behind.
      const a=mare.root.rotation.y,dx=sin(a),dz=cos(a)
      const along=clamp((x-mount.x)*dx+(z-mount.z)*dz,mareFront,mareBack)
      const vx=x-mount.x-along*dx,vz=z-mount.z-along*dz
      const gap=hypot(vx,vz),radius=horseRadius
      if(gap<radius&&gap>.001) {
        x+=vx*(radius/gap-1)
        z+=vz*(radius/gap-1)
      }
    }
    if(flight&&!touring&&dist(p,sites.roost)<4.83) {
      const next=flight.close(sites.roost,x,z,r)
      x=next.x;z=next.z
    }
    if(!touring&&mill.age>=17) {
      const side=mill.clearFeet(p,x,z,r)
      if(side){x=side.x;z=side.z}
    }
    const q=world.resolveMove(x,z,p.x,p.z,r)
    const d=dist(p,q)
    place(p,q.x,q.z)
    return d
  }
  let arrival, skyline=0
  function followRoad(destination,fullCircuit=false){
    guide=marchGuide
    const ok=guide?.start(position,yaw,riding,destination,fullCircuit)
    if(!ok){
      notice('The path is narrow','Return to the road to pick up the trail.')
      touring=false
      return false
    }
    leadOut=null;intro=10;focusTime=0;settling=false;manual=zoom=0
    touring=true
    return true
  }
  function warp(id='start',softLanding=false) {
    const longRoad=id==='southride'&&south
    if(longRoad)id='gate'
    guide=homeGuide
    arrival={id,sky:vantage(id)}
    south?.reset()
    approach.reset()
    audio?.warp?.(id)
    headWasDown=false
    breathAfter=t+1.2
    skyline=0
    if(aloft())memory.reset(flight.active?flight.root.position:position,true)
    else memory.reset(position)
    boarding=braking=false
    flight?.reset(softLanding)
    shoulder=false
    inspection=departing=0
    input.clear()
    track.clear()
    const presets={
      // x, z, heading, mounted, camera azimuth, camera elevation, distance
      start:[0,0,0,false,0,.118,8.61],
      traveller:[0,0,0,false,0,.061,6.98],
      rowan:[0,-215,0,true,0,.133,8.6],
      horse:[0,-7,.05,true,.89,-.047,6.83],
      wizard:[.47,-54.21,.79,false,0,-.065,4.31],
      bridge:[2.169,-70.53,1.109,true,0,.23,8.3],
      lookout:[0,-114,0,true,.031,.147,8.3],
      lake:[38.53,-132,-PI/2,false,-PI/2,-.056,4.55],
      hart:[33.52,-146.01,2.98,true,2.962,.034,8.19],
      hart2:[15.68,-134.8,-1.319,true,-1.319,.068,7.76],
      hermit:[64.43,-129.83,-.624,false,-1.83,-.070,4.68],
      cave:[58,-147,0,true,.04,.05,7.8],
      vault:[62,-163,-PI/2,false,-PI/2,-.07,4.9],
      raven:[sites.raven?.x??-5.3,sites.raven?.z??-152,-.09,true,-.09,.185,9.21],
      raven2:[world.sampleRoute(world.route(4,-168).progress).x,-168,.07,true,-.401,.259,10.53],
      rampart:[-36,-206.3,-.76,false,-.805,.014,6.82],
      mill:[-59.12,-115.86,-PI*.5,false,-1.291,-.012,3.72],
      armillary:[-27.802,-140.902,-.848,false,-.321,.046,4.17],
      garden:[26.4,-237.3,-.397,false,-.492,.01,5.77],
      nave:[.137,-244,.021,false,-.071,.192,5.41],
      vesper:[1.28,-251.34,.204,false,.277,.323,4.74],
      capital:[0,-215,0,true,.23,.156,8.6],
      cathedral:[0,-227,0,false,.02,.172,6.9]
    }
    if(south){
      presets.gate=[0,8.8,PI,true,PI,.313,10.25]
      presets.south=[0,61,PI,true,PI,-.074,8.84]
      for(const c of south.courts)presets[c.id]=[c.x,c.z-28,PI,true,PI,c.pitch,8.5]
    }
    presets.valley=[7.82,-118.61,-.4614,false,-.4614,.1395,6.44]
    if(flight)for(const key of ['glasswing','shrine','flight','choir','southflight'])presets[key]=flight.marker
    const [x,z,h,mounted,a,p,r]=library?.warp(id,t)||presets[id]||presets.start
    place(position,x,z)
    mill.reset(position)
    saddle.reset(mounted,h)
    riding=mounted
    seat=mounted?1:0
    touring=id==='tour'
    intro=(prefs?.motion||presets[id]&&id!=='start')?10:0
    yaw=h
    if(touring)guide.start(position,yaw,riding)
    if(longRoad)followRoad(null,true)
    const beside=id==='horse'||id==='capital'
    viewAngle=orbit=beside&&prefs.motion?0:a
    leadOut=beside&&!prefs.motion?{angle:a,elapsed:0}:null
    viewPitch=pitch=p
    radius=boom=r
    zoom=speed=moving=manual=bow=lean=stable=focusTime=look=tilt=0
    signal=10
    settling=intro>4
    shot=id
    vaultPortrait=shot==='vault'&&story.state.key&&!story.state.open
    vaultX=vaultZ=0
    crossing=false
    story.view(id)
    south?.tick(position,0)
    composition=settling?1:0
    pivot.copy(position)
    pivot.y+=seat?.82+2.35:2.35
    pose(0)
    frame(0,true)
    if(flight) {
      flight.warp(id,t)
      if(flight.active)south?.tick(flight.root.position,0)
      if(aloft()||library?.active)mare.root.visible=false
    }
  }
  function board(extended=false) {
    takeOver()
    boarding=false
    input.clear()
    story.view('glasswing')
    hero.root.visible=true
    mare.root.visible=false
    speed=moving=0
    flight.begin(extended)
  }
  function action(key,shift=false) {
    if(paused) return
    leadOut=null
    if(library?.active){
      if(key==='KeyE'||key==='KeyR'||key==='KeyT')input.clear()
      return library.action(key)
    }
    if(flight&&key==='KeyG') {
      const leaving=aloft()
      warp('glasswing')
      if(!leaving)board(shift)
      return
    }
    if(aloft()) {
      if(flight.active&&(key==='KeyE'||key==='KeyR'||key==='KeyT')) {
        input.clear()
        flight.lift(0)
      }
      return flight.action(key)
    }
    if(mill.active) {
      mill.close()
      if(key==='KeyE')return
    }
    if(key==='KeyE'&&position.z>15&&south&&!saddle.busy&&!saddle.calling) {
      const site=south.current(position)
      if(site&&south.activate(site,play)){
        takeOver()
        input.clear()
        approach.look()
        viewAngle+=delta(viewAngle,atan2(position.x-site.x,position.z-site.z-9))
        manual=0
        bow=1
        ui?.prompt?.()
        return
      }
    }
    if(key==='KeyE'&&mill.available(position)&&!saddle.busy&&!saddle.calling) {
      const hold=shot==='mill'&&settling
      takeOver()
      settling=hold
      input.clear()
      speed=moving=0
      mill.begin(position,yaw,riding,mount)
      return
    }
    if(memory.open) {
      memory.close()
      if(key==='KeyE')return
    }
    if(key==='KeyE'&&memory.available(position)&&!saddle.busy&&!saddle.calling) {
      const hold=shot==='armillary'&&settling
      takeOver()
      settling=hold
      input.clear()
      speed=moving=0
      memory.begin(position,yaw,riding,mount)
      return
    }
    if(key==='KeyE'&&flight?.near==='roost'&&!saddle.busy) {
      if(riding){takeOver();saddle.request(yaw);boarding=true}
      else board()
      return
    }
    boarding=false
    if(key==='KeyR'||key==='KeyT') {
      crossing=shoulder=false
      if(vaultPortrait&&shot==='vault'&&composition>.01)departing=1.33
      if(touring) takeOver()
      else if(marchGuide&&position.z>7.9)followRoad()
      else {
        touring=true
        settling=false
        intro=10
        focusTime=0
        manual=zoom=0
        guide=homeGuide
        guide.start(position,yaw,riding)
      }
      return
    }
    takeOver()
    if(key==='KeyF') {
      if(riding&&speed>.38)braking=true
      else saddle.request(yaw)
    }
    if(key==='KeyE') {
      const event=story.interact(undefined,!riding&&!saddle.busy)
      if(event)chronicle?.action(event)
      shoulder=event==='lake'&&!riding&&!saddle.busy&&Math.abs(delta(yaw,-PI*.5))<1.14&&position.x<41.32
      if(event==='vault') {
        vaultX=position.x-62
        vaultZ=position.z+163
        vaultPortrait=story.gesture.unlock==='foot'&&vaultX<.922&&Math.abs(vaultZ)<1.122
      }
      const approach=event==='bridge'&&Math.abs(position.z+71)<4.57
      if(approach||['hermit','lake','wizard','cathedral','vault','treasury','hart'].includes(event)) {
        const portrait=event==='hart'&&position.x<27.2?'hart2':event
        if(shot!==portrait)composition=0
        shot=portrait
        settling=true
        focusTime=event==='vault'&&story.gesture.unlock==='foot'?3.24:event==='hart'?8.71:event==='cathedral'?15.72:event==='hermit'?5.48:event==='lake'?3.25:
          event==='vault'?2.77:event==='treasury'?3.618:4.57
      } else bow=1
    }
  }
  function drive(dt) {
    const key=input.read()
    if(key.strength>.08) {
      approach.cancel()
      if(memory.open)memory.close()
      if(mill.active)mill.close()
      shoulder=false
      touring=false
      // From the near bank the straight path leads under the hart. Keep
      // the bells in view for the crossing unless the rider turns away.
      const straight=key.z>.15&&Math.abs(key.x)<.2&&cos(orbit)<-.94
      const atBank=shot==='hart'&&settling&&composition>.95&&position.x>30.65&&
        position.x<34.03&&position.z<-141.51&&position.z>-149.2
      crossing=straight&&(crossing||atBank)&&position.z<-131.46
      if(crossing&&position.z>-140.4)viewAngle=turn(viewAngle,PI-.012,2.93,dt)
      settling=crossing
      focusTime=0
      intro=10
    }
    if(mill.active&&mill.stance&&mill.age<.406) {
      const a=mill.stance,k=range(mill.age+dt,0,.406)
      const dist=move(position,mix(a.x,a.goalX,k),mix(a.z,a.goalZ,k),.34)
      yaw=a.yaw+a.arc*k
      moving=damp(moving,dt?dist/dt:0,24,dt)
      saddle.follow(dt,yaw,moving)
      return
    }
    if(memory.open&&memory.stance&&memory.age<.305) {
      const a=memory.stance,k=range(memory.age+dt,0,.305)
      const dist=move(position,mix(a.x,a.goalX,k),mix(a.z,a.goalZ,k),.34)
      yaw=a.yaw+a.arc*k
      moving=damp(moving,dt?dist/dt:0,24,dt)
      saddle.follow(dt,yaw,moving)
      return
    }
    if(saddle.busy) {
      speed=0
      moving=damp(moving,0,12,dt)
      yaw=saddle.transition(dt)
      riding=saddle.riding
      seat=saddle.seat
      return
    }
    let strength=key.strength, target=yaw
    let guideSpeed=0
    if(strength>.08)target=orbit+atan2(-key.x,key.z)
    if(leadOut) {
      if(touring||!riding||Math.abs(key.x)>.065||key.z<-.025)leadOut=null
      else if(key.z>.08||leadOut.elapsed>0) {
        leadOut.elapsed+=dt
        viewAngle=leadOut.angle*range(leadOut.elapsed,.99,0)
        if(strength>.08)target=atan2(-key.x,key.z)
        if(leadOut.elapsed>1.291)leadOut=null
      }
    }
    // At the bridge portrait Rowan stands broadside on the right bank.
    // A straight departure bends the first stride around the parapet.
    // A turn of the reins or the camera leaves that small arc at once.
    if(shot==='bridge'&&key.z>.1&&Math.abs(target)<.14&&position.z< -69.18&&position.z> -72.68){
      const enter=range(position.x,.781,2.31)*range(position.x,3.091,2.496)
      target+=1.036*enter*range(position.z,-72.68,-71.451)*range(Math.abs(target),.14,.055)
    }
    if(touring&&intro>1.396) {
      const cue=guide.steer(dt,position,yaw,moving,saddle)
      target=cue.target
      guideSpeed=cue.speed
      if(cue.call)saddle.request(yaw)
      if(cue.ended){
        touring=false
        if(cue.seal) {
          // Keep the cathedral portal still for the return from the eclipse.
          settling=true
          focusTime=12.7
        }
      }
    }
    const oldYaw=yaw
    if(braking){strength=0;target=yaw}
    yaw=turn(yaw,target,riding?5.2:11,dt)
    if(!touring||guide===marchGuide){
      // Turn around the weight-bearing foot. Abrupt stick reversals
      // should give the other boot time to lift before the hips swing.
      const arc=(riding?mix(3.24,1.38,range(speed,1,9)):mix(8.8,5.7,range(speed,1.1,4.55)))*dt
      yaw=oldYaw+clamp(yaw-oldYaw,-arc,arc)
    }
    lean=damp(lean,clamp((yaw-oldYaw)/(dt+.001)*.21,-1,1),6,dt)
    // A partial thumb drag passes through each gait in sequence.
    const ride=key.fast?9.1:key.canter?6.3:key.trot?3.5:key.touch?9.1:1.65
    const max=riding?ride:(key.fast?4.27:1.58)
    const want=(touring?guideSpeed:strength*max)*clamp(.24+.76*cos(target-yaw))
    if(riding&&(!touring||guide===marchGuide)){
      const change=damp(speed,want,8,dt)-speed
      speed+=clamp(change,-dt*11.4,dt*(speed<2.2?5.6:6.8))
    }else if(touring||riding)speed=damp(speed,want,riding?4.1:8.4,dt)
    else {
      // Give the first step enough time to push the body into a run.
      // Brake more firmly than we accelerate. The final fraction of a
      // step follows an exponential tail for gentle thumbstick changes.
      const gap=want-speed,rate=8.8,limit=gap>0?7.6:12
      const lead=clamp((Math.abs(gap)-limit/rate)/limit,0,dt)
      speed=damp(speed+Math.sign(gap)*limit*lead,want,rate,dt-lead)
    }
    if(speed<.015) speed=0
    const d=move(position,position.x-sin(yaw)*dt*speed,position.z-cos(yaw)*dt*speed,riding?.64:.34)
    moving=damp(moving,dt?d/dt:0,15,dt)
    saddle.follow(dt,yaw,moving)
    if(braking&&speed<.2){braking=false;saddle.request(yaw)}
    if(crossing&&position.z>-131.46)crossing=settling=false
  }
  function pose(dt) {
    story.update(t,dt,touring&&guide.stop==='lake')
    // Look at the speaker, arch or proffered key while passing. Only the
    // neck and a little of the spine follow, leaving the mount on course.
    const event=story.current()
    let target=event?.site
    let height=({wizard:1.2,bridge:0,lake:1.91,hermit:2.21,vault:1.4,treasury:2.7,cathedral:6})[event?.id]??0
    if(memory.open) {target=sites.armillary;height=world.armillary.center.y-target.y+.72}
    if(mill.active&&mill.lever&&mill.age<3.17){target=mill.gesture.grip;height=.225}
    if(!target&&south&&position.z>102) {
      const b=south.zone(position.x,position.z)
      if(b.d<49) {target=b;height=15}
    }
    if(!target&&dist(position,sites.spider)<23)target=sites.spider
    if(!target&&dist(position,sites.hart)<11.83)target=story.hart.eyes
    if(!target&&dist(position,sites.lookout)<12) {target=sites.cathedral;height=22}
    if(!target&&saddle.calling){target=mount;height=1.63}
    let neck=0,lift=0
    if(target) {
      const angle=delta(yaw,atan2(position.x-target.x,position.z-target.z))
      const reach=range(Math.abs(angle),2.39,1.29)
      neck=clamp(angle,-1.434,1.434)*reach
      lift=clamp(atan2(target.y+height-position.y-1.59-.695*seat,Math.max(.1,dist(position,target))),-.38,.44)*reach
    }
    // The call starts at the lips, after the forearm has swung up.
    if(signal<.288&&signal+dt>=.288)audio?.play?.('whistle',position,.94,1)
    signal+=dt
    const whistle=range(signal,.015,.341)*(1-range(signal,.834,1.191))
    look=damp(look,neck*(1-whistle),6.5,dt)
    tilt=damp(tilt,lift*(1-whistle)+whistle*.08,5.1,dt)
    attention.age=Math.max(0,signal-.289)
    attention.calling=saddle.calling&&signal>.29
    const h=mare.pose(t,dt,saddle.pace,seat,heightAt,(s,f,x,z,leg)=>{
      const energy=range(saddle.pace,0,9.1)
      const strength=(f?.66:.54)+.24*energy
      play('hoof',leg.contact,strength*(leg.reset?.42:1),.98+s*.038+.018*sin(t*4)-.079*energy)
      if(f&&seat>.3)play('leather',mount,.53+.29*energy,.93+s*.061+.14*energy)
      track.step(true,x,z,leg.yaw,saddle.pace)
    },attention)
    if(dt>0 && mare.root.visible && saddle.pace<.17 && !saddle.busy && dist(mount,position)<13){
      mare.head.localToWorld(muzzle.set(0,-.343,-.313))
      const clearance=muzzle.y-heightAt(muzzle.x,muzzle.z)
      if(!headWasDown && clearance<.93){
        if(t>=breathAfter){
          play('exhale',muzzle,.59+.105*seat,.957+.06*sin(t*.71))
          breathAfter=t+7.4
        }
        headWasDown=true
      } else if(clearance>1.1) headWasDown=false
    }else headWasDown=false
    hero.root.rotation.y=yaw
    const duck=seat*range(Math.abs(position.z-sites.hart.z),3.91,1.41)*range(position.x,32.91,33.61)*range(position.x,37.01,35.9)
    const dial=memory.age>=0&&memory.age<3.17
    const sluice=mill.age>=0&&mill.age<3.17
    const chime=(sluice?mill.age:memory.age)-.49
    const ring=(dial&&!memory.crank||sluice&&!mill.lever)&&chime>0?-1.08*Math.exp(-3.88*chime)*sin(26.37*chime):story.ring
    // Taking the controls cuts the prologue immediately. The shoulders
    // and trailing sleeve carry on for a fraction of a stride.
    if(!dt||intro<1.43){
      lastStep=1-range(intro,.18,1.43)
      finish=lastStep>.017?.253:0
    } else finish=Math.max(0,finish-dt)
    const arrival=intro<1.43?lastStep:lastStep*range(finish,0,.253)
    hero.pose(t,dt,moving,seat,h,heightAt,(s,x,z,heading,weight=.66)=>{
      if(library?.active){library.step(s);return}
      play('footstep',vec(x,heightAt(x,z),z),weight,1+.061*s)
      track.step(false,x,z,heading,moving)
    },look,Math.max(bow,story.bow,duck*1.21),lean,saddle,mix(tilt,-.156,duck),whistle,ring,library?.active?library.gesture:dial?memory.gesture:sluice?mill.gesture:story.gesture,arrival)
    mare.gather(hero.palms,seat,lean)
    story.attachments(t)
  }
  function frame(dt,snap=false) {
    previousEye.copy(camera.position)
    oldPivot.copy(pivot)
    oldSight.copy(sight)
    let leaveLake=false
    // Keep the far rim of the eye above the traveller on the valley road.
    // A drag, a look away, a cut or a guided shot takes priority.
    const dome=arrival.sky, depth=-position.z
    const bearing=atan2(position.x-dome.x,position.z-dome.z)
    const sightline=range(depth,92,109)*(1-range(depth,146,169))*
      (1-range(Math.abs(position.x),15,30))*(1-range(Math.abs(delta(viewAngle,bearing)),.29,.778))
    const envelope=!prefs.motion&&!touring&&manual<=0&&!settling?sightline:0
    skyline=damp(skyline,envelope,5.72,dt)
    if(prefs.motion)intro=Math.max(intro,4.2)
    const start=intro<4.2, q=range(intro,0,4.2)
    if(start) {
      // The first push-in must stay on the road axis. Calling Rowan cancels
      // this shot at any instant and the camera bearing then steers the horse.
      viewAngle=0
      viewPitch=.118-.052*q+.031*(1-q)
      radius=8.61-1.62*q
    } else if(touring) {
      const cue=guide.camera(position,yaw)
      stable=damp(stable,cue.stable,4.6,dt)
      radius=damp(radius,cue.radius,3.2,dt)
      viewAngle+=clamp(delta(viewAngle,cue.angle)*(1-Math.exp(-3.06*dt)),-1.57*dt,1.57*dt)
      viewPitch=damp(viewPitch,cue.pitch,3.74,dt)
      if(cue.place) {
        shot=cue.place
        composition=cue.blend
      } else if(shot==='lake')leaveLake=true
      else if(shot!=='hart'&&shot!=='hart2')composition=damp(composition,0,4.7,dt)
    } else if(!settling) {
      stable=damp(stable,0,4.6,dt)
      radius=damp(radius,6.99+1.11*seat,3,dt)
      if(manual<=0) {
        const span=hypot(position.x-dome.x,position.z-dome.z)
        const angle=atan2(dome.y-position.y-1.55+dome.r*1.2,span+boom)
        const high=clamp(angle-.427,.132,.256)
        let aim=mix(-.051+.048*seat,high,sightline), rate=1.7+4.19*sightline
        if(position.z>8&&south) {
          const x=position.x,z=position.z
          const slope=clamp((heightAt(x-sin(orbit)*8,z-cos(orbit)*8)-position.y)/8,-.28,.28)
          const near=south.zone(x,z), ahead=range(Math.abs(delta(orbit,atan2(x-near.x,z-near.z))),1.32,.36)
          const k=range(near.d,74,34)*range(near.d,4,14)*ahead
          const rise=south.sites[near.id].pitch+.127*range(near.d,33,12)
          const base=-.062+seat*.039+.53*slope+.118*range(z,10,23)*range(z,53,34)
          aim=mix(aim,mix(base,rise,k),range(z,8,18))
          rate=2.96
        }
        viewPitch=damp(viewPitch,aim,prefs.motion?Math.min(rate,1.25):rate,dt)
      }
    }
    if(!shoulder&&inspection>.01&&departing<=0)departing=.94
    if(vaultPortrait&&shot==='vault'&&!settling&&manual>2.31&&composition>.01&&departing<=0)departing=1.47
    if(departing>0&&!snap) {
      // A long drag can put the chase camera on the opposite bank in
      // one frame. Continue around the traveler until the arm is clear.
      const limit=dt*(vaultPortrait&&shot==='vault'
        ?1.423+1.714*range(composition,.591,.014)
        :1.831+1.556*range(inspection,.35,.03))
      orbit+=clamp(delta(orbit,viewAngle)*(1-Math.exp(-15*dt)),-limit,limit)
      pitch+=clamp((viewPitch-pitch)*(1-Math.exp(-14*dt)),-limit*.5,limit*.5)
      departing-=dt
    } else {
      const looking=input.looking&&manual>0&&!touring
      orbit=snap?viewAngle:turn(orbit,viewAngle,looking?32:15,dt)
      pitch=snap?viewPitch:damp(pitch,viewPitch,looking?30:14,dt)
    }
    const near=1-range(boom,2.5,7.34)
    const aim=2.35-.49*q+.63*seat-.334*stable-(.548+.203*seat)*near+.277*(1-q)
    if(snap) pivot.copy(position).y+=aim
    else {
      // Leave the pupil clear of the traveller's hood and raised lantern
      // on the ridge. Moving sideways carries the rider across the frame.
      const dx=position.x-(dome.x>60?7.82:0)
      const margin=skyline*range(boom,1.91,4.2)*(1-.4*range(camera.aspect,1.,.49))
      const shift=margin*(dome.x>60?.83-.33*clamp(dx*.25,-1,1):.31-.68*clamp(dx*.156,-1,1))
      pivot.x=damp(pivot.x,position.x+cos(orbit)*shift,12,dt)
      pivot.z=damp(pivot.z,position.z-sin(orbit)*shift,12,dt)
      pivot.y=damp(pivot.y,position.y+aim,6.2,dt)
    }
    const len=Math.max(2.1,radius+zoom)
    sight.set(sin(orbit)*cos(pitch),-sin(pitch),cos(orbit)*cos(pitch))
    desired.copy(pivot).addScaledVector(sight,len)
    const safe=Math.min(len,clearance(pivot,desired))
    // A moving camera cannot wait until its final ray strikes a tree. Sweep
    // a small fan along the pivot and orbit velocities and shorten the arm
    // in advance. The current ray remains a hard stop next to a wall.
    let ahead=safe
    if(!snap&&dt>.0001) {
      oldPivot.subVectors(pivot,oldPivot).multiplyScalar(1/dt)
      oldSight.subVectors(sight,oldSight).multiplyScalar(1/dt)
      if(oldPivot.lengthSq()+oldSight.lengthSq()>.1) {
        for(const s of departing>0?[.034,.071,.105,.144,.188,.236,.279,.332,.387]:[.067,.148,.234]) {
          futurePivot.copy(pivot).addScaledVector(oldPivot,s)
          futureEye.copy(sight).addScaledVector(oldSight,s).normalize().multiplyScalar(len).add(futurePivot)
          ahead=Math.min(ahead,clearance(futurePivot,futureEye))
        }
      }
    }
    boom=snap?safe:Math.min(safe,damp(boom,ahead,ahead<boom?9.82:4.4,dt))
    camera.position.copy(pivot).addScaledVector(sight,boom)
    desired.copy(pivot)
    fitCamera(camera.position,desired,position,seat,orbit,pitch,dt,snap,!touring&&!settling)
    const glade=shot==='hart'||shot==='hart2', lift=1-story.hart.drink
    const narrow=range(camera.aspect,1.514,.574)
    const page=range(camera.aspect,1.274,.764)
    const verticalPage=range(camera.aspect,.749,.51)
    const phone=range(camera.aspect,.665,.448)
    const unlock=shot==='vault'&&story.gesture.unlock==='foot'
    const keyTime=unlock?story.gesture.age:0
    if(!settling&&composition<.01)vaultPortrait=false
    const crown=shot==='vault'&&vaultPortrait
    const open=range(keyTime,1.541,2.983)
    const chase=range(keyTime,.482,1.371)
    const after=story.hart.passage
    const splash=range(after,0,1.61)*(1-range(after,4.31,6))
    const study=shot==='traveller'||shot==='rowan'
    if(!settling&&study)composition=Math.max(0,composition-dt*(manual>2.29?.771:.517))
    else if(!settling&&crown)composition=Math.max(0,composition-dt*(manual>2.29?1.88:.769))
    else if(!settling&&glade)composition=Math.max(0,composition-dt*(manual>2.29?1.37:.916))
    else if(!settling&&(!touring||guide.progress<.005)) {
      if(shot==='lake')leaveLake=true
      else composition=damp(composition,0,3.13,dt)
    }
    // The lake portrait looks back from the far side of the hero. Leave
    // it along the shoulder in an eased arc before resuming the chase.
    // On foot the key comes to rest in the right glove. Briefly follow
    // it to its place on the basket before giving the whole road back.
    if(shoulder) {
      const age=story.gesture.age
      const stow=range(age,4.92,6.03)
      hero.root.localToWorld(keyEye.set(1.343-.684*stow,1.706-.337*stow,1.352+.297*stow))
      const follow=(.112*page+.134*verticalPage)*range(age,4.74,5.28)*(1-range(age,5.63,6.08))
      hero.root.localToWorld(keyFocus.set(.222-.148*stow+follow,1.55-.276*stow,.148*stow))
      if(age>=7.74||world.cameraDistance(keyFocus,keyEye)<keyFocus.distanceTo(keyEye)-.04)shoulder=false
      else inspection=range(age,2.421,3.225)*(1-range(age,6.17,7.712))
    }
    if(!shoulder&&inspection>0)inspection=Math.max(0,inspection-dt*(.614+7.92*inspection*(1-inspection)))
    if(inspection>0) {
      camera.position.lerp(keyEye,inspection)
      desired.lerp(keyFocus,inspection)
    }
    if(leaveLake)composition=Math.max(0,composition-dt*(manual>2.29?1.483:1.052+.306*inspection))
    const blend=glade||leaveLake||crown||study?range(composition,0,1):composition
    const sitter=camera.userData?.sitter
    if(sitter)sitter.x=0
    if(study&&composition>.001) {
      // Do not interpolate a front view through either character. Swing
      // around the near shoulder and hand back to the live collision arm.
      const horse=shot==='rowan'
      const arc=range(composition,horse?.073:.139,1)
      // Stay close while passing the trunks, then extend smoothly
      // along the clear trail. The lead traveller never fills the lens.
      const close=range(composition,0,horse?.895:.59)
      const a=orbit-arc*(horse?2.147+.246*narrow:2.797+.016*narrow)
      const d=mix(dist(camera.position,position),horse?4.057+.693*narrow:1.548+.174*narrow,close)
      stillFocus.copy(position)
      stillFocus.y+=horse?1.354:1.514-.069*narrow
      stillFocus.x+=horse?-.085:.013
      stillFocus.z-=horse?.433:.024
      desired.lerp(stillFocus,close)
      stillEye.set(position.x+sin(a)*d,mix(camera.position.y,position.y+(horse?1.334:1.51),close),position.z+cos(a)*d)
      const gap=desired.distanceTo(stillEye)
      const room=clearance(desired,stillEye)
      if(room<gap&&gap>.01)stillEye.lerp(desired,1-room/gap)
      camera.position.copy(stillEye)
      sitter?.set(range(composition,.28,.93)*(horse?.71:.942),Math.max(d,.461))
    } else if(composition>.001) {
      if(flight&&shot==='glasswing') {
        flight.portrait(stillEye,stillFocus)
      } else if(shot==='bridge') {
        stillEye.set(.09+.45*page,5.59+.49*page,-60.5+1.415*page)
        stillFocus.set(.038+.123*page,11.297+.394*page,-86)
      } else if(shot==='wizard') {
        stillEye.set(-1.526+.135*page,5.193+.034*page,-52.554+.153*page)
        stillFocus.set(-1.717+.036*page,5.081+.037*page,-56)
      } else if(shot==='lake') {
        stillEye.set(40.28,.002,-132.01)
        stillFocus.set(44,-.954,-132.05)
      } else if(shot==='hart') {
        const arc=Math.sin(PI*lift)
        stillEye.set(20.43-.79*lift,1.866-.88*lift+.548*splash,-153.98-.271*lift)
        stillFocus.set(32.84-.96*lift,1.281+2.529*lift+.315*arc-.357*splash,-139.13-.35*lift)
        // Let the horse share the narrow page with the spread of the rack.
        stillEye.x+=.79*narrow
        stillEye.y+=.487*narrow
        stillEye.z-=1.068*narrow
        stillFocus.x+=1.261*narrow
        stillFocus.z-=.532*narrow
      } else if(shot==='hart2') {
        stillEye.set(16.84-1.49*lift,.671-.34*lift,-135.38+.32*lift)
        stillFocus.set(31.89,1.23+2.63*lift+.40*sin(lift*PI),-139.02)
      } else if(shot==='hermit') {
        stillEye.set(60.271-.448*page,.177+.02*page,-132.62)
        stillFocus.set(66,.42-.041*page,-131.926+.276*page-.253*verticalPage)
      } else if(crown) {
        // The creel, the hand, the lock and the reveal all share one
        // screen direction. Ease over the right shoulder with the key.
        const palm=range(keyTime,.017,.712)
        const heading=range(keyTime,.347,1.256)
        stillEye.set(60.192+.958*palm+2.234*chase+.516*open,
          -.321-.121*palm+.288*chase-.388*open,
          -161.445+.114*palm-.509*chase-.949*open)
        stillEye.x+=vaultX*(1-chase)-narrow*(.316+.287*chase)
        stillEye.z+=vaultZ*(1-chase)*.819
        stillFocus.set(62.79+1.645*heading+6.194*open+vaultX*(1-heading),
          -.528+.325*heading+.701*open,
          -162.964-.077*heading+.029*open+(vaultZ*.655-.146*verticalPage)*(1-heading))
      } else if(shot==='vault') {
        stillEye.set(57.16,.201,-164.32)
        stillFocus.set(64.95,.02,-162.68)
      } else if(shot==='treasury') {
        stillEye.set(66.994,.496,-161.459)
        stillFocus.set(74.891,.709,-162.962)
      } else if(shot==='cave') {
        stillEye.set(57.56-.39*page,-.48+.218*page,-141.45+.04*page)
        stillFocus.set(59.14-.04*page,-.22-.077*page,-154.7)
      } else if(shot==='raven') {
        stillEye.set(-2.612-2.631*page,-.081+.22*page,-141.329-.893*page)
        stillFocus.set(-1.387-.34*page,14.282-.65*page,-196)
      } else if(shot==='raven2') {
        stillEye.set(-12.82,5.41,-166.38)
        stillFocus.set(-4.088*page-.527*verticalPage,16.822-1.371*page-.353*verticalPage,-196.56)
      } else if(shot==='rampart') {
        // The old perch went through a roof. Stand between the merlons,
        // so the traveller, the rose window and the Eye fit the same plate.
        stillEye.set(-35.61-.23*page,19.395+.08*page,-202.995+.659*page)
        stillFocus.set(-31.25-1.42*page,25.1-.3*page,-217)
      } else if(shot==='mill') {
        stillEye.set(-60.57+.26*page,2.85+.13*page,-119.76-.074*page)
        stillFocus.set(-57.72-.29*page,3.016,-113.155)
      } else if(shot==='armillary') {
        stillEye.set(-28.08+.236*page,2.248,-137.37+.287*page)
        stillFocus.set(-26.131-.423*page-.092*phone,3.768-.315*page,-142.28)
      } else if(shot==='garden') {
        stillEye.set(23,12.31,-232.6)
        stillFocus.set(29.2,12.34,-244.1)
      } else if(shot==='vesper') {
        stillEye.set(1.73,12.51,-252.82)
        stillFocus.set(0,14.51,-258.45)
      } else if(shot==='nave') {
        stillEye.set(-1.29,12.02,-239.95)
        stillFocus.set(0,15.62,-258.45)
      } else if(shot==='valley') {
        stillEye.set(7.995,8.163-.583*page,-118.976)
        stillFocus.set(12.496-.04*page,9.09-.104*page,-127.89)
      } else if(shot==='lookout') {
        stillEye.set(1.831+.349*page,6.542+1.188*page,-105.491+2.951*page)
        stillFocus.set(-1.006,10.109+.943*page,-127.94)
      } else if(shot==='cathedral') {
        stillEye.set(2.12,10.478,-218.733)
        stillFocus.set(-1.96,14.612,-240.543)
      } else {
        stillEye.copy(camera.position)
        stillFocus.copy(desired)
      }
      camera.position.lerp(stillEye,blend)
      desired.lerp(stillFocus,blend)
      if(crown)camera.position.z+=1.401*chase*sin(PI*blend)
      if(shot==='lake')camera.position.z+=(2.727-1.61*inspection)*sin(PI*blend)
    }
    if(departing>0&&!snap&&dt>0) {
      const jump=previousEye.distanceTo(camera.position)
      if(jump>23.1*dt) {
        previousEye.lerp(camera.position,23.1*dt/jump)
        if(dist(previousEye,position)>.86&&world.cameraDistance(pivot,previousEye)>=pivot.distanceTo(previousEye)) {
          camera.position.copy(previousEye)
        }
      }
    }
    const courtLens=approach.compose(camera,desired,position,seat,orbit,pitch,dt,snap,manual,zoom)
    if(!snap&&position.z>15&&dt>0) {
      // The retreating lens crosses the branches behind a shrine at an
      // oblique angle. Preserve the viewing axis while moving the eye
      // along the collision-free part of the chord.
      const jump=previousEye.distanceTo(camera.position)
      const limit=dt*(manual>0?37:20.8)
      if(jump>limit) {
        previousEye.lerp(camera.position,limit/jump)
        if(dist(previousEye,position)>1.36&&clearance(pivot,previousEye)>=pivot.distanceTo(previousEye)-.002) {
          desired.sub(camera.position).add(previousEye)
          camera.position.copy(previousEye)
        }
      }
    }
    mill.liftCamera(camera.position)
    track.update(t,dt,position,camera.position)
    previousLook.copy(camera.quaternion)
    camera.lookAt(desired)
    // The last part of a very fast drag can shorten the lens arm beside
    // the arch. Ease the last few degrees as the arm begins to extend.
    if((departing>0||position.z>15)&&!snap&&dt>0) {
      const arc=previousLook.angleTo(camera.quaternion)
      const turn=(position.z>15&&manual<=0?2.19:6.29)*dt
      if(arc>turn)camera.quaternion.slerp(previousLook,1-turn/arc)
    }
    // The distant bell can turn the mill without a hand on the lever.
    // During the mechanical close-up only, keep Rowan clear of the lens.
    const insert=mill.age>=.486&&mill.age<2.27&&(mill.active||mill.cancel>=0&&mill.cancel<.254)
    const portrait=(shot==='valley'&&composition>.34)||(insert&&!mill.lever)||(composition>.927&&['lake','wizard','hermit'].includes(shot))||
      (shot==='hart2'&&composition>.522)
    const insideHero=dist(camera.position,position)<.59&&camera.position.y<position.y+2.32+.731*seat
    const insideMare=dist(camera.position,mount)<1.079&&camera.position.y<mount.y+1.97
    mare.root.visible=!insert&&!portrait&&!insideMare&&dist(position,mount)<58
    hero.root.visible=!portrait&&!insideHero
    contacts(seat,saddle.busy)
    const road=-position.z
    const panorama=Math.max(range(road,56,72)*(1-range(road,118,126)),range(road,143,158))
    let fov=48+(prefs.motion?0:range(moving,4,9)*5)+11.77*range(camera.aspect,1.05,.542)*panorama
    fov+=skyline*(4.211-2.31*range(camera.aspect,1.05,.542))*(1-blend)
    if(inspection>0)fov=mix(fov,41.7+16.62*page+1.92*verticalPage,inspection*(1-blend))
    if(crown)fov=mix(fov,45.12+8.74*page+9.47*verticalPage-4.592*chase+8.94*open,blend)
    if(shot==='armillary')fov=mix(fov,59.9+14*narrow+9*phone,blend)
    if(shot==='mill')fov=mix(fov,54+11*narrow+8*phone,blend)
    if(shot==='rampart')fov=mix(fov,62.7+5.96*page+7.9*phone,blend)
    if(shot==='raven')fov=mix(fov,62.69+3.04*narrow+9.52*phone,blend)
    if(shot==='cave')fov=mix(fov,53.13+10.42*narrow+9.91*phone,blend)
    if(shot==='raven2')fov=mix(fov,50.2+9.67*page+21.47*verticalPage,blend)
    if(shot==='valley')fov=mix(fov,52.4-4.4*page+8.5*verticalPage,blend)
    if(shot==='lake')fov=mix(fov,45.53+3.21*verticalPage,blend)
    if(shot==='wizard')fov-=(.39+3.446*page-2.586*verticalPage)*composition
    if(study)fov=mix(fov,shot==='rowan'?49.72+5.32*page+11.06*verticalPage:37.71+10.62*page+13.71*verticalPage,blend)
    if(shot==='bridge')fov-=(1.72*page-.76*(1-page))*composition
    if(shot==='hermit')fov+=2.07*verticalPage*composition
    if(glade) {
      const side=shot==='hart', arc=sin(lift*PI)
      const vertical=(side?30.51:34)+12.29*lift+2.12*arc+1.88*splash
      const spread=side?.483-.088*narrow+.031*lift+.019*arc:.29+.046*lift
      const horizontal=atan2(spread,camera.aspect)*360/PI
      fov=mix(fov,Math.min(86,Math.max(vertical,horizontal)),blend)
    }
    if(courtLens)fov=mix(fov,courtLens.fov,courtLens.weight)
    if(Math.abs(camera.fov-fov)>.01) {
      camera.fov=fov
      camera.updateProjectionMatrix()
    }
  }
  function update(dt) {
    if(paused)return
    dt=clamp(dt,0,.08)
    if(camera.userData?.sitter)camera.userData.sitter.x=0
    t+=dt
    if(aloft()) {
      story.update(t,dt,false)
      const landed=flight.update(dt,t,input.read())
      south?.tick(flight.active?flight.root.position:position,dt)
      memory.update(dt,flight.active?flight.root.position:position,true)
      story.attachments(t)
      if(landed)warp('glasswing',true)
      return
    }
    if(library&&!riding&&!touring&&!saddle.busy&&!saddle.calling&&
      (library.active||library.move(position,yaw,orbit))){
      library.update(dt,t,input.read())
      intro=10
      settling=false
      shot='library'
      composition=stable=inspection=0
      yaw=library.heading
      speed=moving=library.speed
      bow=library.bow
      look=library.look
      tilt=library.tilt
      orbit=viewAngle=library.orbit
      pitch=viewPitch=library.pitch
      hero.root.visible=true
      mare.root.visible=false
      pose(dt)
      track.update(t,dt,position,camera.position)
      contacts(0,false)
      if(library.leave==='walk'){
        // Descend the last two steps under the player's own control. Match the
        // gallery's orbit and keep acceleration and input through the doorway.
        pivot.copy(position).y+=1.53
        radius=5.43
        zoom=library.zoom
        boom=clamp(camera.position.distanceTo(pivot),.211,radius+zoom)
        pitch=viewPitch=clamp(pitch-.048,-1.13,.88)
        sight.set(sin(orbit)*cos(pitch),-sin(pitch),cos(orbit)*cos(pitch))
        departing=.68
        manual=1.31
        shot=''
        library.warp('outside')
        ui?.prompt?.()
      }else if(library.leave)warp('hermit')
      return
    }
    intro+=dt
    // Holding a view with the mouse should never slowly pull it back to
    // the horizon. Guided shots retain their own composition until moved.
    manual=input.looking&&!touring&&manual>0?Math.max(.1,manual-dt):manual-dt
    bow=damp(bow,0,3,dt)
    if(focusTime>0) {
      composition=Math.min(1,composition+dt*(shot==='hart'||shot==='hart2'?.653:1.06))
      focusTime-=dt
      if(focusTime<=0&&shot!=='hart')settling=false
    }
    drive(dt)
    south?.tick(position,dt)
    memory.update(dt,position)
    mill.update(dt,position)
    pose(dt)
    frame(dt)
    flight?.wait(dt,t)
    if(boarding&&!saddle.busy) {
      if(!riding&&dist(position,sites.roost)<6.68)return board()
      boarding=false
    }
    const event=story.current()
    if(memory.open||mill.active||touring||saddle.busy||saddle.calling)ui?.prompt?.()
    else if(south?.current(position))ui?.prompt?.('E',south.current(position).verb)
    else if(mill.available(position))ui?.prompt?.('E',mill.lit?'Call the lights again':'Open the sluice')
    else if(memory.available(position))ui?.prompt?.('E','Turn the armillary')
    else if(flight?.near==='roost')ui?.prompt?.('E','Awaken the Glasswing')
    else if(event)ui?.prompt?.('E',event.label)
    else if(!riding&&dist(position,mount)<2.45)ui?.prompt?.('F','Mount Rowan')
    else ui?.prompt?.()
  }
  function dispose() {
    input.dispose()
    memory.dispose()
    story.hart.dispose()
    story.releaseKey()
    const shapes=new Set(),paints=new Set(Object.values(materials))
    group.traverse(o=>{
      if(o.geometry)shapes.add(o.geometry)
      if(o.material)paints.add(o.material)
      if(o.isInstancedMesh)o.dispose()
      if(o.isSkinnedMesh)o.skeleton?.dispose()
    })
    for(const g of shapes)g.dispose()
    for(const m of paints)m.dispose()
    group.removeFromParent()
  }
  warp()
  return {group,position,update,action,warp,dispose,head:hero.head,hero,followRoad,
    mapLine:(id)=>marchGuide?.mapLine(position,id),
    get heading(){return yaw},get arrival(){return arrival},
    get library(){return library},set library(chapter){library=chapter},
    quest:story.state,orchid:story.orchid,hart:story.hart,flight,memory,mill,lift(axis){flight?.lift(axis)},setPaused(flag){paused=flag;input.pause(flag);flight?.lift(0)},
    get riding(){return riding},get mounted(){return riding},get touring(){return touring},get speed(){return aloft()?flight.speed:moving},
    get progress(){return guide.progress},get destination(){return guide.stop}}
}
