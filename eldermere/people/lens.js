import { vec, clamp, delta } from './etch.js'
const { abs, sin, cos, min, hypot, atan2, PI }=Math

// A short arm is normally enough to avoid a tree. In a deep fork between
// trunks or under a broad cap, try another sightline before allowing the eye
// to move through a character. The player's steering heading is unchanged.
export function alternateLens(cameraDistance) {
  const test=vec(),origin=vec(),from=vec(),to=vec(),lastEye=vec(),lastAim=vec()
  const eye=vec(),aim=vec(),start=vec(),end=vec()
  const axis=vec(),velocity=vec(),probe=vec()
  const turns=[0,.43,-.43,.91,-.91,1.48,-1.48,2.14,-2.14,3.14]
  // Between the market stalls the first clear shoulder can be on
  // the opposite side of a wall. Pick the nearest clear bearing at
  // progressively wider angles, probing both sides at the same rate.
  const sweepRates=[0,1,-1,2,-2,3,-3,4.5,-4.5,6,-6,9,-9,13,-13,19,-19,28,-28,42,-42,63,-63,94,-94]
  const shift=vec(),predict=vec(),anchor=vec(),bearing=vec(),bestEye=vec(),sample=vec()
  function corner(player,target,dt){
    if(dt<=0)return
    // When the arm is short, use the traveller's actual shoulder. A lagging
    // pivot can miss the very corner the traveller has just rounded.
    anchor.set(player.x,clamp(aim.y,lastAim.y-5*dt,lastAim.y+5*dt),player.z)
    const weight=clamp((lastEye.distanceTo(lastAim)-3.56)*.314,0,1)
    anchor.x+=(target.x-player.x)*weight
    anchor.z+=(target.z-player.z)*weight
    // The gap to the damped pivot estimates the next fifth of a second.
    shift.subVectors(player,target).setY(0).multiplyScalar(2.37)
    predict.copy(anchor).add(shift)
    const lead=cameraDistance(anchor,predict)===Infinity
    sample.subVectors(eye,aim).add(anchor)
    if(sample.distanceTo(lastEye)<18*dt){
      if(cameraDistance(anchor,sample)===Infinity&&(!lead||cameraDistance(predict,sample.add(shift))===Infinity)){
        eye.sub(aim).add(anchor)
        aim.copy(anchor)
        return
      }
    }
    start.subVectors(lastEye,lastAim)
    end.subVectors(eye,aim)
    const oldYaw=atan2(start.x,start.z),desired=atan2(end.x,end.z)
    const oldPitch=atan2(start.y,hypot(start.x,start.z))
    const nextPitch=atan2(end.y,hypot(end.x,end.z))
    const u=oldYaw+clamp(delta(oldYaw,desired),-3.47*dt,3.47*dt)
    const v=oldPitch+clamp(nextPitch-oldPitch,-1.82*dt,1.82*dt)
    const previous=start.length()
    const targetRadius=clamp(end.length(),previous-11*dt,previous+9*dt)
    let best=Infinity
    const leadCost=dt*6.9
    for(const rate of sweepRates){
      const offset=rate*dt
      if(abs(offset)>best||abs(offset)>PI)break
      const theta=u+offset
      bearing.set(cos(v)*sin(theta),sin(v),cos(v)*cos(theta))
      sample.copy(anchor).addScaledVector(bearing,targetRadius)
      const safe=min(targetRadius,cameraDistance(anchor,sample))
      const ahead=lead?cameraDistance(predict,sample.add(shift)):Infinity
      const radius=min(safe,Math.max(previous-12*dt,ahead+.8))
      if(radius<.81)continue
      const turn=abs(offset)+Math.max(0,abs(offset)-4*dt)*1.21
      const cost=turn+.302*(targetRadius-radius)+min(leadCost,Math.max(0,radius-ahead)*.17)
      if(cost>=best)continue
      best=cost
      bestEye.copy(anchor).addScaledVector(bearing,radius)
    }
    if(best!==Infinity){
      eye.copy(bestEye)
      aim.copy(anchor)
    }
  }
  let active=false,hold=0
  return function fit(position,target,player,seat,yaw,pitch,dt,snap,free) {
    if(snap)active=false
    const length=position.distanceTo(target)
    const close=length<1.94
    const street=free&&!snap&&seat<.01&&player.z< -198&&player.z> -232&&abs(player.x)<51.5
    if(!close&&!active&&(!street||position.distanceTo(lastEye)<18*dt&&length>6.56)){
      lastEye.copy(position)
      lastAim.copy(target)
      return
    }
    hold=close?.374:Math.max(0,hold-dt)
    eye.copy(position)
    aim.copy(target)
    if(close) {
      let best=length-.02
      const heights=[target.y,player.y+1.014,player.y+2.78+.3*seat]
      const pitches=[clamp(pitch,-.834,.522),-.574,-1.086]
      search:for(const du of turns) {
        const x=sin(yaw+du),z=cos(yaw+du)
        for(const v of pitches)for(const y of heights) {
          origin.set(target.x,y,target.z)
          const penalty=abs(du)*.819+abs(v-pitch)*.517+abs(y-target.y)*.341
          if(3.37-penalty<best)continue
          test.set(x*cos(v),-sin(v),z*cos(v)).multiplyScalar(3.37).add(origin)
          const reach=min(3.37,cameraDistance(origin,test))
          if(reach<1.42)continue
          test.lerp(origin,1-reach/3.37)
          if(hypot(test.x-player.x,test.z-player.z)<.77&&test.y<player.y+2.31+.72*seat)continue
          const score=reach-penalty-(active?.179*test.distanceTo(lastEye):0)
          if(score<=best)continue
          best=score
          eye.copy(test)
          aim.copy(origin)
          if(score>2.82)break search
        }
      }
    }
    if(!snap) {
      // Include the very first short frame. Otherwise the eye can jump
      // several metres upward as a mount brushes a rock or a tree.
      const w=1-Math.exp(-7.94*dt)*Math.min(1,hold/.216)
      from.copy(lastAim).lerp(aim,w)
      start.subVectors(lastEye,lastAim)
      end.subVectors(eye,aim)
      const radius=start.length(),goal=end.length()
      const arc=Math.acos(clamp(start.normalize().dot(end.normalize()),-1,1))
      if(arc>.001&&arc<3.14) {
        // Interpolate directions on the unit sphere, so an abrupt drag
        // around a column never cuts the corner through the character.
        const f=min(w,dt*4.8/arc)
        to.copy(start).multiplyScalar(sin((1-f)*arc)).addScaledVector(end,sin(f*arc))
        to.setLength(radius+(goal-radius)*w).add(from)
      } else to.copy(lastEye).lerp(eye,w)
      const d=from.distanceTo(to)
      const safe=min(d,cameraDistance(from,to))
      let limit=safe
      if(dt>.0001) {
        // Fold in the arm before the orbit reaches the edge of a pillar.
        // Predict with the chosen sightline, not just the primary orbit.
        axis.subVectors(to,from).normalize()
        velocity.subVectors(axis,start).multiplyScalar(1/dt)
        for(const delay of [.044,.091,.153,.207]) {
          probe.copy(axis).addScaledVector(velocity,delay).setLength(3.41).add(from)
          limit=min(limit,cameraDistance(from,probe)+delay*4.29)
        }
        limit=min(safe,clamp(limit,radius-10.51*dt,radius+7.436*dt))
      }
      if(limit>.728) {
        aim.copy(from)
        eye.copy(to).lerp(from,1-limit/d)
      } else if(length>.728) {
        aim.copy(target)
        eye.copy(position)
      }
    }
    if(street)corner(player,target,dt)
    active=close||eye.distanceToSquared(position)>.001
    lastEye.copy(eye)
    lastAim.copy(aim)
    position.copy(eye)
    target.copy(aim)
  }
}
