import {trailProfile,placeOnTread} from './trailsteps.js'
import { performanceCurve, recovery } from './stride.js'
import { boot, plant, bootShift, swivel, narrowTread } from './bootroll.js'
import { clamp, mix, range, damp, delta, vec } from './etch.js'

const { sin, cos, abs, min, max, sqrt, hypot, PI, atan2 }=Math
function beside(p,a,x,z,out) {
  const s=sin(a),c=cos(a)
  return out.set(p.x+x*c+z*s,0,p.z-x*s+z*c)
}

export function footing(root,legs) {
  const feet=[boot(legs[0],-1),boot(legs[1],1)]
  const prev=vec(),aim=vec(),sample=performanceCurve()
  const path=trailProfile()
  let descent=0
  let turnInPlace=false,leadFoot=0
  let strain=0,support=-1,lastSpeed=0
  let angle=0,phase=.167,standing=true,initialized=false,age=0,grade=0
  let hip=.977,travel=0,rate=0,pivot=0
  const gait={feet,phase,height:hip,grade,turn:0,stride:0,landing:0,weight:0,push:0,anticipate:0}

  function reset(p,a,arrival) {
    for(const f of feet) {
      f.step=false
      f.task=null
      f.stuck=true
      f.air=f.roll=f.bank=f.settle=f.corner=0
      f.yaw=a-f.side*.052
      beside(p,a,f.side*.122,.036+f.side*.119,f.anchor)
      if(arrival>.99){
        // The last pace through the trees. A toe in the earth still
        // carries part of the load as the heel gathers underneath.
        f.goal.copy(f.anchor)
        beside(p,a,f.side>0?-.094:-.146,f.side>0?.551:-.132,f.anchor)
        if(f.side>0){
          f.fromRoll=f.roll=-.934
          f.fromAir=f.air=.006
          f.goalYaw=f.yaw
          f.firstYaw=f.yaw=a-.582
          f.start.copy(f.anchor)
          f.delay=.185
          f.settle=.968
        }
      }
    }
    standing=initialized=true
    age=travel=grade=rate=0
    phase=.167
    hip=.977
    gait.landing=0
  }

  // A stop is a short recovery step. Settle the free foot first, then
  // transfer the weight if the other boot is still far behind the hips.
  function halt(p,a,turn=0) {
    let first=0,best=-1
    for(let i=0;i<2;i++) {
      const f=feet[i]
      const size=f.air*2+abs(f.local.z)*.4+(f.stuck?0:1)
      if(size>best){best=size;first=i}
    }
    // Reversing from rest starts with a short turning step before
    // forward travel resumes. Finish a boot already in the air first.
    if(turn){
      first=max(feet[0].air,feet[1].air)<.001?(turn>0?1:0):(feet[0].air>feet[1].air?0:1)
      leadFoot=feet[first].side
      a+=turn*.252
    }
    for(let i=0;i<2;i++) {
      const f=feet[i]
      const forward=feet[0].local.z<=feet[1].local.z?1:-1
      beside(p,a,.122*f.side,.036+f.side*.119*forward,f.goal)
      f.goalYaw=a-f.side*.052
      f.firstYaw=f.yaw
      f.start.copy(f.anchor)
      f.fromAir=f.air
      f.fromRoll=f.roll
      f.delay=i===first?0:.235
      const gap=f.goal.distanceTo(f.start)
      f.settle=gap<.093&&f.air<.012&&abs(f.roll)<.092&&abs(delta(f.yaw,f.goalYaw))<.28?0:.164+.172*min(1,gap)
      if(turn)f.settle=i===first?.123:.195
      f.stuck=true
    }
    feet[1-first].delay=max(.235,feet[first].settle+.018)
    age=0
  }

  function settle(f) {
    if(!f.settle) {
      f.air=f.roll=0
      return
    }
    const u=clamp((age-f.delay)/f.settle)
    const q=range(u,0,1)
    const length=f.start.distanceTo(f.goal)
    f.anchor.lerpVectors(f.start,f.goal,q)
    f.yaw=f.firstYaw+delta(f.firstYaw,f.goalYaw)*q
    f.air=f.fromAir*(1-q)+min(.085,.018+length*.148)*sin(u*PI)
    f.roll=f.fromRoll*(1-q)
    if(u>=1){f.settle=0;f.step=f.delay<.3&&length>.155}
  }

  // A reversal can put the old landing across the other shin in one
  // frame. Carry the free ankle around the supporting leg and land
  // beneath the new heading. Only the boot in the air gets redirected.
  function steerStep(f,other,p,a,v,q,reach,dt) {
    const side=f.side,c=cos(a),s=sin(a)
    const rx=f.anchor.x-p.x,rz=f.anchor.z-p.z
    const ox=other.anchor.x-p.x,oz=other.anchor.z-p.z
    const h=bootShift(f),k=bootShift(other)
    const x=rx*c-rz*s+h*sin(f.yaw-a),X=ox*c-oz*s+k*sin(other.yaw-a)
    const z=rx*s+rz*c+h*cos(f.yaw-a),Z=ox*s+oz*c+k*cos(other.yaw-a)
    const aimZ=mix(.364,-max(.135,reach),q)
    const path=mix(z,clamp(z,aimZ-.077,aimZ+.094),range(v,0,.36))
    // On a tight about-turn, leave the free toe behind the supporting
    // heel until it has passed to the outside. Swing wider, then let
    // the boot gather back underneath the hip as the legs separate.
    const outside=range(side*(X-f.local.x),-.187,.053)
    const hold=outside*range(f.local.z-Z,.111,.237)*range(v,.904,.487)
    const forward=clamp(max(path,mix(path,Z+.327,hold)),f.local.z-dt*4.7,f.local.z+dt*3.8)
    const close=range(abs(forward-Z),.521,.268)
    const room=clamp(side*X+.197*close,.109,.416)
    const goal=side*clamp(side*x,room,max(.189,room))
    const budget=dt*(1.93+1.07*outside)
    const next=clamp(goal,f.local.x-budget,f.local.x+budget)
    const strength=f.corner*range(v,0,.091)
    const across=(next-x)*strength,bend=(forward-z)*strength
    f.anchor.x+=across*c+bend*s
    f.anchor.z+=bend*c-across*s
  }

  function approachDistance(run,duty,span){
    return min(.391,(.417-.157*run+.196*grade-.133*descent)*duty*span)
  }

  function stride(f,p,a,u,run,turn,speed,duty,began,dt,ground) {
    const side=f.side, strength=range(speed,.12,1.39)
    const width=.092-.03*run+.019*min(1,abs(turn)*.4)
    const reach=approachDistance(run,duty,travel)
    const toeAngle=(.835+.115*run)*(.32+.68*strength)
    const heelAngle=(.336-.255*run)*(.27+.73*strength)
    const x=f.anchor.x-p.x,z=f.anchor.z-p.z
    const distance=hypot(x,z)
    // The outside leg reaches its limit sooner when the body turns
    // across the planted boot. Count the sideways reach from that hip.
    const braking=pivot*range(abs(gait.anticipate),.121,.336)
    const crossed=pivot?range(side*(x*cos(a)-z*sin(a)),-.063,-.328):0
    const legReach=distance+.101*crossed
    const around=crossed>.613&&u>.284
    const late=around||distance>.64+.069*run&&u>.075||braking>.13&&legReach>.5&&u>.194
    const wrongWay=abs(delta(f.yaw,a))>1.19&&u>.025
    if(!f.stuck&&u<f.previous){
      // Touch the forecast, not a new position sampled after a turn.
      const error=f.anchor.distanceTo(f.goal)
      f.anchor.lerp(f.goal,(1-f.corner)*min(1,(dt*dt*73+.002+.576*speed*dt)/max(.0001,error)))
      f.yaw+=clamp(delta(f.yaw,f.goalYaw),-dt*8,dt*8)
      f.step=speed>.22
      f.stuck=true
    }
    f.previous=u
    const partner=feet[side>0?0:1]
    // When sprinting out of a reversal the old toe can face backwards.
    // Let it leave as soon as the stride opens, before the run blend
    // catches up with this frame's actual velocity.
    const release=around||(wrongWay||late)&&(speed>=2.36||distance>=.58||braking>.13&&u>.319)
    const hold=run<.39&&(!partner.stuck&&!release||age<.38&&u<.5&&wrongWay)
    if(f.stuck&&(began?side===support:hold||u<duty&&!late&&!wrongWay)){
      f.air=0
      const heel=mix(heelAngle*(1-range(u,-.011,.089)),-.531*(1-range(u,0,.203)),descent)
      let trailing=x*sin(a)+z*cos(a)
      if(pivot){
        // The shoulders can turn away before the ankle is unloaded.
        // Keep the heel up while the ball of the foot is pushing off.
        const along=x*sin(f.yaw)+z*cos(f.yaw)
        trailing=mix(trailing,(legReach+.114)*range(max(trailing,along),-.031,.203),pivot)
      }
      const ratio=clamp((u/duty-.594+.132*run+max(0,grade)*.284)/(.406+.132*run))
      // Decelerating lengthens the nominal stance time. The heel must
      // still rise as the hip travels away from the planted ankle.
      const loaded=clamp((trailing-.181+.074*max(0,grade))/(.374+.109*run))
      let toe=toeAngle*max(ratio,loaded)**(1.87-.48*run)
      // Even at walking speed the final long step of a sprint still
      // bears weight on the toe. Hold that angle through a restart.
      toe=max(toe,.89*range(trailing,.218,.581)*range(speed,1.61,.936))
      if(age<.284)toe=max(toe,-f.roll*range(trailing,.182,.321))
      f.roll+=clamp(heel-toe-f.roll,-17*dt,17*dt)
      if(!began)swivel(f,a-side*.052,dt)
      return
    }
    const launch=f.stuck
    if(launch){
      f.start.copy(f.anchor)
      f.startLevel=f.floor+f.low
      f.firstYaw=f.yaw
      f.fromAir=f.air
      f.fromRoll=f.roll
      f.launch=began||u>duty+rate*dt*1.2?u:min(u,duty)
      f.short=began||f.launch<duty-.01
      f.pushOff=pivot*range(-f.fromRoll,.043,.303)
      f.first=began
      f.nosing=false
      f.stuck=false
    }
    // Do not shorten an in-progress recovery if the player starts running.
    const v=clamp((u-f.launch)/(1-f.launch))
    f.swingRun=launch?run:damp(f.swingRun,run,6.73,dt)
    f.strength=launch?strength:damp(f.strength,strength,7.12,dt)
    const landing=range(v,.676,1)
    const swing=recovery(f,v,mix(f.swingRun,run,landing))
    // Lift clear of the first riser before carrying the toe forward.
    const climbing=path.edge*range(grade,.048,.287)
    const q=mix(swing,range(v,0,1),f.first?.91:1-strength)*(1-.97*climbing*range(v,.43,.16))
    const remaining=travel*(1-u)
    const forecast=clamp(gait.anticipate*7.9*(1-u)/max(.3,rate),-.631,.631)
    const yaw=a-side*(.074-.052*run)+forecast+clamp(gait.anticipate*.466,-.191,.191)
    beside(p,a+forecast*.5,side*width,-remaining,aim)
    aim.x-=reach*sin(a+forecast)
    aim.z-=reach*cos(a+forecast)
    // Keep the landing off a stair nosing. Prefer shortening a stride
    // to putting half a boot over the next tread.
    const fixed=!launch&&f.nosing&&f.goal.distanceTo(aim)<.211
    if(launch||!fixed&&path.edge>.33){
      f.nosing=path.edge>=.18&&path.tread<=.406?narrowTread(aim,yaw,reach,ground,grade>0):
        placeOnTread(aim,yaw,reach,ground)
    }
    const adjust=fixed?0:launch?1:range(v,.961,.694)*(1-Math.exp(-dt*31))
    const movement=launch?1:min(adjust,dt*3.24/max(.001,f.goal.distanceTo(aim)))
    f.goal.lerp(aim,movement)
    if(launch&&path.edge>.21&&speed>1.23)f.nosing=true
    // Let the free boot point into the turn even after the landing
    // position has settled. Preserve a fixed foothold on stair edges.
    const steer=pivot&&!fixed?max(adjust,pivot*range(v,1,.827)*(1-Math.exp(-dt*58))):adjust
    f.goalYaw=launch?f.firstYaw+delta(f.firstYaw,yaw):f.goalYaw+delta(f.goalYaw,yaw)*steer
    f.anchor.lerpVectors(f.start,f.goal,q)
    const lift=sin(v*PI),arc=side*(.016+.001*run)*lift*lift
    f.yaw=mix(f.firstYaw,f.goalYaw,q)-side*.076*lift*lift
    f.anchor.x+=cos(a)*arc
    f.anchor.z-=sin(a)*arc
    // The toe leaves last. Draw the heel up behind the hip, then let
    // the ankle uncurl as the shin passes the knee.
    const push=mix(f.strength,strength,landing)
    const intensity=.32+.68*push
    const feather=range(v,0,.321+.11*run)
    const oldPitch=f.roll
    f.roll=f.fold*intensity
    if(f.short){
      const push=.58+.42*f.pushOff
      f.roll=mix(f.fromRoll,f.roll*push,feather)+(1-push)*f.roll*range(v,.4,.83)
    }
    f.roll=mix(f.roll,-.531,descent*range(v,.475,.898))
    if(speed<1.61){
      const trailing=(f.anchor.x-p.x)*sin(a)+(f.anchor.z-p.z)*cos(a)
      if(!pivot&&trailing>.201)f.roll=min(f.roll,-.78*range(trailing,.201,.541)*range(speed,1.61,.789))
      if(f.fromRoll<-.265&&v<.59&&trailing>.226)
        f.roll=min(f.roll,f.fromRoll*range(trailing,.226,.459)*range(v,.59,.25))
    }
    if((age<.341||speed<1.6)&&v<.321||pivot)f.roll=oldPitch+clamp(f.roll-oldPitch,-17*dt,17*dt)
    const clearance=(f.gap+.038*abs(grade)*lift)*push
    const endLevel=ground(f.goal.x,f.goal.z)
    f.endLevel=launch?endLevel:damp(f.endLevel,endLevel,22,dt)
    const rise=f.endLevel-f.startLevel
    const ramp=rise>0?range(v,0,.773+.107*run):range(v,.207-.086*run,1)
    // An incline lifts the ankle with the swing. Reserve the early,
    // high clearance for an actual riser or the runner's recovery.
    const edge=range(path.edge,0,.38)
    f.elevation=mix(f.startLevel,f.endLevel,mix(q,ramp,max(run,.341+.659*edge)))
    f.air=max(.012*lift,clearance)+f.fromAir*(1-q)+min(.058,abs(rise)*.248)*lift*(1-run*.93)
    if(rise>.093)f.air+=max(run,edge)*min(.063,rise*.31)*range(v,0,.186)*range(v,.51,.141)
    // During a reversal the free boot follows the moving pelvis instead
    // of pulling it toward the abandoned landing. Only recover in air.
    const dx=f.anchor.x-p.x,dz=f.anchor.z-p.z
    const corner=range(abs(gait.anticipate),.157,.526)*range(v,0,.312)
    const gap=hypot(dx,dz),radius=.636+.047*run+(.065+.256*run)*lift-.256*corner
    if(gap>radius){
      const follow=range(v,0,.177)*(1-radius/gap)
      f.anchor.x-=dx*follow
      f.anchor.z-=dz*follow
    }
    f.corner=max(launch?0:f.corner,pivot)
    if(f.corner)steerStep(f,partner,p,a,v,q,reach,dt)
  }

  // The alignment before mounting can be sideways or backwards. Plan
  // alternating steps along that actual path instead of moving both boots
  // with the turning root. The inside boot lifts into the iron first.
  function approach(f,saddle,p,a) {
    const task=saddle.approach,q=saddle.progress
    // Ease from a landing heel onto the ball of the trailing boot.
    // Keep the contact on the same stone as the ankle rolls forward.
    function push(roll){
      const trail=(f.anchor.x-p.x)*sin(a)+(f.anchor.z-p.z)*cos(a)
      return min(roll,.44*range(trail,.251,.121)-.78*range(trail,.215,.54))
    }
    if(f.task!==task){
      f.task=task
      f.start.copy(f.anchor)
      f.goal.copy(f.anchor)
      f.fromRoll=f.roll
      f.fromAir=f.air
      f.firstYaw=f.goalYaw=f.yaw
      f.settle=0
      f.stuck=true
      f.index=-1
      f.landed=false
    }
    if(!task.steps){
      // A running arrival can cover half the path in the first quarter
      // of the approach. Space the steps by travel and let the trailing
      // boot move first, always finishing on the supporting outside leg.
      const distance=hypot(task.stance.x-task.from.x,task.stance.z-task.from.z)
      const near=feet[saddle.side>0?1:0],far=feet[saddle.side>0?0:1]
      const length=distance+1.58*task.bend.lengthSq()/max(.4,distance)
      let count=max(2,Math.ceil(length/.328))
      task.walkTo(aim,.97/count)
      // Open a sidestep with the leading boot. A runner still needs
      // to recover the trailing heel, even right beside the stirrup.
      const cross=(aim.x-task.from.x)*cos(task.heading)-(aim.z-task.from.z)*sin(task.heading)
      const settled=task.carry<.3&&max(hypot(near.anchor.x-task.from.x,near.anchor.z-task.from.z),
        hypot(far.anchor.x-task.from.x,far.anchor.z-task.from.z))<.33
      const farFirst=settled&&abs(cross)>.093?cross*saddle.side<0:
        far.anchor.distanceToSquared(aim)>near.anchor.distanceToSquared(aim)+(distance>.49?0:.037)
      if((count%2===1)!==farFirst)count++
      // A runner can arrive on the opposite diagonal. Gather with
      // two short steps before moving across the planted foot.
      if(abs(cross)>.184&&farFirst!==(cross*saddle.side<0))count+=2
      task.steps=count
    }
    const count=task.steps
    const order=(count+(f.side===saddle.side?0:1))%2
    // Let the first running heel take a little longer to catch up.
    const delay=mix(.534,.47*range(task.covered,.58,0),range(task.carry,.12,1.52))
    const u=mix(task.covered,clamp(q/task.alignBy),delay)*count-order
    const index=Math.floor(u*.5)
    if(index<0){
      f.air=f.fromAir*range(u,-.31,-1)
      f.roll=push(f.fromRoll*range(u,-.31,-1))
      return
    }
    if(2*index+order<count&&index!==f.index){
      f.index=index
      if(!index&&order)f.fromAir=f.fromRoll=0
      if(index){
        f.start.copy(f.goal)
        f.fromAir=f.fromRoll=0
        f.firstYaw=f.goalYaw
      }
      // Project the path tangent onto the turning shoulders. When
      // shuffling sideways, open wide and let the other boot follow.
      const step=index*2+order,t=(step+1.45)/count
      const turn=delta(task.heading,task.to),end=task.turnBy??.49
      const course=task.heading+turn*range(t*task.alignBy,0,end)
      const dx=task.stance.x-task.from.x+(4-8*t)*task.bend.x
      const dz=task.stance.z-task.from.z+(4-8*t)*task.bend.z
      const lateral=clamp(f.side*(dx*cos(course)-dz*sin(course))/(count*.153),-1,1)
      const arrival=clamp((step+1.47+.362*lateral)/count)
      const target=task.walkTo(aim,arrival)
      const heading=task.heading+turn*range(arrival*task.alignBy,0,end)
      const stagger=mix(.14,1,range(arrival,.738,1))
      beside(target,heading,f.side*.122,(.036+f.side*.119)*stagger,f.goal)
      if(!step){
        // Leave space for the boot already planted when F was pressed.
        const front=feet[f.side>0?0:1].anchor,c=cos(heading),s=sin(heading)
        const x=f.goal.x-front.x,z=f.goal.z-front.z
        const clear=.202*range(abs(x*s+z*c),.31,.16)
        const shift=clamp(clear-f.side*(x*c-z*s),0,.315)*f.side
        f.goal.x+=shift*c
        f.goal.z-=shift*s
      }
      f.goalYaw=heading-f.side*.052
    }
    const v=clamp(u-2*f.index)
    const blend=mix(range(v,0,1),v,.56*range(task.carry,.41,2.05)*range(v,1,.63))
    f.anchor.lerpVectors(f.start,f.goal,blend)
    const lift=sin(PI*v),arc=.04*f.side*lift*lift
    f.anchor.x+=cos(a)*arc
    f.anchor.z-=sin(a)*arc
    f.yaw=f.firstYaw+delta(f.firstYaw,f.goalYaw)*blend
    const span=f.start.distanceTo(f.goal)
    // A placement beside the saddle skims the ground. Use a lower,
    // flatter arc than a full stride, especially on a descending bank.
    f.roll=push(f.fromRoll*(1-blend)-.039*sin(PI*2*v))
    f.air=f.fromAir*(1-blend)+lift*(.28+.72*lift)*min(.089,.014+span*.061)
    // After the toe turns up toward the iron its path still reaches
    // the forecast stone, but the next contact is leather on brass.
    if(v>=1&&!f.landed&&span>.205&&(f.side!==saddle.side||q<.155))f.step=true
    f.landed=v>=1
    const handover=f.side===saddle.side?range(q,.157,.289):range(q,.295,.391)
    if(handover){
      f.anchor.lerp(beside(p,a,f.side*.122,.036+f.side*.119,aim),handover)
      f.yaw+=delta(f.yaw,a-f.side*.052)*handover
    }
  }

  function update(dt,run,ground=()=>0,riding,saddle,arrival=0) {
    const p=root.position,a=root.rotation.y
    const dist=hypot(p.x-prev.x,p.z-prev.z)
    const aligning=saddle?.approach&&saddle.progress<.391
    const resetPose=!initialized||dt<=0||!aligning&&(riding>.014||saddle?.busy)||dist>.79
    if(resetPose)reset(p,a,arrival)
    const measured=resetPose||aligning?0:min(5.16,dist/dt)
    const turn=resetPose?0:clamp(delta(angle,a)/dt,-7,7)
    const drive=dt?clamp((measured-lastSpeed)/(dt*14),-1,1):0
    gait.push=resetPose?0:damp(gait.push,drive,11.7,dt)
    gait.anticipate=resetPose?0:damp(gait.anticipate,clamp(turn*.102,-.58,.58),12,dt)
    // A sprint reversal sheds speed before the supporting leg lifts.
    // Carry the turn through that step and fade into the next stride.
    pivot=resetPose||aligning?0:max(pivot-dt*1.78,range(abs(turn),3.09,5.5))
    lastSpeed=measured
    gait.arrival=arrival
    const idle=measured<(standing?.185:.129)
    path.sample(p,a,ground,dt,measured,resetPose)
    grade=path.grade
    descent=path.edge*range(-grade,.071,.275)
    const began=!idle&&standing
    const pivoting=idle&&!resetPose&&!aligning&&!saddle?.calling&&abs(turn)>3.19&&
      (turnInPlace||measured<.111&&drive<=.01)
    if(began) {
      const [left,right]=feet
      const shuffling=abs(left.air-right.air)>.011&&max(left.local.z,right.local.z)<.273
      support=shuffling?(left.air<right.air?-1:1):(left.local.z<=right.local.z?-1:1)
      if(turnInPlace&&leadFoot&&feet[leadFoot>0?1:0].air<.029)support=leadFoot
      phase=support<0?.227:.727
      for(const f of feet){
        f.settle=0
        f.stuck=true
      }
      age=0
    }else if(pivoting&&!turnInPlace)halt(p,a,turn)
    else if(!aligning&&idle&&(!standing||!resetPose&&feet.every(f=>!f.settle)&&feet.some(f=>
        abs(delta(a,f.yaw))>.465||hypot(f.anchor.x-p.x,f.anchor.z-p.z)>.304)))halt(p,a)
    turnInPlace=pivoting
    standing=idle
    age+=dt
    // Separate cadence from the acceleration filter. The distance clock
    // advances with actual displacement, even when a wall interrupts input.
    const duty=.590-.274*run
    if(!idle){
      const hill=range(abs(grade),.072,.383)
      const curve=range(abs(turn),.82,3.71)
      // Each cycle covers two contacts. Give both gaits room to
      // travel over the planted boot before the toe releases.
      const flat=(.94-.055*run)/duty
      let length=flat*(1-.153*hill-.148*curve)
      if(path.tread){
        const stay=2*path.tread*max(1,Math.round(length/(2*path.tread)))
        length=mix(length,clamp(stay,flat*.788,flat*1.019),path.edge*(1-curve))
      }
      // Nudge the distance clock toward a tread centre over several
      // steps. Otherwise every landing needs the same large correction.
      if(path.tread&&path.riser!==null&&measured>1.1) {
        const center=path.riser+(path.tread-(grade>0?.171:.076))*.5
        const reach=approachDistance(run,duty,length)
        const offset=center-reach-(.5-phase%.5)*length
        const error=offset-path.tread*Math.round(offset/path.tread)
        length*=1+clamp(.83*error,-.117,.117)*path.edge*(1-curve)
      }
      // Finish the recovery step while decelerating, so the back leg
      // never has to span the full stopping distance on its own.
      const braking=range(-gait.push,.169,.637)*range(measured,.137,.88)
      rate=clamp(measured/length,.711+max(curve*.897,braking*.881),2.18)
      travel=measured/rate
      phase=(phase+rate*dt)%1
    }
    const weight=gait.weight=resetPose?0:damp(gait.weight,idle?0:range(measured,.04,1.2),idle?9:14,dt)
    const start=idle?1:age/(.337-.144*run)
    const form=gait.form=sample(phase,run,weight,start,support)
    const x=gait.x=form.sway-.056*gait.anticipate
    const z=gait.z=.006-.014*weight-.016*gait.push
    let ceiling=1.07
    for(let i=0;i<2;i++){
      const f=feet[i],u=(phase+i*.5)%1
      f.step=false
      f.bank=f.side>0?.162*arrival:0
      if(aligning)approach(f,saddle,p,a)
      else if(idle)settle(f)
      else stride(f,p,a,u,run,turn,measured,duty,began,dt,ground)
      if(riding<.999){
        f.edge=path.edge>.05
        // Steering can carry an airborne boot away from its planned
        // elevation on a continuous slope as well as on individual steps.
        const corner=!aligning&&!idle&&!resetPose&&(!f.stuck||f.edge)?max(f.corner,pivot):0
        plant(f,ground,p,a,!f.stuck&&(f.edge||abs(grade)>.066||corner>0),corner)
        const dx=f.local.x-x-.103*f.side*cos(form.pelvis)
        const dz=f.local.z-z+.103*f.side*sin(form.pelvis)
        // Keep the leg unlocked just before the boot leaves the ground
        // and let the landing knee yield as the weight settles.
        const q=saddle?.progress
        const cushion=saddle?.busy&&!saddle.flight?range(q,.249,.174):0
        const room=.887-cushion*((aligning?.016*range(q,0,.038):0)+.026*range(q,.06,.168))
        const limit=f.local.y+sqrt(max(.04,room*room-dx*dx-dz*dz))
        // A released trailing boot may still be a long way behind.
        // Fold that leg to recover the stride. A planted heel keeps
        // its full load and the stairs retain their separate clearance.
        const recover=!f.stuck&&!aligning&&!resetPose&&!f.edge&&dz>.26
        const extra=recover?clamp(hip+prev.y-p.y-limit-.93*dt,0,.129):0
        f.local.y+=extra
        f.air+=extra
        ceiling=min(ceiling,limit+extra)
      }
      if(f.step)gait.landing=1
    }
    // The traveller has longer shins than the weighted runner. Keep
    // enough room at midstance without changing the airborne apex.
    const bearing=.5+.5*sin(phase*PI*4)
    const target=.977-(.002+(.046-.028*bearing)*run)*weight-.018*arrival+form.lift-.021*abs(gait.push)-
      (.175+.063*run)*abs(grade)-.034*descent
    // Keep the pelvis in world space when the root climbs a tread. Feed
    // forward the gait waveform rather than delaying the whole gait.
    const aboard=saddle?.approach?range(saddle.progress,.391,.305):1
    const desired=target+clamp(path.level-p.y,-.173,.173)*aboard
    const squeeze=desired-ceiling
    const compression=squeeze>.011?squeeze:(max(0,squeeze+.011)**2)/.044
    strain=resetPose?compression:max(compression,damp(strain,compression,19,dt))
    hip=desired-strain
    // Reserve space under the pelvis for the knee to fold. A rising
    // stair and a high running heel can otherwise occupy the same
    // space as the thigh. This only trims the unweighted part of lift.
    if(!aligning&&!idle&&!resetPose){
      const top=hip-.357-min(.055,.18*abs(grade))
      for(const f of feet){
        const excess=f.local.y-top
        if(f.stuck||excess<-.053)continue
        const lower=excess>.053?excess:(excess+.053)**2/.212
        f.local.y-=clamp(f.local.y+p.y-f.floor,0,lower)
        f.air=clamp(f.local.y+p.y-f.floor,0,f.air)
      }
    }
    gait.phase=phase
    gait.height=hip
    gait.grade=grade
    gait.turn=turn
    gait.stride=travel
    gait.landing*=Math.exp(-dt*12.2)
    prev.copy(p)
    angle=a
    return gait
  }
  return {update,feet}
}
