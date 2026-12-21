// Transform the seat and irons once, in the same frame as the horse. In
// particular, the rider and horse have different roots during the vault.
import * as THREE from 'three'
import { vec, range, mix, clamp } from './etch.js'
const { cos, sin, PI }=Math

// The rider turns the near iron to meet the toe, then lets the leather
// untwist as weight comes onto the tread. Both paths use this rotation.
export const ironSwivel=q=>.82*range(q,.179,.312)*range(q,.468,.36)

// Coordinates are in the moving saddle frame, with +x on the mounting
// side. Tangents account for the time between keys. The way down traces
// the same supported poses in reverse, including the opening of each iron.
function path(v,keys,q,s) {
  let i=1
  while(i<keys.length-1&&q>keys[i][0])i++
  const p=keys[i-1],n=keys[i],a=keys[i-2]||p,b=keys[i+1]||n
  const d=n[0]-p[0],u=clamp((q-p[0])/d)
  const k=u*u*(3-2*u)
  const h=u*(1-u)*(1-u)*d/(n[0]-a[0]),j=-u*u*(1-u)*d/(b[0]-p[0])
  for(let m=1;m<=3;m++)
    v.setComponent(m-1,mix(p[m],n[m],k)+h*(n[m]-a[m])+j*(b[m]-p[m]))
  v.x*=s
  return v
}

const pelvis=[
  [.32,.632,1.025,.234],[.4,.631,1.095,.185],[.46,.599,1.224,.075],
  [.53,.558,1.43,.034],[.596,.439,1.653,.013],[.66,.338,1.794,-.023],
  [.718,.237,1.803,-.029],[.778,.121,1.746,-.027],[.842,.034,1.705,-.008],
  [.907,.003,1.669,.004],[.967,0,1.676,.006],[1,0,1.676,.006]
]
const pass=[
  [.365,.649,.126,.31],[.4,.666,.208,.287],[.458,.725,.43,.31],
  [.519,.757,.87,.484],[.576,.687,1.304,.625],[.63,.496,1.646,.706],
  [.678,.278,1.821,.746],[.727,.011,1.877,.749],[.772,-.251,1.797,.66],
  [.814,-.466,1.552,.471],[.855,-.565,1.266,.267],
  [.9,-.51,1.04,.149],[.948,-.455,.981,.057],[1,-.458,.955,-.022]
]
// Knee guides in the saddle frame. Lift the inside knee as the boot
// enters the iron. On the other side it is the heel that leads over
// the cantle, with the kneecap pointing down through the entire arc.
const nearBend=[
  [.145,-.08,0,-1],[.211,-.005,.25,-1],[.267,.281,.71,-.65],
  [.328,.503,1,-.4],[.398,.337,.92,-.46],[.47,-.035,.69,-.61],
  [.55,.12,.33,-.91],[.62,.598,.12,-.88],[.698,1.13,.24,-.58],
  [.772,1.28,.18,-.754],[.89,1.26,0,-1]
]
const freeBend=[
  [.105,-.094,0,-1],[.235,-.31,.05,-1],[.384,-.17,.072,-1],
  [.474,.05,-.42,-1],[.541,.406,-.81,-.55],[.604,.472,-1,-.28],
  [.66,.3,-1,-.12],[.714,-.025,-1,-.08],[.775,-.67,-.92,-.45],
  [.833,-1.5,-.3,-1],[.91,-1.42,0,-1],[.937,-1.26,0,-1]
]
const seatPoint=vec(),axis=vec(),pole=vec(),middle=vec(),normal=vec(),cross=vec()
function support(hips,gait) {
  const q=this.progress
  if(q<.174)return
  // First stand over the near iron. Centre the pelvis before dropping
  // into the seat. Sample the horse's bank rather than world vertical.
  path(seatPoint,pelvis,q,this.side).applyMatrix4(this.frame)
  hips.lerp(seatPoint,range(q,.203,.338)*range(q,.988,.911))
  // Leave room in front of the thigh while opening the supporting
  // hip. The heel of the other boot rises to bear this first lift.
  const press=range(q,.19,.322)
  hips.z+=.299*range(q,.174,.305)*range(q,.66,.42)
  hips.y+=.055*press*range(q,.455,.361)
  if(gait&&q<.522){
    // Resolve the grounded ankle first regardless of which leg the
    // rig poses first. If the last step lands on a lower stone, yield
    // at the hip instead of pulling the toe out of its footprint.
    const f=gait.feet[this.side>0?0:1],load=this.load
    const ankle=load.ankle.copy(f.local)
    load.weight=stirrup(ankle,load.turn,this,this.saddle,0,-this.side,f)
    load.target=f
    const twist=this.hipTurn*.92+gait.form.pelvis
    const dx=hips.x-.103*this.side*cos(twist)-ankle.x
    const dz=hips.z+.103*this.side*sin(twist)-ankle.z
    // Leave the pushing knee bent just beyond toe-off. The leg
    // progressively tucks as the rider gathers over the pommel.
    const reach=.876-.062*range(q,.397,.479)
    const limit=ankle.y+Math.sqrt(Math.max(.04,reach*reach-dx*dx-dz*dz))
    const over=hips.y-limit
    const bend=over>.016?over:Math.max(0,over+.016)**2/.064
    hips.y-=bend*range(q,.174,.218)*range(q,.521,.486)
  }
}

function adjustKnee(knee,hip,ankle,side,weight,flex) {
  if(!this.vault)return
  const q=this.progress,near=side===this.side
  const w=range(q,.081,.19)*range(q,.981,.904)
  if(!w)return
  axis.subVectors(ankle,hip).normalize()
  middle.lerpVectors(hip,ankle,.5)
  path(pole,near?nearBend:freeBend,q,this.side).applyQuaternion(this.rotation)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  if(w<1){
    normal.subVectors(knee,middle).normalize()
    const angle=Math.atan2(axis.dot(cross.crossVectors(normal,pole)),normal.dot(pole))
    pole.copy(normal).applyAxisAngle(axis,w*angle)
  }
  knee.copy(middle).addScaledVector(pole,flex)
}

export function rider(root) {
  const frame=new THREE.Matrix4(),rotation=new THREE.Quaternion()
  const seat=vec(),irons=[vec(),vec()],push=vec()
  const pose={
    root,seat,irons,rotation,frame,push,support,adjustKnee,post:0,sway:0,fold:0,rise:0,
    load:{ankle:vec(),turn:new THREE.Quaternion(),target:null,weight:0},saddle:null,
    foot:0,turn:0,impact:0,progress:0,vault:false,side:1,give:0,steer:0,reach:0,descent:0
  }
  return (horse,saddle,riding)=>{
    pose.saddle=saddle
    pose.load.target=null
    const air=!!saddle?.flight
    const q=pose.progress=saddle?.progress??riding
    const swing=pose.vault=saddle?.busy&&!air
    pose.descent=swing?saddle.descent||0:0
    pose.side=saddle?.side||1
    const a=horse.phase, weight=horse.move||0
    const trot=horse.trot||0,canter=horse.canter||0,fast=horse.gallop||0
    const drive=horse.accel||0,steer=pose.steer=clamp((horse.pivot||0)*.614,-1,1)
    // Rise on one diagonal, sit on the other. Let bent knees take part
    // of both impacts. At a gallop the hips stay light in the irons and
    // the saddle moves beneath a more stable chest.
    const diagonal=cos(a-.44),beat=cos(2*a-2.58)
    const lead=a-.56
    const posting=.021*(1-diagonal)+.011*(1+beat)
    const hover=.025+.016*fast-.021*cos(lead)+.005*cos(2*lead)
    const post=pose.post=weight*(trot*posting+canter*hover)
    const impact=pose.impact=weight*((1-canter)*(.36+.64*trot)*sin(2*a-.41)+canter*sin(a-.19))
    pose.sway=weight*((.019-.009*trot)*sin(a-.23)*(1-canter)+.009*canter*cos(a+.2))
    const fold=-.052-.185*canter-.115*fast-1.55*post-.022*impact-.104*drive
    pose.fold=mix(fold,pose.fold,swing||air||!riding?0:horse.brace||0)
    pose.foot=.081+.047*canter+.025*impact+.051*drive
    pose.give=.027*impact-.038*drive+.021*canter*sin(lead+.22)
    // Follow the bit from the elbow. Rowan nods twice at a walk,
    // steadies at a trot, then stretches once per stride at speed.
    const nod=.015*sin(2*a)-.0034*cos(2*a)
    const stretch=.033*cos(a)-.035*sin(a)+.0052*sin(2*a)
    pose.reach=weight*(nod*(1-trot-canter)+stretch*canter)
    pose.turn=swing?saddle.side*1.172*range(q,.088,.311)*range(q,.746,.427):
      weight*(.027*sin(a-.64)*(1-canter)+.018*canter*sin(a+.56))+.06*steer
    // The shoulders turn to the saddle while the pelvis stays over
    // the ball of the outside foot.
    pose.hipTurn=swing?pose.turn*.275:pose.turn
    pose.rise=swing?range(q,.397,.644)*range(q,.915,.664):0
    if(swing)pose.fold-=.274*range(q,.414,.606)*range(q,.875,.683)+
      .163*pose.descent*range(q,.468,.591)*range(q,.792,.689)
    const follow=.014*impact+.012*drive-.012*canter*sin(lead)
    seat.set(pose.sway,1.676+post,.006-post*.79+follow)
    if(!air&&horse.body&&(riding>0||swing)){
      horse.body.updateWorldMatrix(true,false)
      root.updateWorldMatrix(true,false)
      frame.copy(root.matrixWorld).invert()
      if(swing&&saddle.pushFoot)push.copy(saddle.pushFoot).applyMatrix4(frame)
      frame.multiply(horse.body.matrixWorld)
      rotation.setFromRotationMatrix(frame)
      seat.applyMatrix4(frame)
      // Along the approach the lateral crossing already lives in root.
      // Once over the saddle, lower the pelvis into the seat before the
      // outside boot finds the opposite iron.
      if(swing){
        seat.x*=range(q,.778,.95)
        seat.z*=range(q,.521,.925)
        seat.y+=pose.rise*.103
      }
      for(let i=0;i<2;i++)irons[i].copy(horse.stirrups[i]).applyMatrix4(frame)
    }else{
      seat.set(0,1.676+horse.lift,.006+(horse.offset||0))
      rotation.identity()
      for(let i=0;i<2;i++)irons[i].set((i*2-1)*(air?.544:.47),air?.952:.86,air?-.079:-.13)
    }
    return pose
  }
}

const swivelAxis=vec(0,1,0),ironRotation=new THREE.Quaternion()
const tread=vec(),kick=vec(),toe=vec(),bar=new THREE.Quaternion(),euler=new THREE.Euler(0,0,0,'YXZ')
const groundPoint=vec(),solePoint=vec(),tilt=new THREE.Quaternion()
function plantOutside(ankle,ride,foot,seat) {
  // Check the actual heel and toe while rocking off the planted foot.
  // A slight camber beside the horse can put them on different stones.
  const {hull,ground}=foot
  groundPoint.copy(ankle).applyMatrix4(ride.root.matrixWorld)
  tilt.copy(foot.rotation).slerp(bar,seat).premultiply(ride.root.quaternion)
  let raise=-Infinity
  for(let j=0;j<hull.length;j+=3){
    solePoint.fromArray(hull,j).applyQuaternion(tilt).add(groundPoint)
    raise=Math.max(raise,ground(solePoint.x,solePoint.z)-solePoint.y)
  }
  const hold=range(ride.progress,.2,.256)*range(ride.progress,.45,.369)
  ankle.y+=raise>0?raise:raise*hold
}
export function stirrup(ankle,boot,ride,saddle,riding,side,target){
  if(target&&target===ride.load.target){
    ankle.copy(ride.load.ankle)
    boot.copy(ride.load.turn)
    return ride.load.weight
  }
  const q=ride.progress,swing=ride.vault,near=swing&&side===ride.side
  const free=swing&&!near
  const swivel=near?side*ironSwivel(q):0
  const iron=swivel?ironRotation.setFromAxisAngle(swivelAxis,swivel).premultiply(ride.rotation):ride.rotation
  const w=swing?near?range(q,.164,.344):range(q,.158,.244):riding
  if(target){
    target.iron=iron
    target.inIron=saddle?.flight?0:swing?near?range(q,.284,.369):range(q,.876,.956):riding
  }
  if(!w)return
  const point=ride.irons[side>0?1:0]
  const roll=free?(.615*range(q,.188,.317)+.385*range(q,.347,.466))*range(q,.917,.742):0
  const clear=free?range(q,.443,.664)*range(q,.907,.744):0
  const load=near?.184*range(q,.233,.329)*range(q,.443,.37)-
    .246*range(q,.415,.54)*range(q,.72,.567):0
  const pitch=ride.foot-.986*roll+load
  const yaw=-side*.111+ride.hipTurn*(near?.039:free?.127:.197)
  bar.copy(iron).multiply(boot.setFromEuler(euler.set(pitch,yaw,side*.291*clear)))
  // Rotate about the ball of the foot. A loaded heel can sink and
  // rise without sliding along the tread.
  tread.set(0,-.102,-.101).applyQuaternion(bar)
  tread.subVectors(point,tread)
  if(free){
    const leave=range(q,.362,.488)
    path(kick,pass,q,ride.side).applyMatrix4(ride.frame)
    tread.lerp(kick,range(q,.98,.88))
    if(saddle.pushFoot&&leave<1){
      // Keep the last point of contact under the toe. Roll off it
      // before the rear foot leaves the ground, toe following heel.
      toe.set(0,-.115,-.174).applyQuaternion(bar)
      kick.copy(ride.push)
      kick.y+=(-.115-toe.y)*roll
      kick.z+=(-.174-toe.z)*roll
      const rise=mix(kick.y,tread.y,leave)
      tread.lerp(kick,1-range(q,.399,.488))
      tread.y=rise
    }
  }else if(near){
    const behind=range(q,.164,.288)*range(q,.403,.326)
    const above=range(q,.259,.336)*range(q,.414,.356)
    tread.add(kick.set(0,.028*above,.176*behind).applyQuaternion(iron))
    // Gather the boot inward just before lifting it to the bar.
    // A late lateral sweep would fold shin and thigh together.
    const arc=sin(PI*w),height=mix(ankle.y,tread.y,w)
    ankle.lerp(tread,(w+.128*arc)*range(w,0,.062))
    ankle.y=height+.038*arc
  }
  if(!near)ankle.lerp(tread,w)
  boot.copy(bar)
  if(free&&q<.477&&target?.ground)plantOutside(ankle,ride,target,w)
  return w
}
