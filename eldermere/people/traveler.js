import { basket, straps, handbell } from './traveler-creel.js'
import { legParts } from './traveler-boots.js'
import { cloak, overSkirt, sleeveParts } from './traveler-weave.js'
import { Cut } from './traveler-cut.js'
import { face } from './traveler-portrait.js'
export { hat, face } from './traveler-portrait.js'
import { rider, stirrup } from './rider.js'
import { gestures, hands } from './gestures.js'
import { mantle, hemDrape, ferrule, spring } from './drape.js'
import { footing } from './footing.js'
import * as THREE from 'three'
import { TAU, mix, clamp, range, damp, joint, vec } from './etch.js'

const { sin, cos, sqrt } = Math

const wayfarer={face, cloak, sleeveParts, overSkirt, legParts, basket, handbell, straps}

function arm(parent,mat,s,outfit) {
  const top=joint(parent,'Sleeve',s*.237,.432,0)
  top.rotation.order='YXZ'
  const {upper,cuff}=outfit.sleeveParts(s)
  upper.mount(top,mat,'Linen shoulder')
  const fore=joint(top,'Elbow',0,-.279,0)
  cuff.mount(fore,mat,'Deep cuff')
  return {top,fore,s,...hands(fore,mat,s)}
}

function skirt(parent,mat,outfit) {
  return hemDrape(outfit.overSkirt().mount(parent,mat,'Vented skirts'))
}

const axis=vec(0,-1,0)
function limb(parent,mat,s,outfit) {
  const thigh=joint(parent,'Stride',s*.103,0,0)
  const sections=outfit.legParts(s)
  sections.thigh.mount(thigh,mat,'Breeches')
  const shin=joint(parent,'Knee')
  sections.shin.mount(shin,mat,'Spats and boot shaft')
  const foot=sections.boot.mount(parent,mat,'Sole')
  const knee=vec(),ankle=vec(),direction=vec(),pole=vec()
  const mounted=new THREE.Quaternion()
  function pose(target,riding,ride,saddle,pelvis) {
    const twist=(ride.hipTurn??ride.turn)*.92+pelvis
    thigh.position.set(.103*s*cos(twist),0,-.103*s*sin(twist))
    ankle.copy(target.local)
    const seat=stirrup(ankle,mounted,ride,saddle,riding,s,target)||0
    ankle.sub(parent.position)
    direction.subVectors(ankle,thigh.position)
    const d=Math.max(.115,Math.min(.888,direction.length()))
    direction.normalize()
    ankle.copy(thigh.position).addScaledVector(direction,d)
    const flex=sqrt(.445*.445-.25*d*d)
    knee.copy(thigh.position).addScaledVector(direction,d*.5)
    const out=mix(.094,1.26,seat)
    pole.set(s*out-sin(twist)*1.42,0,-cos(twist))
    if(saddle?.busy&&!saddle.flight){
      const q=ride.progress
      const sweep=s!==saddle.side?range(q,.473,.674)*range(q,.911,.793):0
      pole.x=mix(pole.x,s*.83,sweep)
      pole.y=sweep*.124
      pole.z=mix(pole.z,-.219,sweep)
    }
    pole.addScaledVector(direction,-pole.dot(direction)).normalize()
    knee.addScaledVector(pole,flex)
    ride.adjustKnee?.(knee,thigh.position,ankle,s,seat,flex)
    thigh.quaternion.setFromUnitVectors(axis,direction.subVectors(knee,thigh.position).normalize())
    shin.position.copy(knee)
    shin.quaternion.setFromUnitVectors(axis,direction.subVectors(ankle,knee).normalize())
    foot.position.copy(ankle)
    foot.quaternion.copy(target.rotation)
    if(seat)foot.quaternion.slerp(mounted,seat)
  }
  return {pose,foot,shin}
}

// Costumes supply only the tailored meshes. The motion, contact points,
// carried objects and the actor API are shared by both travellers.
export function traveler(parent,mat,outfit=wayfarer) {
  const root=joint(parent,'The wayfarer')
  const hips=joint(root,'Hips'), body=joint(hips,'Spine')
  const b=new Cut(), beard=new Cut(), pannier=new Cut()
  const edge=outfit.cloak(b)
  outfit.face(beard,false)
  const staff=outfit.basket(pannier)
  const vest=b.mount(body,mat,'Traveling cloak')
  const head=beard.mount(body,mat,outfit.headName||'Felt hat')
  head.position.set(0,.663,-.022)
  const load=pannier.mount(body,mat,outfit.packName||'A willow creel')
  const bell=outfit.handbell(load,mat)
  body.scale.x=outfit.width??1.113
  load.scale.x=.96
  load.position.set(0,.213,outfit.carry??.262)
  const hem=skirt(hips,mat,outfit)
  const arms=[arm(body,mat,-1,outfit),arm(body,mat,1,outfit)]
  const legs=[limb(hips,mat,-1,outfit),limb(hips,mat,1,outfit)]
  const seated=rider(root)
  const soles=footing(root,legs)
  const motion=gestures(body,head,load,bell,arms)
  const wrap=mantle(vest,edge,root,body,head,load,bell,hem,outfit.straps(load,mat))
  // The chest comes over the ball of the boot a beat after the hips
  // start moving. Filter only changes of load, preserving the rhythm
  // of the source performance and all deliberate riding gestures.
  const align=new THREE.Quaternion(),stance=new THREE.Euler()
  const incline=spring(31,.887)
  let relaxed=1
  const liftStaff=ferrule(staff,load,bell)
  function pose(t,dt,speed,riding,horse,ground,step,look=0,bow=0,lean=0,saddle,tilt=0,whistle=0,ring=0,story,arrival=0) {
    const moving=range(speed,.01,.69), run=range(speed,1.85,4.21)
    const gait=soles.update(dt,run,ground,riding,saddle,arrival)
    const a=gait.phase*TAU,walking=(1-riding)*gait.weight,form=gait.form
    relaxed=dt?damp(relaxed,1-moving,moving>.08?11.3:4.51,dt):1-moving
    const hipsY=gait.height
    const ride=seated(horse,saddle,riding)
    motion.ride=ride
    const seatY=ride.seat.y
    const breath=sin(2.18*t+.7)
    const push=incline(gait.push,saddle?.busy||riding?0:dt)
    hips.position.set(mix(gait.x,ride.seat.x,riding),mix(hipsY,seatY,riding),mix(gait.z,ride.seat.z,riding))
    if(ride.vault)ride.support?.(hips.position,gait)
    body.rotation.set(form.lean-.011*breath-bow*.275-.091*push+
      riding*(horse.pitch*.44+ride.fold),form.yaw+.167*gait.anticipate+look*.158+ride.turn*1.04,
      form.roll+.008*breath+lean*(.081+.104*run*(1-riding))+riding*horse.bank*.68)
    body.position.y=.005*breath
    if(arrival>0){
      hips.position.x-=.035*arrival
      body.rotation.x-=.071*arrival
      body.rotation.y-=.136*arrival
      body.rotation.z+=.011*arrival
    }
    const effort=saddle?.exertion||0
    body.rotation.x-=.306*effort
    if(saddle?.flight)body.rotation.x-=riding*(.102+.116*saddle.wind)
    body.rotation.z+=.314*effort*(saddle?.side||1)
    head.rotation.set(.017*breath+.057*push-.728*(form.lean+.012)+.017*walking*sin(a*2)+bow*-.196+riding*(-.729*ride.fold-.292*horse.pitch)+tilt,.728*look+.486*gait.anticipate+.046*sin(t*.86)-body.rotation.y*.52,
      .014*cos(t*1.33)-body.rotation.z*.47)
    if(ride.vault){
      // Carry the breastbone toward the fork before pushing up. The
      // shoulders face the saddle while the pelvis is still on the ground.
      const q=ride.progress,s=ride.side
      const plant=range(q,.138,.327)*range(q,.964,.707)
      const turn=range(q,.769,.432)
      const pitchTo=-.087+.363*range(q,.187,.319)+.634*range(q,.408,.657)-.093*range(q,.706,.949)
      align.setFromEuler(stance.set(-pitchTo,s*(.19+1.075*turn),s*(.071-.10*turn),'YXZ')).premultiply(ride.rotation)
      body.quaternion.slerp(align,plant)
      align.setFromEuler(stance.set(.63*pitchTo,-s*.128*turn,.041*s*turn,'YXZ'))
      head.quaternion.slerp(align,plant)
    }
    load.rotation.set(.035+.014*walking*cos(a*2)+.025*riding*ride.impact,.023*sin(a)*walking,.026+.024*sin(a-.41)*walking)
    load.position.y=.216-.006*walking*sin(a*2)-.012*riding*ride.impact
    bell.rotation.set(.132*walking*cos(a+.76)+.167*riding*ride.impact+ring*.33,0,
      .026+.112*walking*sin(a*2)+.032*sin(t*3.5)-1.1*ring)
    hem[0]=walking*sin(a-.33)+.036*sin(3.14*t)
    hem[1]=walking*(.26+.55*run+.17*sin(a*2))
    hem[2]=riding
    if(arrival>0){
      head.rotation.y+=.052*arrival
      head.rotation.x+=.065*arrival
      load.rotation.z+=.023*arrival
      hem[0]-=.602*arrival
    }
    wrap.update(t,dt,gait,a,speed,walking,run,riding,effort,saddle?.flight?saddle:null,ride,lean)
    for(let i=0;i<2;i++){
      const {top,fore,s}=arms[i]
      const resting=(i===0?1:0)*relaxed*(1-riding)
      const pitch=i?form.right:form.left
      const outward=i?form.rightOut:form.leftOut
      const bend=i?form.rightBend:form.leftBend
      const swivel=i?form.rightTurn:form.leftTurn
      top.rotation.set(mix(-.19+.022*breath,pitch,walking)-resting*.317+riding*.096,
        s*mix(.063+riding*.36,swivel,walking),s*mix(.098+.088*riding,outward,walking),'XZY')
      fore.rotation.set(mix(.273+.967*riding,bend,walking)+bow*.44+resting*1.378,0,
        -s*(.095+.119*riding)*(1-walking))
      // Give the glove room at the belt as the arm comes to rest.
      const hanging=(1-gait.weight)*(1-riding)
      const u=(gait.phase+.55+.5*i)%1+.45
      const drive=range(gait.push,.01,.14)*range(speed,3.06,3.92)*range(u,.51,.63)*range(u,.89,.74)
      top.rotation.z+=s*(i?.087:.061)*hanging
      top.rotation.y-=s*(.162*hanging+.081*drive*(1-riding))
      top.rotation.x+=.391*effort
      if(arrival>0){
        top.rotation.x+=s*.192*arrival
        fore.rotation.x-=(i===0?.16:.048)*arrival
      }
      fore.rotation.x=mix(fore.rotation.x,.825,effort)
      const f=gait.feet[i]
      legs[i].pose(f,riding,ride,saddle,form.pelvis)
      if(step&&saddle?.landed===f.side){
        const c=f.side===saddle.side?f.anchor:saddle.pushFoot
        step(f.side,c.x,c.z,f.yaw,f.side===saddle.side?.456:.867)
      }else if(f.step&&step&&riding<.22)step(f.side,f.anchor.x,f.anchor.z,f.yaw)
    }
    motion.pose(t,dt,speed,riding,effort,story,whistle,horse,saddle,ride,gait)
    liftStaff(dt,ground,riding,effort,saddle)
    wrap.shoulders(motion,arms,legs,riding)
  }
  return {root,head,pose,pack:load,bell,soles:soles.feet,motion,palms:arms.map(a=>a.grip)}
}
