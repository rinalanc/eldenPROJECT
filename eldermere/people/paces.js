import * as THREE from 'three'
import {TAU, vec, clamp, mix, range, damp, delta, ease} from './etch.js'

const {sin,cos,abs,max,min,PI}=Math
const ring=Array.from({length:11},(_,i)=>vec(.074*sin(i*TAU/11),0,.096*cos(i*TAU/11)))
const rim=ring.flatMap((p,i)=>[.25,.5,.75].map(f=>p.clone().lerp(ring[(i+1)%ring.length],f)))
const point=vec(),origin=vec(),inverse=new THREE.Quaternion(),angles=new THREE.Euler(0,0,0,'YXZ')
const landingSlope=new THREE.Quaternion()
const flat=()=>0

// A cobble can prop the heel or the middle of the shoe up above the
// road. Only the shoe reads these small surfaces. Keep the leg angle,
// torso and saddle on the broad slope of the terrain.
function bearing(ground,x,z) {
  return ground.gripY?.(x,z)??ground(x,z)
}
function soleHeight(ground,x,z,rotation,base,low=false) {
  const paved=z>16&&ground.gripY
  let y=base
  for(const edge of ring){
    point.copy(edge).applyQuaternion(rotation)
    const ax=x+point.x,az=z+point.z
    if(paved) {
      y=max(y,bearing(ground,ax,az)-point.y,
        bearing(ground,x+.54*point.x,z+.54*point.z)-.54*point.y)
    }else y=max(y,ground(ax,az)-point.y)
  }
  // Check the straight edges between vertices while the shoe is low.
  // The stride forecast above the ground only needs the two main rings.
  if(low&&paved)for(const edge of rim){
    point.copy(edge).applyQuaternion(rotation)
    y=max(y,bearing(ground,x+point.x,z+point.z)-point.y)
  }
  return y
}

// Read the landing plane ahead of the shoe. A steep secant is the
// edge of a tread, not a ramp across which the hoof should tilt.
function landingPlane(leg,ground,at,yaw) {
  const {x,z}=at
  const c=cos(yaw),s=sin(yaw)
  const front=ground(x-.094*s,z-.094*c),back=ground(x+.094*s,z+.094*c)
  const right=ground(x+.073*c,z-.073*s),left=ground(x-.073*c,z+.073*s)
  const along=Math.atan2(front-back,.188),across=Math.atan2(right-left,.146)
  const stair=max(abs(along),abs(across))>.52
  leg.toPitch=stair?0:clamp(along,-.37,.37)
  leg.toBank=stair?0:clamp(across,-.26,.26)
  if(z>16&&ground.gripY){
    landingSlope.setFromEuler(angles.set(leg.toPitch,yaw,leg.toBank))
    at.y=.001+soleHeight(ground,x,z,landingSlope,bearing(ground,x,z))
  }else if(stair) {
    // A toe can overhang a ledge by millimetres. Forecast from the same
    // bearing points that will take the weight once the hoof is planted.
    let height=ground(x,z)
    for(const edge of ring){
      height=max(height,ground(x+c*edge.x+s*edge.z,z+c*edge.z-s*edge.x))
    }
    at.y=.001+height
  } else at.y=.001+(front+back+left+right)*.25
}

// A frozen shoe has six constraints. Support the complete bearing ring.
// In swing interpolate between launch and arrival, so the hoof anticipates
// a rising tread instead of being lifted suddenly when it hits the riser.
function shoe(leg,ground,lift,u=1) {
  const {center,rotation,yaw,launch}=leg, {x,z}=center
  leg.pitch=mix(leg.fromPitch,leg.toPitch,u)
  leg.bank=mix(leg.fromBank,leg.toBank,u)
  rotation.setFromEuler(angles.set(leg.pitch+leg.roll,yaw,leg.bank))
  const base=z>16?bearing(ground,x,z):ground(x,z)
  const y=soleHeight(ground,x,z,rotation,base,lift<.045)
  leg.contact.set(x,base,z)
  if(lift>0){
    const height=mix(launch.y,leg.landingHeight,u)+lift+.096*abs(sin(leg.roll))
    center.y=max(y+.001+min(lift,.012),height)
    leg.air=max(0,center.y-y-.001)
  }else{
    center.y=y+.001
    leg.air=0
  }
}

// Touchdowns as fractions of a whole stride. The walk is lateral,
// the trot diagonal. The middle canter beat splits into two in gallop.
// Timing references and the limits of this animation are in README.
function offset(leg,trot,canter,gallop) {
  const right=leg.side>0
  const walk=leg.fore?(right?.375:.875):(right?.125:.625)
  const pair=leg.fore?(right?.5:1):(right?0:.5)
  const lead=leg.fore?(right?.496:.776):(right?.216:.496)
  const split=leg.fore?(right?.595:.75):(right?.255:.42)
  return mix(mix(walk,pair,trot),mix(lead,split,gallop),canter)
}

// During a direction reversal an inside foot can still be bearing weight
// where a hoof would normally pass. Give way with the swinging leg only.
// Keep the displacement through the swing and settle onto the new spot,
// so two shoes cannot jump back through each other on the following frame.
function giveWay(legs){
  let adjusted=false
  for(let i=1;i<legs.length;i++)for(let j=0;j<i;j++){
    const a=legs[i],b=legs[j]
    if(a.support&&b.support)continue
    const dx=a.center.x-b.center.x,dz=a.center.z-b.center.z
    const dy=abs(a.center.y-b.center.y)
    if(abs(dx)>.21||abs(dz)>.21||dy>.208)continue
    const width=Math.hypot(dx,dz)
    const margin=.187*range(dy,.208,.125)-width
    if(margin<0)continue
    adjusted=true
    const ax=width>.0001?dx/width:a.side,az=width>.0001?dz/width:0
    const aw=a.support?0:.21+sin(PI*a.swing),bw=b.support?0:.21+sin(PI*b.swing)
    const shift=margin/(aw+bw)
    if(aw){
      a.center.x+=ax*aw*shift;a.avoid.x+=ax*aw*shift
      a.center.z+=az*aw*shift;a.avoid.z+=az*aw*shift
      a.adjusted=true
    }
    if(bw){
      b.center.x-=ax*bw*shift;b.avoid.x-=ax*bw*shift
      b.center.z-=az*bw*shift;b.avoid.z-=az*bw*shift
      b.adjusted=true
    }
  }
  return adjusted
}

export function strides(root,body,legs) {
  const previous=vec(),target=vec()
  const state={phase:0,move:0,pivot:0,trot:0,canter:0,gallop:0,accel:0,brace:0}
  let cycle=.135,yaw=0,ready=false,velocity=0,drift=0,lastSpeed=0,drive=0,shock=0
  let gait=0,level=0,slope=0,forwardTravel=0
  function reset() {
    ready=false
    velocity=drift=drive=slope=shock=state.brace=state.move=state.pivot=state.accel=0
    cycle=.135
    for(const leg of legs)leg.seen=false
  }
  function advance(dt,speed) {
    const next=root.rotation.y
    if(!dt||previous.distanceToSquared(root.position)>2.25)reset()
    const change=ready?delta(yaw,next)/dt:0
    yaw=next
    const dx=root.position.x-previous.x,dz=root.position.z-previous.z
    const s=sin(yaw),c=cos(yaw)
    forwardTravel=ready?-(s*dx+c*dz):0
    const travel=ready?forwardTravel/dt:speed
    const lateral=ready?(c*dx-s*dz)/dt:0
    velocity=ready?damp(velocity,clamp(travel,-2,9.5),31,dt):speed
    drift=ready?damp(drift,clamp(lateral,-2.5,2.5),25,dt):0
    // After a warp or a change in the guided path the speed filter can
    // lag an already moving root. Do not leave the shoes a stride behind.
    speed=mix(speed,velocity,range(velocity-speed,.81,1.9))
    // A squeeze of the reins loads the forehand before the last stride.
    // The rider follows the same filtered acceleration as the saddle.
    const push=ready?clamp((speed-lastSpeed)/(dt*(speed>lastSpeed?7:10)),-1,1):0
    // If a collision arrests a stride faster than the ordinary brakes,
    // give the rider time to absorb it. The feet still stop immediately.
    shock=ready?max(0,shock-1.7*dt,range((lastSpeed-speed)/dt,13,32)):0
    state.brace=shock?Math.exp(-7*dt/shock):0
    lastSpeed=speed
    drive=damp(drive,push,14,dt)
    state.accel=damp(state.accel,drive,12,dt)
    previous.copy(root.position)
    state.pivot=damp(state.pivot,clamp(change,-3.2,3.2),13,dt)
    const turn=abs(state.pivot)
    const trot=range(speed,1.74,3.41),canter=range(speed,3.85,6.15),gallop=range(speed,6.44,8.86)
    // The feet respond to distance straight away. Give the heavier trunk
    // and rider a little more time to settle, especially at a sudden stop.
    const blend=ready?1-Math.exp(-14*dt):1
    state.trot=mix(state.trot,trot*(1-canter),blend)
    state.canter=mix(state.canter,canter,blend)
    state.gallop=mix(state.gallop,gallop,blend)
    state.move=mix(state.move,max(range(speed,.024,.91),range(turn,.045,1.18)),blend)
    gait=max(speed,.69*turn)
    state.duty=.64-.23*trot-.09*canter-.095*gallop
    state.hz=max(.68+.22*range(speed,0,1.65)+.45*trot+.27*canter+.26*gallop,.66+.25*turn)
    // At a creeping walk shorten the step rather than hanging the lifted
    // hoof in the air while waiting for a slow distance clock.
    state.rate=state.hz*range(gait,.019,.34)
    cycle=(cycle+dt*state.rate)%1
    state.phase=cycle*TAU
    if(!ready)level=root.position.y
    ready=true
    return state
  }

  // Follow the grade between the two pairs of legs. The game root has to
  // climb a hard stair in one update. The saddle should travel continuously
  // above it, retaining the same stride lift and world-space hoof targets.
  function suspension(dt,ground){
    const {x,y,z}=root.position,s=sin(yaw),c=cos(yaw)
    const fore=ground(x-.636*s,z-.636*c),hind=ground(x+.636*s,z+.636*c)
    const mid=ground(x-.198*s,z-.198*c)+ground(x+.198*s,z+.198*c)
    const grade=clamp((fore-hind)/1.272,-.53,.53)
    slope=dt?damp(slope,grade,12,dt):grade
    const path=clamp((fore+hind+mid)*.25,y-.126,y+.126)
    level=dt?damp(level+forwardTravel*slope,path,13,dt):path
    level=clamp(level,y-.154,y+.154)
    // The near iron takes the traveler's weight before the hips cross.
    // Roll about the centre of the ribs so the supporting hoofs stay put.
    const pressure=root.userData.stirrupLoad||0
    const bank=body.rotation.z
    // A trained mare settles through the near shoulder as the toe
    // comes through the iron. The legs compress against the same four
    // hoof contacts. Let her rebalance as the rider stands up.
    const q=root.userData.vaultQ||0
    const yieldNear=(root.userData.vaultSide||0)*range(q,.115,.317)*range(q,.605,.403)
    body.rotation.z-=.032*pressure+.056*yieldNear
    body.position.x+=1.05*(sin(body.rotation.z)-sin(bank))
    body.position.y+=level-y-.022*abs(pressure)-.038*abs(yieldNear)
  }
  function place(dt,ground,step) {
    ground ||= flat
    const {move,pivot,trot,canter,gallop,duty,hz,rate}=state
    suspension(dt,ground)
    origin.copy(body.position).applyQuaternion(root.quaternion).add(root.position)
    inverse.copy(root.quaternion).multiply(body.quaternion).invert()
    let flying=0
    for(const leg of legs)if(!leg.support&&leg.seen)flying++
    for(const leg of legs) {
      const {side,fore,x,z,center,anchor,launch,goal}=leg
      const bias=offset(leg,trot+canter,canter,gallop)
      const slew=dt*min(.42,.52*rate)
      leg.bias=leg.seen?leg.bias+clamp(bias-leg.bias,-slew,slew):bias
      const phase=(1+cycle-leg.bias)%1
      const landing=leg.seen&&phase<leg.prior-.5
      leg.prior=phase
      target.set(x,0,z).applyQuaternion(root.quaternion).add(root.position)
      const distance=Math.hypot(center.x-target.x,center.z-target.z)
      const idle=gait<.072
      if(!leg.seen) {
        leg.support=true
        leg.seen=true
        leg.yaw=yaw
        leg.roll=leg.step=leg.swing=0
        center.copy(target)
        landingPlane(leg,ground,center,yaw)
        shoe(leg,ground,0)
        anchor.copy(center)
        leg.age=.17
        leg.reset=false
      } else if(leg.support) {
        leg.age+=dt
        const settle=idle&&distance>.145&&leg.age>.18&&!flying
        const trailing=(target.z-center.z)*cos(yaw)+(target.x-center.x)*sin(yaw)
        // A quick turn sweeps a planted foot sideways under the ribs.
        // Lift before that sweep pulls the shoulder or hip out of line.
        const across=(center.x-target.x)*cos(yaw)-(center.z-target.z)*sin(yaw)-body.rotation.z
        const sweep=pivot*(trailing-z)-drift
        const twisted=abs(pivot)>1.05&&velocity>.9&&across*sweep>0&&abs(across+.05*sweep)>.24
        const turning=twisted||abs(delta(leg.yaw,yaw))>.88&&distance>.627
        const recover=leg.age>.069&&(turning||distance>.78&&(trailing<.12||distance>.947))
        const loaded=leg.age>min(.162,.62*duty/hz)
        const free=gait>2.24&&(velocity>2.55||flying<3)||flying<(recover?3:2)
        if(free&&(settle||recover||(!idle&&phase>duty&&phase<.936&&loaded))) {
          flying++
          leg.support=false
          leg.avoid.set(0,0,0)
          leg.release=phase<duty?max(0,phase-.5*dt*rate):max(duty,phase-dt*rate)
          leg.swing=0
          leg.reset=settle||recover&&(phase<.11||phase>.82)
          leg.duration=leg.reset?.19+.08*min(1,distance):
            clamp((1-leg.release)/max(.58,rate),.203,.596)
          leg.yawFrom=leg.yaw
          leg.fromPitch=leg.pitch
          leg.fromBank=leg.bank
          launch.copy(anchor)
          const lip=ground(anchor.x-.236*sin(yaw),anchor.z-.236*cos(yaw))-anchor.y
          leg.riser=range(lip,.073,.115)
          leg.relax=settle?.39:max(.39,move)
        }
      }
      let load=0
      if(!leg.support) {
        const first=leg.swing===0
        const advance=dt/leg.duration
        const normalized=landing||phase<leg.release?1:(phase-leg.release)/(1-leg.release)
        // A change of gait moves the scheduled beat. Follow it gradually,
        // without ever reversing a foot in flight or snapping it down.
        const increment=leg.reset?advance:
          clamp(normalized-leg.swing,(first?.18:.72)*advance,1.32*advance)
        // Shorten the suspension when braking through a trot. The foot
        // already on its way down takes the weight first.
        const braking=flying===4?.63*range(leg.swing,.58,.84)*range(velocity,3.54,2.65):0
        const u=leg.swing=min(1,leg.swing+increment*(1+braking))
        const clock=clamp((1-leg.release)/max(.58,rate),leg.duration*.77,leg.duration*1.28)
        const remaining=(1-u)*(leg.reset?leg.duration:clock)
        const time=remaining+.5*duty/hz
        const angle=pivot*time
        const intent=clamp(state.accel*min(.31,time)*1.69,-max(0,velocity),9.5-velocity)
        const travel=(velocity+intent)*time*(abs(angle)<.01?1:sin(.5*angle)/(.5*angle))
        const heading=yaw+angle
        const arc=sin(PI*u),tuck=arc*(.39+.61*arc),bend=cos(PI*u)
        // Clear a riser before bringing the toe forward. Walk the shoe
        // out over the new tread as soon as there is room underneath.
        const down=first?0:range(launch.y-leg.landingHeight,.065,.17)
        const progress=clamp(u-.052*leg.riser*range(u,.47,.129)+.066*down*range(u,.59,.832))
        const mixIn=ease(progress)+(fore?-.023:.012)*sin(PI*progress)**2*(1-.74*canter)
        const fold=leg.relax*tuck*(1+(fore?.38:.24)*bend)
        const wide=side*(fore?-.074:.109)*range(velocity,.27,1.34)
        const lateral=x+wide
        if(first){
          // Keep the arc chosen at push-off, even if the rider reverses
          // the reins while the legs are crossing.
          leg.turning=Math.sign(pivot)*range(abs(pivot),.062,.887)*range(abs(velocity),1.49,.48)
          leg.pivotArc=range(abs(pivot),.46,1.68)*range(abs(velocity),1.23,.32)
        }
        const turn=leg.turning
        const reach=z+(fore?-.082:.068)*range(velocity,.36,1.6)-side*.137*turn
        // Aim at the middle of the coming support on the turning arc.
        // Permit corrections early and commit to a spot before contact.
        const sideStep=lateral+drift*min(time,.29)
        target.set(root.position.x-sin(yaw+.5*angle)*travel+sideStep*cos(heading)+reach*sin(heading),
          0,root.position.z-cos(yaw+.5*angle)*travel-sideStep*sin(heading)+reach*cos(heading))
        const update=first?1:(1-Math.exp(-36*dt))*range(u,.877,.634)
        if(update>0) {
          goal.x=mix(goal.x,target.x,update)
          goal.z=mix(goal.z,target.z,update)
          // Unwrap once at lift-off. A quick change of direction through
          // half a turn must not switch the swing to the opposite arc.
          if(first){
            let angle=delta(leg.yawFrom,heading)
            if(abs(angle)>2.73&&angle*pivot< -3)angle+=Math.sign(pivot)*TAU
            leg.yawTo=leg.yawFrom+angle
          }else leg.yawTo+=delta(leg.yawTo,heading)*update
          landingPlane(leg,ground,goal,leg.yawTo)
        }
        // The forecast can cross a stair edge while the hoof is in the
        // air. Absorb that height change over the remaining swing.
        leg.landingHeight=first?goal.y:damp(leg.landingHeight,goal.y,1/max(.014,.237*remaining),dt)
        center.lerpVectors(launch,goal,mixIn)
        leg.yaw=mix(leg.yawFrom,leg.yawTo,mixIn)
        // While pivoting almost on the spot the shoe follows an arc
        // about the spine, not a chord through the other pair of legs.
        const pivoting=leg.pivotArc
        if(pivoting>0){
          const ds=sin(leg.yaw)-mix(sin(leg.yawFrom),sin(leg.yawTo),mixIn)
          const dc=cos(leg.yaw)-mix(cos(leg.yawFrom),cos(leg.yawTo),mixIn)
          const pass=-side*.142*turn*arc*arc
          center.x+=(x*dc+z*ds+pass*sin(leg.yaw))*pivoting
          center.z+=(z*dc-x*ds+pass*cos(leg.yaw))*pivoting
        }
        // A world-space chord would cut straight across the inside of
        // a bend. Carry the swing around the rib cage instead, keeping
        // the hind shoe outside the fore shoe as the limbs pass.
        const cross=(center.x-root.position.x)*cos(yaw)-(center.z-root.position.z)*sin(yaw)
        let arcBias=(lateral-cross)*arc*arc*(2-arc*arc)*range(velocity,.9,3)
        // The original landing can be well outside the new track after
        // a sharp change of heading. Bring the airborne foot under the
        // banked body, allowing for the arc it will trace during support.
        // Keep the correction as the turn eases. Dropping it instantly
        // during a reversal would throw the toe back to the old track.
        const bendNow=range(abs(pivot),.67,1.93)*range(velocity,.9,2.1)
        leg.arcTurn=first?bendNow:max(bendNow,leg.arcTurn-1.75*dt)
        const bendIn=leg.arcTurn*range(u,.525,.91)
        if(bendIn){
          const stance=.36*duty/hz
          const lead=clamp((z-.5*velocity*stance)*pivot*stance,-.094,.094)
          const track=lateral+body.rotation.z+lead+.25*drift*stance
          const along=(center.x-root.position.x)*sin(yaw)+(center.z-root.position.z)*cos(yaw)
          const settle=.034*Math.tanh(remaining/.034)
          const landing=cross+arcBias-(pivot*along+drift)*settle
          arcBias+=bendIn*(track-landing)
        }
        if(!fore){
          // A forefoot can still be standing wide from a halt. Let the
          // hind foot clear it on the outside before resuming its track.
          const front=legs[side>0?1:0].center
          const dx=center.x-front.x,dz=center.z-front.z
          const along=abs(dx*sin(yaw)+dz*cos(yaw))
          const across=side*(dx*cos(yaw)-dz*sin(yaw)+arcBias)
          const span=clamp(.189-across,0,.113)*range(velocity,.29,1.39)
          arcBias+=side*span*range(along,.472,.128)*range(u,.02,.23)*range(u,.98,.79)
        }
        center.x+=arcBias*cos(yaw)
        center.z-=arcBias*sin(yaw)
        // A sudden reversal can invalidate a committed landing. Limit
        // airborne reach in the current shoulder or hip frame. A long
        // stride opens fore and aft, but hardly at all to the side.
        const run=range(velocity,.89,5.62)
        const dx=center.x-root.position.x-x*cos(yaw)-z*sin(yaw)
        const dz=center.z-root.position.z+x*sin(yaw)-z*cos(yaw)
        const radius=Math.hypot((dx*cos(yaw)-dz*sin(yaw))/(.487+.175*run),
          (dx*sin(yaw)+dz*cos(yaw))/(.652+.774*run))
        if(radius>.84){
          const amount=radius>1.16?radius-1:(radius-.84)**2/.64
          const draw=amount/radius*range(u,.013,.337)
          center.x-=dx*draw
          center.z-=dz*draw
        }
        center.add(leg.avoid.multiplyScalar(Math.exp(-9*dt)))
        leg.step=fold*(.52+.24*trot+.41*canter)
        leg.roll=-fold*(.57+.39*trot+.58*canter)*cos(PI*u*.71)
        const climb=leg.landingHeight-launch.y
        const clearance=min(.138,.44*abs(climb))*range(u,0,.124)*range(u,1,.862)
        const lift=leg.relax*(.103+.083*trot+.144*canter+.058*gallop)*(fore?1.09:.91)*tuck+
          clearance+.046*abs(turn)*arc*arc
        leg.progress=mixIn
        leg.clearance=u>=1?0:lift
        leg.adjusted=false
        shoe(leg,ground,leg.clearance,mixIn)
      } else {
        const compression=sin(PI*clamp(phase/duty))
        const weight=compression*(.45+.55*compression)
        // Let the fetlocks and haunches share the quiet side-to-side
        // weight shift at rest. The shoes keep their original world pose.
        const lean=clamp(-body.rotation.z*63,-1,1)
        const rest=.456+(fore?.187:.34)*side*lean
        load=mix(rest,weight,move)
      }
      leg.weight=load
    }
    // A quick pivot can involve three shoes. A second pass resolves
    // the first pair again after the last shoe has moved aside.
    if(flying&&giveWay(legs))giveWay(legs)
    for(const leg of legs) {
      if(!leg.support){
        const {center,launch,side,fore}=leg
        if(leg.adjusted)shoe(leg,ground,leg.clearance,leg.progress)
        if(leg.swing>=1) {
          leg.anchor.copy(center)
          leg.support=true
          leg.age=leg.step=leg.swing=leg.roll=leg.air=0
          if(step&&launch.distanceTo(center)>.105)step(side,fore,center.x,center.z,leg)
        }
      }
      leg.apply(origin,inverse,leg.weight)
    }
  }
  return {advance,place,reset}
}
