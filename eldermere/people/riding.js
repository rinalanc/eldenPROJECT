import { vec, mix, range, delta, clamp, damp } from './etch.js'
import { callPath, distantEntry, roundBends } from './horse-path.js'

const {sin,cos,atan2,hypot,abs,PI}=Math
const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z)
// Reserve space for the shoulder seam and gloves as the traveller
// turns past Rowan's hindquarters. Use one clearance for walking,
// mounting from a standstill and guiding her in after a whistle.
export const horseRadius=.747,shoulder=-.946,haunch=.667
function separation(x,z,s,c) {
  const along=x*s+z*c
  return hypot(x*c-z*s,along-clamp(along,shoulder,haunch))
}

// The legs and hips sample the same approach, including any forward
// momentum when the player reaches for the saddle at a run. Match the
// incoming speed, then come to rest at the iron without overshooting.
function walkTo(out,u) {
  return out.lerpVectors(this.from,this.stance,u).addScaledVector(this.bend,4*u*(1-u))
}

// Reachable adjacent points. Resolve the complete swept movement to keep the
// mare and rider on their own side of walls, steps, water and bridge parapets.
export function ridingSchool({world,mare,position,play,camera}) {
  const animal=mare.root, mount=animal.position
  const {heightAt,resolveMove}=world
  let riding=false, seat=0, task=null, calling=false, called=0, waited=0, pace=0
  let side=1,effort=0,approachSpeed=0,onFoot=0

  // A traveler can stand closer to the brass leaves than a horse can
  // put its chest. Approach from the hall to find the nearest safe place
  // to mount. Once the gate is raised both places coincide again.
  const meetingPoint=vec()
  function meeting() {
    const gate=world.sites.vault
    if(!gate||position.x<gate.x-2.18||position.x>gate.x||abs(position.z-gate.z)>1.92)return position
    const q=resolveMove(position.x,position.z,gate.x-2.36,gate.z,.64)
    if(gap(q,position)<.025)return position
    return meetingPoint.set(q.x,heightAt(q.x,q.z),q.z)
  }

  function nearby(p,yaw,radius,r,preferred,back=0,flank=false) {
    const c=cos(yaw),s=sin(yaw)
    const target=vec(),best=vec()
    let bestScore=-Infinity
    for (const a of [0,.35,-.35,.85,-.85,1.27,-1.27,PI,2.7,-2.7,1.79,-1.79]) {
      const dx=radius*preferred*cos(a), dz=back+radius*sin(a)
      const q=resolveMove(p.x+c*dx+s*dz,p.z-s*dx+c*dz,p.x,p.z,r)
      target.set(q.x,heightAt(q.x,q.z),q.z)
      const along=(target.x-p.x)*c-(target.z-p.z)*s
      const behind=(target.x-p.x)*s+(target.z-p.z)*c
      // A flatter patch across Rowan's back cannot compete with an
      // accessible stirrup on this side. Test the resolved position,
      // since a wall can slide a nominally good candidate inwards.
      if(flank){
        if(along*preferred<horseRadius||abs(behind-back)>.38)continue
      }else if(separation(position.x-q.x,position.z-q.z,s,c)<horseRadius)continue
      const score=Math.min(abs(along),radius)*2.1+Math.min(gap(p,q),radius+abs(back))*.65
        -abs(behind-back)*.96-abs(target.y-p.y)*2.3+(along*preferred>0?.39:0)
      if(score>bestScore) {
        bestScore=score
        best.copy(target)
      }
    }
    return bestScore===-Infinity?null:best
  }

  function reset(seated,heading) {
    riding=seated
    seat=seated?1:0
    pace=called=waited=effort=approachSpeed=onFoot=0
    animal.userData.stirrupLoad=0
    animal.userData.vaultQ=animal.userData.vaultSide=0
    task=null
    calling=false
    if(seated)mount.copy(position)
    else mount.set(1.775,heightAt(1.775,-14.21),-14.21)
    animal.rotation.y=seated?heading:.216
    mare.reset()
  }

  function begin(heading,align=false) {
    if(align&&abs(delta(animal.rotation.y,heading))>.46)return false
    const a=align?heading:animal.rotation.y
    const sign=Math.sign((position.x-mount.x)*cos(a)-(position.z-mount.z)*sin(a))||-1
    // Stand within arm's reach of both the pommel and cantle. The boot
    // which stays on the ground pushes from this spot, even as the hips
    // move across the stirrup. Sample its height separately on a slope.
    const preferred=riding?-1:sign
    const beside=s=>nearby(mount,a,.811,.331,s,.387+.119*s,true)
    const first=beside(preferred)
    const stance=first||beside(-preferred)
    if(!stance)return false
    const flank=first?preferred:-preferred
    const x=-flank*.122,z=.036-flank*.119
    const foot=vec(stance.x+cos(a)*x+sin(a)*z,0,stance.z-sin(a)*x+cos(a)*z)
    foot.y=heightAt(foot.x,foot.z)+.115
    const distance=gap(position,stance)
    // A rider arriving backwards must turn beside the shoulder before
    // reaching across it. Sample the slope toward the mare's front feet.
    const twist=delta(a,heading)
    const turnAt=mix(.243,.191,range(abs(twist),.1,.78))
    const dx=.63*sin(a),dz=.63*cos(a)
    const fall=.5*(heightAt(mount.x+dx,mount.z+dz)-heightAt(mount.x-dx,mount.z-dz))
    const descent=flank<0?range(fall,.01,.30):0
    // Close a long gap on foot. Reach the shoulder before lifting the
    // near boot, leaving a full weight-bearing step on the far side.
    const long=riding?0:range(distance,.46,1.24)
    const bend=vec()
    if(long>0){
      // From directly in front or behind, arc around the shoulder or
      // haunch before walking alongside. Check room for that arc too.
      const c=cos(a),s=sin(a),x=position.x-mount.x,z=position.z-mount.z
      const along=s*x+c*z
      const close=range(flank*(c*x-s*z),.888,.327)
      const width=flank*close*(along<0?.343:.269)
      // Near an end of the capsule, start tangentially. The initial
      // derivative of walkTo includes four times the midpoint offset.
      const fore=s*(stance.x-position.x)+c*(stance.z-position.z)
      const back=-.264*fore*close*range(abs(along),2.31,1.67)
      const midX=.5*(position.x+stance.x),midZ=.5*(position.z+stance.z)
      const arc=resolveMove(midX+c*width+s*back,midZ-s*width+c*back,position.x,position.z,.331)
      bend.set(arc.x-midX,clamp(heightAt(arc.x,arc.z)-.5*(position.y+stance.y),-.14,.14),arc.z-midZ)
    }
    if(!riding){
      // A blocked approach can move the middle of the arc inwards.
      // Check the whole walk against the same capsule used beside idle
      // Rowan. A caller already close to her may step out to the iron.
      const c=cos(a),s=sin(a)
      const count=Math.max(4,Math.ceil((distance+4*bend.length())/.046))
      let bow=0
      let clearance=horseRadius
      for(let j=0;j<=count;j++){
        const u=j/count,f=4*u*(1-u)
        const x=mix(position.x,stance.x,u)+bend.x*f-mount.x
        const z=mix(position.z,stance.z,u)+bend.z*f-mount.z
        const radius=separation(x,z,s,c)
        if(!j&&flank===sign)clearance=Math.min(radius,clearance)
        if(radius<clearance-.00001){
          // Out of line with her shoulder or haunch, the missing
          // lateral space is determined by the rounded end of the body.
          // Bow the walk outwards while leaving both endpoints planted.
          if(!f||flank!==sign)return false
          const along=x*s+z*c
          const tail=along-clamp(along,shoulder,haunch)
          const width=Math.sqrt(Math.max(0,clearance*clearance-tail*tail))
          bow=Math.max(bow,(width-flank*(x*c-z*s))/f+.006)
        }
      }
      if(bow>0){
        if(bow>.265)return false
        bend.x+=flank*bow*c
        bend.z-=flank*bow*s
        let px=position.x,pz=position.z
        for(let j=1;j<=count;j++){
          const u=j/count,f=4*u*(1-u)
          const x=mix(position.x,stance.x,u)+bend.x*f
          const z=mix(position.z,stance.z,u)+bend.z*f
          const resolved=resolveMove(x,z,px,pz,.331)
          if(hypot(resolved.x-x,resolved.z-z)>.002)return false
          px=x;pz=z
        }
        bend.y=clamp(heightAt(.5*(stance.x+position.x)+bend.x,.5*(stance.z+position.z)+bend.z)-
          .5*(stance.y+position.y),-.14,.14)
      }
    }
    side=flank
    // Allow a full weight transfer per step on short approaches. A
    // quarter turn at the shoulder cannot fit into a single shuffle.
    const span=distance+1.58*bend.lengthSq()/Math.max(.4,distance)
    const reverse=range(abs(twist),.119,3.04)
    const alignBy=.191-.054*long
    const cross=range(span,.076,.491)
    const ready=Math.max(.191*2.32+.281*cross+.361*reverse,.191*2.32+span*.625,.191*2.32+.643*reverse)
    // A lower outside step means a higher reach to the tread. Take
    // a little longer over the transfer on that side, in both directions.
    const drop=heightAt(stance.x+.122*flank*cos(a)+(.036+flank*.119)*sin(a),
      stance.z-.122*flank*sin(a)+(.036+flank*.119)*cos(a))
    const relief=Math.max(.72*long*(riding?0:1),range(mount.y-drop,.015,.241))
    const settle=(.032+(flank>0?.067:0))*relief+(flank>0?.066:0)
    task={time:0,progress:0,settle,up:!riding,from:position.clone(),stance,foot,heading,animalYaw:animal.rotation.y,to:a,
      bend,walkTo,twist,fall,descent,carry:0,covered:0,steps:0,turnBy:mix(turnAt,alignBy,.817*long),
      duration:riding?2.03:2.32,alignBy,
      approachTime:riding?0:ready-alignBy*2.32}
    if(!riding&&!align&&onFoot>.14){
      const dx=stance.x-position.x+4*bend.x,dz=stance.z-position.z+4*bend.z
      const speed=-onFoot*(sin(heading)*dx+cos(heading)*dz)
      const time=task.alignBy*task.duration+task.approachTime
      task.carry=clamp(speed*time/Math.max(.145,dx*dx+dz*dz),0,2.65)
    }
    onFoot=0
    if(!riding)play('whinny',mount,.42,.93)
    calling=false
    return true
  }

  const anchor=vec()
  let path=[],bearing=0,replan=0,retries=0
  function plan(heading,first=false) {
    const point=meeting()
    anchor.copy(point)
    bearing=heading
    replan=waited=0
    // The idle horse keeps her actual position on a local recall, even
    // behind a tree. A distant chapter may instead need an unseen entry.
    const entry=first&&gap(position,mount)>24
      ?distantEntry(world,camera,point,position,heading,mount):null
    if(entry){
      mount.copy(entry.candidate)
      path=entry.path
      animal.rotation.y=atan2(mount.x-path[0].x,mount.z-path[0].z)
    }else{
      const flank=Math.sign((mount.x-point.x)*cos(heading)-(mount.z-point.z)*sin(heading))||1
      path=callPath(world,position,mount,point,heading,flank)
    }
    path=roundBends(world,position,mount,path)
    calling=path.length>0
  }

  function request(heading) {
    if(task)return
    if(calling) { calling=false;return }
    if(riding||gap(position,mount)<2.46) {
      begin(heading)
      return
    }
    play('whistle',position,.94)
    called=approachSpeed=retries=0
    plan(heading,true)
  }

  function advanceCall(dt,heading) {
    called+=dt
    if(called<.347){pace=damp(pace,0,12,dt);return}
    replan+=dt
    if(replan>.28&&(gap(anchor,meeting())>.36||abs(delta(bearing,heading))>.48)){
      plan(heading)
      if(!calling)return
    }
    while(path[0].carry&&gap(mount,path[0])<.014)path.shift()
    const goal=path[0],next=path[1],distance=gap(mount,goal)
    const yaw=animal.rotation.y
    const arrived=distance<.014
    let toward=arrived?goal.pivot??heading:atan2(mount.x-goal.x,mount.z-goal.z)
    if(!arrived){
      if(goal.turnIn)toward+=goal.turnIn*range(goal.lengthIn-distance,.226,0)
      if(goal.turnOut)toward+=goal.turnOut*range(distance,.226,0)
    }
    const error=delta(yaw,toward)
    const rate=mix(3.79,1.86,range(pace,1.7,6.3))
    const arc=Math.min(rate,Math.sqrt(27*abs(error)))*dt
    const facing=yaw+clamp(error,-arc,arc)
    const s=sin(facing),c=cos(facing)
    const room=separation(position.x-mount.x,position.z-mount.z,s,c)
    if(room>=horseRadius)animal.rotation.y=facing
    if(arrived){
      approachSpeed=0
      pace=damp(pace,0,12,dt)
      if(next){
        if(goal.pivot==null||abs(error)<.04||room<horseRadius)path.shift()
        return
      }
      if(pace<.83&&called>.25){
        if(begin(heading,true))return
        if(room<horseRadius||abs(error)<.04)calling=false
      }
      return
    }

    // Brake into a short corner, stand for an about-turn and wait until
    // the shoulders face the next stride before resuming forward motion.
    const exit=goal.carry||0
    const brake=exit?Math.max(0,distance-.236):distance
    const cruise=Math.min(6.32,Math.sqrt(exit*exit+15.8*brake))
    const ready=range(abs(error),.44,.088)*range(called,.347,.692)
    approachSpeed+=clamp(cruise*ready-approachSpeed,-9.36*dt,8.86*dt)
    // Carry unused stride across samples of one curve, including at
    // low frame rates. Stop exactly at a pivot or at the receiving boot.
    let step=dt*approachSpeed*range(abs(error),.49,.21)
    let used=0,d=distance,at=mount
    while(path[used].carry&&step>d){
      step-=d
      at=path[used++]
      d=gap(at,path[used])
    }
    const f=Math.min(1,step/Math.max(.00001,d))
    const dx=mix(at.x,path[used].x,f)-mount.x,dz=mix(at.z,path[used].z,f)-mount.z
    const target=world.resolveMove(mount.x+dx,mount.z+dz,mount.x,mount.z,.52)
    const x=target.x-mount.x,z=target.z-mount.z
    const safe=room>=horseRadius&&separation(position.x-target.x,position.z-target.z,s,c)>=horseRadius
    const advance=-x*s-z*c
    // At a sharp obstacle edge the solver can shorten one component
    // of a stride. Accept a glancing step only while still moving ahead.
    const moved=hypot(x,z)
    const progress=safe&&advance>=0&&(hypot(x-dx,z-dz)<.007||moved<=hypot(dx,dz)&&advance>.44*moved)
    const length=progress?moved:0
    if(progress){
      mount.set(target.x,heightAt(target.x,target.z),target.z)
      if(used)path.splice(0,used)
    }
    pace=damp(pace,dt?length/dt:0,9,dt)
    waited=!safe||length<step*.39?waited+dt:0
    if(waited>.23){
      if(++retries>2){calling=false;return}
      plan(heading)
    }
  }

  function transition(dt) {
    task.time+=dt
    // Extra time is spent walking beside the mare. Once the boot is
    // at the iron, the spring and swing keep their original timing.
    const readyAt=task.alignBy*task.duration+task.approachTime
    const prior=task.progress
    const phase=task.time<readyAt?task.alignBy*task.time/readyAt:
      (task.time-task.approachTime)/task.duration
    const ease=task.settle/task.duration
    const start=task.up?.094:.708
    const p=task.progress=clamp(phase-ease*range(phase,start,start+.198+ease))
    const load=task.up?.426:.353
    if(prior<load&&p>=load)play('leather',mount,1.2,.82)
    const q=task.up?p:1-p
    // The far toe takes the first landing. The boot that stayed in
    // the near iron joins it half a second later. Cross each beat only
    // once even if a single frame spans the contact.
    task.landed=!task.up?(prior<.581&&p>=.581?-side:prior<.822&&p>=.822?side:0):0
    const near=task.up?.36:.678,far=task.up?.936:.086
    if(prior<near&&p>=near)play('stirrup',mount,.174,.89)
    if(prior<far&&p>=far)play('stirrup',mount,.135,1.034)
    animal.userData.vaultQ=q
    animal.userData.vaultSide=p<1?side:0
    animal.userData.stirrupLoad=side*range(q,.34,.543)*range(q,.885,.605)
    const lift=range(q,.347,.714)
    const swing=range(q,.458,.885)
    animal.rotation.y=task.animalYaw+delta(task.animalYaw,task.to)*range(p,0,.43)
    const heading=task.heading+delta(task.heading,task.to)*range(p,0,task.turnBy)
    if(task.up){
      const t=clamp(q/task.alignBy)
      const brake=.6+.4*Math.exp(-9*t)
      task.covered=range(t,0,1)+task.carry*t*(1-t)*(1-t)*brake
      task.walkTo(position,task.covered)
    }else position.copy(task.stance)
    const ground=position.y
    const reachIn=range(q,.204,.327)*range(q,.514,.385)
    const bank=clamp(mount.y-task.stance.y,0,.184)
    // Keep the knee clear of the shoulder. Stand a little aft to lift
    // the boot behind the iron, then come forward as the toe slides in.
    const forward=range(q,.315,.412)
    const clear=range(q,.169,.269)*range(q,.448,.37)
    // On a downhill traverse the iron can be level with the waist.
    // Keep the weight farther back until the supporting leg extends.
    const slope=range(bank,.011,.131)*range(task.fall,.015,.206)
    const brace=.104*slope*range(q,.244,.389)*range(q,.574,.452)
    // Keep the stagger of the standing gait until the toe is anchored.
    // Moving the root earlier would drag the heel on the last step down.
    const stagger=(task.stance.x-mount.x)*sin(task.to)+(task.stance.z-mount.z)*cos(task.to)
    const gather=.042-stagger+.058*range(q,.162,.288)*(1-forward)
    const behind=(gather-.072*forward+.026*clear+brace)*range(q,.217,.387)
    position.x+=sin(task.to)*behind
    position.z+=cos(task.to)*behind
    position.lerp(mount,(.018-.258*bank)*reachIn+.336*lift+.664*swing)
    position.y=mix(ground,mount.y,lift)
    // A short bend of the supporting knee precedes the push. Coming off,
    // flex it on landing before straightening beside Rowan.
    effort=range(q,.176,.472)*(1-range(q,.689,.974))
    position.y-=(task.up?.037:.051)*(1-3.6*bank)*range(q,.217,.356)*range(q,.498,.366)
    seat=lift
    pace=damp(pace,0,8,dt)
    if(p>=1) {
      riding=task.up
      task=null
      effort=0
      if(riding)position.copy(mount)
    }
    return heading
  }
  function follow(dt,heading,speed) {
    if(task)return
    onFoot=riding||calling?0:speed
    if(riding) {
      animal.rotation.y=heading
      mount.copy(position)
      pace=speed
    } else if(calling)advanceCall(dt,heading)
    else pace=damp(pace,0,10,dt)
  }
  return {reset,request,transition,follow,
    get approach(){return task?.up?task:null},
    get pushFoot(){return task?.foot},
    get landed(){return task?.landed||0},
    // Compare the actual take-off stone with the height of the rear
    // saddle rim. The last step faces either way on a traverse.
    get stepUp(){return task?mount.y+.115-task.foot.y+task.fall*(task.fall>0?1.23:.674):0},
    get descent(){return task?.descent||0},
    get progress(){return task?(task.up?task.progress:1-task.progress):seat},
    get calling(){return calling},get busy(){return !!task},get riding(){return riding},
    get seat(){return seat},get pace(){return pace},get exertion(){return effort},get side(){return side}}
}
