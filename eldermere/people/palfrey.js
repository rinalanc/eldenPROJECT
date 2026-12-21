import {clamp, mix, range, joint, vec, damp} from './etch.js'
import {strides} from './paces.js'
import {RowanMesh,blendRim} from './rowan-tools.js'
import {trunk,buildLeg,coatFlow} from './rowan-coat.js'
import {buildCrest,train} from './rowan-crest.js'
import {buildHead} from './rowan-face.js'
import {saddlery} from './rowan-tack.js'
import {reins} from './rowan-reins.js'
import {prepareBay,wearBay} from './rowan-bay.js'

const {sin,cos,abs,pow}=Math
const bay=await prepareBay()

export function palfrey(parent,mat) {
  const root=joint(parent,'Rowan, the bay mare')
  const body=joint(root,'Saddle frame')

  const b=new RowanMesh()
  const sockets=trunk(b)
  const saddle=saddlery(b)
  const torso=b.mount(body,mat,'Bay coat and saddle')
  const drape=saddle(torso)
  const legs=sockets.limbs.map(p=>buildLeg(body,mat,p,torso))
  const n=joint(body,'Withers',0,1.36,-.56), h=joint(n,'Poll',0,.49,-.52)
  const {locks,flex}=buildCrest(n,mat,sockets.neck,torso)
  coatFlow(torso.geometry,0,sockets.count)
  blendRim(torso.geometry,sockets.neck.edge,sockets.neck.skin,0)
  for(const p of sockets.limbs){
    coatFlow(p.skin,p.base,p.length)
    blendRim(torso.geometry,p.edge,p.skin,p.start)
  }
  const coat=bay&&wearBay(bay,body,n,mat,torso,sockets)
  const features=buildHead(h,mat)
  const {swish,wave}=train(body,mat)
  const fitReins=reins(body,mat,n,h)
  let reinStep=0
  const gather=(palms,riding,turn=0)=>fitReins(palms,riding,turn,reinStep)
  const seat=vec(),stirrups=[-1,1].map(s=>vec(.47*s,.86,-.13))
  const gait=strides(root,body,legs)
  const muzzle=vec()
  let interest=0,turnEar=0,notice=0
  let grade=0,listen=0,breeze=0,toss=0
  let work=0,breath=0,exhale=-12,lowered=false
  function reset() {
    gait.reset()
    grade=listen=breeze=toss=reinStep=0
    interest=turnEar=notice=0
    work=breath=0
    exhale=-12
    lowered=false
  }
  function pose(t,dt,speed,riding,ground,step,attention) {
    reinStep=dt
    const motion=gait.advance(dt,speed)
    const {phase:a,move,gallop,canter,pivot}=motion
    const trot=motion.trot+canter,yaw=root.rotation.y
    const nod=sin(2*a-.16), rock=sin(a-.34)
    const lift=-.023*cos(2*a+.35)*(1-trot)-.046*cos(2*a-2.58)*motion.trot+canter*(.082*cos(a-.56)-.012*cos(2*a-1.12))
    if(ground) {
      const x=.631*sin(yaw),z=.631*cos(yaw)
      const rise=ground(root.position.x-x,root.position.z-z)-ground(root.position.x+x,root.position.z+z)
      const angle=clamp(Math.atan2(rise,1.262)*.78,-.414,.414)
      grade=dt?damp(grade,angle,10,dt):angle
    }
    const launch=motion.accel||0
    body.rotation.x=grade+.034*launch+move*(.021*nod*(1-canter)+(.082*canter+.027*gallop)*sin(a-.34))
    const rest=(1-move)*(.5+.5*sin(.49*t-.42))
    const shift=.023*rest*sin(1.17*t)
    body.rotation.z=move*.017*rock-.52*shift+clamp(pivot*speed*.011,-.111,.111)
    const pitch=body.rotation.x
    body.position.set(shift+move*.019*rock+1.05*sin(body.rotation.z),move*lift-.016*abs(launch)+.008*sin(t*2.28)+1.154*(1-cos(pitch)),-1.154*sin(pitch))
    // She listens first, then looks across at the caller. Keep the muzzle
    // clear of the reins while a boot is lifting into the near iron.
    const q=root.userData.vaultQ||0,side=root.userData.vaultSide||0
    const dx=attention?attention.point.x-root.position.x:0
    const dz=attention?attention.point.z-root.position.z:0
    const d=Math.hypot(dx,dz)
    const close=attention?range(d,3.35,1.55):0
    const call=attention?range(attention.age,0,.092)*range(attention.age,1.19,.56):0
    const listenTo=(1-riding)*Math.max(close,call,attention?.calling?.83:0,side?range(q,.065,.209):0)
    const target=side?side:clamp((cos(yaw)*dx-sin(yaw)*dz)/Math.max(.471,d)*1.55,-1,1)
    interest=dt?damp(interest,listenTo,listenTo>interest?6.9:3.66,dt):listenTo
    turnEar=dt?damp(turnEar,target*listenTo,12,dt):target*listenTo
    notice=dt?damp(notice,turnEar,5.4,dt):turnEar
    const sniff=(1-move)*(1-riding)*(1-interest)*range(sin(t*.67-.74),-.18,.7)
    n.rotation.x=-.067+.033*sin(t*1.4)-.729*sniff-.105*canter-.057*gallop+move*((.079-.058*trot)*nod-.102*canter*sin(a-.93))-grade*.36
    n.rotation.y=(1-move)*(.108*sin(.84*t)+.046*sin(2.77*t))+.106*pivot
    h.rotation.x=.054+.037*sin(t*1.6)-.19*sniff+move*(-.044*sin(a*2-.48)*(1-canter)+canter*(.098-.076*cos(a)))
    h.rotation.z=.026*sin(t*1.9)+.048*pivot
    h.rotation.y=(1-move)*(.042*sin(1.26*t+.3)+.076*pow(Math.max(0,cos(t*.81)),8))+.037*pivot
    n.rotation.x+=.066*interest+.057*call
    n.rotation.y-=notice*(.156-.098*move)
    h.rotation.y-=notice*(.167-.092*move)
    h.rotation.z+=.038*notice
    // At the web Rowan hangs back, lets her head fall, and flicks an ear
    // toward the sound. Gather the neck before taking the first stride.
    const pause=range(Math.abs(root.position.z+70.88),5.47,1.43)*riding*(1-move)
    listen=!dt?pause:damp(listen,pause,move>0?6.6:2.43,dt)
    n.rotation.x-=listen*(.526+.094*cos(1.21*t+.732))
    n.rotation.y-=.086*listen
    h.rotation.x+=listen*(.078+.057*sin(t*1.151))
    h.rotation.z-=listen*.047
    const flick=pow(Math.max(0,sin(t*1.523+.51)),19)
    const blink=pow(Math.max(0,cos(1.917*t+.59*sin(2.3*t))),88)
    features[0]=flick*.817+.079*(1+sin(t*2.77))+.082*trot
    features[1]=pow(Math.max(0,sin(t*1.062-.415)),22)*.85+.057*(1+cos(1.32*t))
    features[1]+=.353*listen*(.7+.3*sin(t*4.16))
    const swivel=.436+.289*call
    features[0]=mix(features[0],.157+swivel*clamp(-turnEar),interest)
    features[1]=mix(features[1],.157+swivel*clamp(turnEar),interest)
    features[2]=blink
    // The nostrils and flank share a breath. After cantering they
    // continue to work for a few seconds as she recovers at a walk.
    const effort=range(speed,.84,8.46)
    work=dt?damp(work,effort,work<effort?1.13:.292,dt):effort
    breath=dt?breath+dt*(1.914+work*2.81):t*1.914
    const draw=mix(cos(breath),cos(a-.7),canter)
    // Holding a glance between the ear flicks, then following a turn.
    const glance=.374*sin(1.733*t)+.581*Math.tanh(6.13*sin(.963*t-.611))
    features[4]=(1-blink)*clamp((1-.81*move)*glance*(1-.76*interest)+.68*abs(turnEar)-.421*listen+.163*pivot,-1,1)
    // Lag along the crest changes as individual locks clear the neck.
    const billow=move*(.31+.36*trot+.28*gallop)
    breeze=dt?damp(breeze,billow,7.6,dt):billow
    toss=dt?damp(toss,.2*nod*(1-canter)+.39*rock*canter-.39*n.rotation.x,14.2,dt):0
    const ripple=.092+.69*breeze+.32*toss
    locks[0]=.08*sin(t*2.7)+breeze+move*toss
    locks[1]=ripple*sin(1.36*t+2*a)
    locks[2]=ripple*cos(1.36*t+2*a)
    flex()
    drape(a,move,canter,riding)
    swish.rotation.set(-.08-.369*breeze-.086*nod*move,.22*cos(.79*t)-.097*pivot,.066*sin(t*2.33)+.08*move*rock+.31*pow(Math.max(0,sin(t*.833)),13)*sin(t*5))
    wave[0]=-.321*pivot+.174*sin(t*2.33-.94)+.141*move*sin(a-.96)+.88*pow(Math.max(0,sin(t*.833-.141)),13)*sin(t*5-.887)
    wave[1]=breeze*(.73+.312*sin(a-.8))
    wave[2]=(.13+.79*breeze)*sin(1.7*t+a)
    wave[3]=(.13+.79*breeze)*cos(1.7*t+a)
    gait.place(dt,ground,step)
    // Match the exhale cue at the muzzle, including its hysteresis on
    // sloping ground. A short flutter leads the fall of the rib cage.
    if(speed<.17&&ground){
      h.localToWorld(muzzle.set(0,-.343,-.313))
      const height=muzzle.y-ground(muzzle.x,muzzle.z)
      if(height<.93&&!lowered){
        if(t>exhale+7.4)exhale=t
        lowered=true
      } else if(height>1.1)lowered=false
    } else lowered=false
    const age=t-exhale
    const flutter=range(age,0,.077)*range(age,.714,.109)*(.87+.13*cos(age*50.6))
    const release=range(age,0,.23)*range(age,.91,.353)
    features[3]=clamp(.357+.289*work+.207*draw+.492*flutter)
    if(coat)coat.morphTargetInfluences[0]=(.218+.319*work)*draw-.251*release
    seat.set(0,1.676,0).applyQuaternion(body.quaternion).add(body.position)
    return {...motion,body,stirrups,lift:seat.y-1.676, offset:seat.z, bank:body.rotation.z, pitch, phase:a}
  }
  return {root,body,pose,reset,head:h,gather,legs}
}
