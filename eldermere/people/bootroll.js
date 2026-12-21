import { clamp, mix, range, vec } from './etch.js'
import * as THREE from 'three'

const { sin, cos, abs, min, max, atan2 }=Math
const rotation=new THREE.Euler(0,0,0,'YXZ')
const plane=new THREE.Quaternion(), tilted=new THREE.Quaternion(), pitch=new THREE.Quaternion()
const offset=vec(), tip=vec(), lateral=vec(1,0,0)

// A rocker is a boot rolling on a plane without slipping. At any pitch
// the horizontal translation per radian is exactly the height of the axle
// above the instantaneous contact. Integrate the actual boot outline once.
// The high heel and curved toe can then change contact without skating.
const scale=100, origin=192
function rocker(points) {
  const lift=new Float64Array(origin+69),move=new Float64Array(lift.length)
  function height(a,part=0) {
    const c=cos(a),s=sin(a)
    let h=-Infinity
    for(let i=0;i<points.length;i+=3){
      const z=points[i+2]
      if(part*(z+.041)<0)continue
      h=max(h,s*z-c*points[i+1])
    }
    return h
  }
  // Flat-foot pitch is where both the ball and heel touch.
  let lo=-.142,hi=.091
  for(let i=0;i<14;i++){
    const a=(lo+hi)/2
    if(height(a,-1)>height(a,1))lo=a
    else hi=a
  }
  const rest=(lo+hi)*.5
  for(let i=0;i<lift.length;i++){
    lift[i]=height((i-origin)/scale+rest)
    if(i)move[i]=move[i-1]+(lift[i]+lift[i-1])*(.5/scale)
  }
  // At each attitude retain the vertices that can lie on the lower
  // envelope of the boot, including on a cross-slope. The closely
  // spaced stitches on the uppers need no terrain queries on a road.
  const bands=[]
  for(let i=0;i<=52;i++) {
    const angle=rest+(5*i-origin)/scale,c=cos(angle),s=sin(angle)
    const band=new Set()
    for(const slope of [-.57,-.27,-.095,0,.095,.27,.57]){
      let h=-Infinity
      for(let j=0;j<points.length;j+=3)
        h=max(h,points[j]*slope-points[j+1]*c+points[j+2]*s)
      for(let j=0;j<points.length;j+=3)
        if(points[j]*slope-points[j+1]*c+points[j+2]*s>h-.0008)band.add(j)
    }
    bands.push(band)
  }
  const areas=bands.map((_,k)=>{
    const area=new Set()
    for(let i=max(0,k-4);i<=min(bands.length-1,k+4);i++)
      for(const j of bands[i])area.add(j)
    return [...area]
  })
  return {rest,lift,move,areas,origin,scale}
}

// The full underside is retained for steps. Elsewhere only points close
// enough to the support plane can touch the ground. This also includes
// the turned-up front of the shoe during the runner's high recovery.
export function boot(leg,side) {
  const hull=[],a=leg.foot.geometry.attributes.position
  const seen=new Set()
  for(let i=0;i<a.count;i++)if(a.getY(i)<-.068||a.getZ(i)<-.171||a.getZ(i)>.074){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i)
    const key=[x,y,z].map(v=>Math.round(v*1e5)).join('/')
    if(seen.has(key))continue
    seen.add(key);hull.push(x,y,z)
  }
  return {side,hull,profile:rocker(hull),anchor:vec(),start:vec(),goal:vec(),local:vec(),rotation:new THREE.Quaternion(),
    yaw:0,firstYaw:0,goalYaw:0,air:0,roll:0,step:false,stuck:true,stance:0,
    contact:vec(),slope:new THREE.Quaternion(),heel:0,toe:0,level:0,across:0,
    support:-1,supportX:0,supportZ:0,
    fromAir:0,fromRoll:0,delay:0,settle:0,corner:0,lastX:Infinity,lastZ:Infinity,lastYaw:Infinity}
}

// Turning must steer the ankle, not the virtual flat-foot anchor. During
// the runner's recovery the two can be more than a boot length apart.
export function bootShift({profile,roll}) {
  const {move,origin,scale}=profile
  const u=clamp(roll*scale+origin,0,move.length-1.001),i=Math.floor(u)
  return mix(move[i],move[i+1],u-i)-move[origin]
}

// Keep a point on the heel or forefoot still while the leg turns over it.
// A small amount of rotation stays in the loaded ankle before it pivots.
export function swivel(foot,angle,dt) {
  const old=foot.yaw
  const rel=atan2(sin(angle-old),cos(angle-old))
  const excess=rel-clamp(rel,-.309,.309)
  if(!excess)return
  const radius=-.064+.149*range(foot.roll,.009,.136)-.132*range(-foot.roll,.011,.139)
  foot.yaw+=excess*(1-Math.exp(-dt*28))
  foot.anchor.x+=radius*(sin(old)-sin(foot.yaw))
  foot.anchor.z+=radius*(cos(old)-cos(foot.yaw))
}

// A narrow tread cannot fit the swept length of the whole shoe. The
// loaded heel needs its own margin downhill. When climbing leave room
// at the nose so the rolling toe clears the next vertical face.
export function narrowTread(aim,yaw,reach,ground,up) {
  const s=sin(yaw),c=cos(yaw)
  const back=up?.062:.107,front=up?.262:.216
  let offset=0,best=Infinity
  for(let i=0;i<=24;i++){
    const l=i*.008
    if(l>=best)break
    for(let j=i?-1:1;j<=1;j+=2){
      const d=l*j
      const heel=ground(aim.x+s*(d+back),aim.z+c*(d+back))
      const toe=ground(aim.x+s*(d-front),aim.z+c*(d-front))
      const cost=l+max(0,reach-d-.37)*1.13+max(0,.141-reach+d)*.59
      if(cost<best&&abs(toe-heel)<.035){offset=d;best=cost}
    }
  }
  aim.x+=s*offset
  aim.z+=c*offset
  return best<Infinity
}

// A pivot across a nosing can put one corner of the welt on a different
// step. Keep the loaded point on its tread by moving only as far back
// toward the previous contact as the lip requires.
function keepTread(foot,ground,px,pz,index) {
  tip.fromArray(foot.hull,index).applyQuaternion(tilted)
  const x=px+tip.x,z=pz+tip.z,h=ground(x,z)
  const dx=foot.supportX-x,dz=foot.supportZ-z
  const length=Math.hypot(dx,dz)
  if(!length)return false
  for(let i=1;i<=8;i++){
    const d=min(1,.006*i/length)
    if(abs(ground(x+dx*d,z+dz*d)-h)>.048){
      const correction=min(1,d+.004/length)
      foot.anchor.x+=dx*correction
      foot.anchor.z+=dz*correction
      return true
    }
    if(d===1)break
  }
  return false
}

// The fitted leather is narrower than the proxy at the outside welt.
// A loaded corner needs a little bearing surface as the foot turns.
function bearOnLip(foot,ground,x,z) {
  const h=ground(x,z)
  if(h-foot.mid<.056)return false
  const dx=ground(x+.031,z)-ground(x-.031,z)
  const dz=ground(x,z+.031)-ground(x,z-.031)
  const length=Math.hypot(dx,dz)
  if(length<.056)return false
  const margin=foot.step?.023:.014
  foot.anchor.x+=margin*dx/length
  foot.anchor.z+=margin*dz/length
  return true
}

export function plant(foot,ground,base,angle,probe=false,corner=0,refit=false) {
  const {anchor,yaw,hull,profile}=foot
  const {rest,lift,move}=profile
  const s=sin(yaw),c=cos(yaw),x=anchor.x,z=anchor.z
  const changed=x!==foot.lastX||z!==foot.lastZ||yaw!==foot.lastYaw||ground!==foot.ground
  if(changed) {
    foot.ground=ground
    const fore=ground(x-s*.203,z-c*.203),heel=ground(x+s*.077,z+c*.077)
    const left=ground(x-.059*c-.047*s,z+.059*s-.047*c)
    const right=ground(x+.059*c-.047*s,z-.059*s-.047*c)
    const mid=ground(x-s*.063,z-c*.063)
    foot.level=clamp(atan2(fore-heel,.28),-.477,.477)
    foot.across=clamp(atan2(right-left,.118),-.327,.327)
    foot.toe=fore
    foot.heel=heel
    foot.mid=mid
    foot.break=abs(mid-.5*(fore+heel))>.021||abs(right-left)>.061
    foot.lastX=x
    foot.lastZ=z
    foot.lastYaw=yaw
  }
  const lean=foot.break?0:foot.level*(1-range(foot.air,.007,.093))
  const roll=foot.bank+(foot.break?0:foot.across*(1-range(foot.air,.009,.106)))
  plane.setFromEuler(rotation.set(lean,yaw,roll))
  pitch.setFromAxisAngle(lateral,rest+foot.roll)
  tilted.multiplyQuaternions(plane,pitch)
  const u=clamp(foot.roll*scale+origin,0,lift.length-1.001),i=Math.floor(u)
  const high=mix(lift[i],lift[i+1],u-i)
  const shift=mix(move[i],move[i+1],u-i)-move[origin]
  offset.set(0,high-lift[origin],shift).applyQuaternion(plane)
  const px=x+offset.x,pz=z+offset.z
  if(changed||foot.lastRoll!==foot.roll||foot.lastAir!==foot.air||!foot.stuck) {
    let floor=-Infinity,low=Infinity,contact=-1
    const area=profile.areas[Math.round(u/5)]
    const rough=foot.break||foot.edge&&(corner||
      abs(foot.toe-foot.heel)>.025||abs(ground(px-.25*s,pz-.25*c)-ground(px+.113*s,pz+.113*c))>.028)
    const clear=!probe&&!rough&&!foot.stuck&&foot.elevation+foot.air>max(foot.mid,foot.heel,foot.toe)+.057
    if(rough){
      for(let j=0;j<hull.length;j+=3) {
        tip.fromArray(hull,j).applyQuaternion(tilted)
        low=min(low,tip.y)
        const y=ground(px+tip.x,pz+tip.z)-tip.y
        if(y>floor){floor=y;contact=j}
      }
    } else {
      for(let k=0;k<area.length;k++) {
        tip.fromArray(hull,area[k]).applyQuaternion(tilted)
        low=min(low,tip.y)
        if(!clear)floor=max(floor,ground(px+tip.x,pz+tip.z)-tip.y)
      }
    }
    const previous=foot.support
    foot.support=-1
    if(corner&&foot.stuck&&contact>=0){
      const change=floor+low-foot.floor-foot.low
      if(!foot.step&&previous>=0&&abs(change)>.044&&
        keepTread(foot,ground,px,pz,change>0?contact:previous))
        return plant(foot,ground,base,angle,probe,corner,true)
      tip.fromArray(hull,contact).applyQuaternion(tilted)
      if(!refit&&bearOnLip(foot,ground,px+tip.x,pz+tip.z))
        return plant(foot,ground,base,angle,probe,corner,true)
      foot.supportX=px+tip.x
      foot.supportZ=pz+tip.z
      foot.support=contact
    }
    foot.floor=floor
    foot.low=low
    foot.lastRoll=foot.roll
    foot.lastAir=foot.air
  }
  let floor=foot.stuck?foot.floor+foot.air:max(foot.floor,foot.air+foot.elevation-foot.low)
  if(corner&&!foot.stuck){
    // A reversal can abandon the forecast tread. Approach the step
    // beneath the redirected boot before transferring weight onto it.
    const phase=(foot.previous-foot.launch)/(1-foot.launch)
    floor=mix(floor,min(floor,foot.floor+foot.air),corner*range(phase,.591,.98))
  }
  const dx=px-base.x,dz=pz-base.z,sn=sin(angle),cs=cos(angle)
  foot.local.set(dx*cs-dz*sn,clamp(floor-base.y,-.245,.815),dx*sn+dz*cs)
  foot.rotation.setFromEuler(rotation.set(lean,yaw-angle,roll)).multiply(pitch)
  const support=.422+.403*range(-foot.roll,.041,.534)-.297*range(foot.roll,.013,.181)
  const toeShift=.077-.28*support
  foot.contact.set(x+toeShift*s,mix(foot.heel,foot.toe,support),z+toeShift*c)
  foot.slope.copy(plane)
}
