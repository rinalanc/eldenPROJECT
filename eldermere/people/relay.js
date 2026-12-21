import * as THREE from 'three'
import { pilgrimDrape } from './pilgrim-drape.js'
import {clamp, mix, range, vec} from './etch.js'

const {sin,cos,atan2,sqrt,min,max}=Math
const names=['Hips','Spine','Spine1','Spine2','Neck','Head','Hood']
const limbs=['Shoulder','Arm','ForeArm','Hand','Thumb','Fingers','UpLeg','Leg','Foot','ToeBase']
const sides=['Left','Right']
export const jointNames=Object.freeze([...names,...sides.flatMap(side=>limbs.map(name=>side+name))])

// All positions are in the character's local frame. +Y up, -Z forward,
// anatomical right on +X. The rest height excludes a hat or raised hood.
// A mesh facing +Z must be turned around Y by PI before matching points.
export function bindPose(options={}) {
  const h=(options.height??1.796)/1.796
  const pelvis=options.hipHeight??1.005*h
  const hip=(options.hipWidth??.206*h)*.5
  const shoulder=(options.shoulderWidth??.528*h)*.5
  const shoulderY=options.shoulderHeight??1.437*h
  const ankle=options.ankleHeight??.115*h
  const angle=options.armSpread??.681
  const upper=options.upperArm??.279*h,lower=options.forearm??.277*h
  const points=options.points??{},joints={},rows=[]
  const point=(key,at)=>{
    const p=points[key]
    return joints[key]=p?(p.isVector3?p.toArray():[...p]):at
  }
  const bone=(name,parent,end,radius)=>rows.push({
    name,parent,start:joints[name],end:typeof end==='string'?joints[end]:end,radius:radius*h
  })
  point('Hips',[0,pelvis,0])
  point('Spine',[0,mix(pelvis,shoulderY,.216),0])
  point('Spine1',[0,mix(pelvis,shoulderY,.508),0])
  point('Spine2',[0,mix(pelvis,shoulderY,.812),0])
  point('Neck',[0,1.565*h,-.009*h])
  point('Head',[0,1.668*h,-.022*h])
  point('Hood',[0,1.586*h,.057*h])
  bone('Hips',null,'Spine',.168)
  bone('Spine','Hips','Spine1',.156)
  bone('Spine1','Spine','Spine2',.158)
  bone('Spine2','Spine1','Neck',.179)
  bone('Neck','Spine2','Head',.082)
  bone('Head','Neck',point('Crown',[0,1.796*h,-.008*h]),.108)
  bone('Hood','Neck',point('HoodTip',[0,1.85*h,.052*h]),.144)
  for(let i=0;i<2;i++){
    const s=i*2-1,prefix=sides[i],k=id=>prefix+id
    const put=(name,v)=>point(k(name),v)
    const along=(origin,len,z=0)=>[origin[0]+s*sin(angle)*len,origin[1]-cos(angle)*len,origin[2]+z]
    put('Shoulder',[s*.077*h,shoulderY+.034*h,0])
    const arm=put('Arm',[s*shoulder,shoulderY,0])
    const fore=put('ForeArm',along(arm,upper))
    const hand=put('Hand',along(fore,lower))
    put('Thumb',along(hand,.032*h,-.049*h))
    put('Fingers',along(hand,.071*h,-.018*h))
    put('UpLeg',[s*hip,pelvis,0])
    put('Leg',[s*hip,(pelvis+ankle)*.5,0])
    put('Foot',[s*hip,ankle,0])
    put('ToeBase',[s*hip,.037*h,-.136*h])
    bone(k('Shoulder'),'Spine2',k('Arm'),.084)
    bone(k('Arm'),k('Shoulder'),k('ForeArm'),.083)
    bone(k('ForeArm'),k('Arm'),k('Hand'),.066)
    bone(k('Hand'),k('ForeArm'),k('Fingers'),.044)
    bone(k('Thumb'),k('Hand'),put('ThumbTip',along(hand,.079*h,-.082*h)),.018)
    bone(k('Fingers'),k('Hand'),put('FingerTip',along(hand,.133*h,-.018*h)),.037)
    bone(k('UpLeg'),'Hips',k('Leg'),.097)
    bone(k('Leg'),k('UpLeg'),k('Foot'),.078)
    bone(k('Foot'),k('Leg'),k('ToeBase'),.077)
    bone(k('ToeBase'),k('Foot'),put('ToeTip',[s*hip,.037*h,-.211*h]),.056)
  }
  return rows
}

const unit=vec(1,1,1),down=vec(0,-1,0),across=vec(1,0,0),up=vec(0,1,0),front=vec(0,0,1)
const mat=()=>new THREE.Matrix4(),quat=()=>new THREE.Quaternion()
const lengthwise=/Shoulder$|Arm$|Leg$/

// Bind this once per traveller. Read the existing rig after traveler.pose:
// it already owns all movement, gestures, prop contacts and horse timing.
// A shin, a thigh and a shoe are siblings in that rig. Use their positions
// in character space to construct the articulated parent chain below.
export function relay(hero,options={}) {
  const source=hero.root??hero
  const find=name=>source.getObjectsByProperty('name',name).filter(node=>!node.isBone)
  const hips=find('Hips')[0],body=find('Spine')[0],head=hero.head??find('Felt hat')[0]
  const pair=name=>find(name).slice(0,2)
  const thighs=pair('Stride'),shins=pair('Knee'),boots=pair('Sole')
  const arms=pair('Sleeve'),elbows=pair('Elbow'),wrists=pair('Wrist')
  const gloves=pair('Chamois glove')
  const root=new THREE.Group()
  root.name='Pilgrim skeleton'
  source.add(root)
  const pose=bindPose(options),bones={},index={},byName={}
  const inverseRoot=mat(),inverseFrame=mat(),attach=mat()
  const adjust=quat(),headTurn=quat(),hoodTurn=quat(),handTurn=quat(),base=quat()
  const scratch=vec(),along=vec(),offset=vec()
  const nodes=pose.map(({name,parent,start,end},i)=>{
    const bone=bones[name]=new THREE.Bone()
    bone.name=name
    bone.matrixAutoUpdate=false
    const above=parent?byName[parent]:null
    const parentNode=above?.bone??root
    parentNode.add(bone)
    index[name]=i
    const rest=vec(...start),edge=vec(...end).sub(rest)
    const length=edge.length()
    const bind=quat()
    if(lengthwise.test(name)&&length>.0001)bind.setFromUnitVectors(down,edge.normalize())
    // A heavy glove can turn inwards below the wrist even in the bind
    // pose. Use the middle knuckle to recover the true palm direction.
    if(/Hand$/.test(name)&&options.points?.[name.replace('Hand','Fingers')]&&length>.001)
      bind.setFromUnitVectors(down,edge.normalize())
    else if(/Hand$|Fingers$|Thumb$/.test(name))bind.copy(above.bind)
    const inverse=mat().compose(rest,bind,unit).invert()
    return byName[name]={name,bone,above,rest,bind,length,inverse,
      p:rest.clone(),q:bind.clone(),size:unit.clone(),world:mat()}
  })
  // A short bend joint keeps the cloth round where upper and lower
  // sleeves overlap. These two support bones follow the existing links.
  // They are appended after the imported joints, outside the public pose.
  const hinges=options.points?sides.map(side=>{
    const upper=byName[side+'Arm'],lower=byName[side+'ForeArm']
    const bone=new THREE.Bone()
    bone.name=side+' sleeve fold'
    root.add(bone)
    const frame=upper.bind.clone().invert().multiply(lower.bind)
    return {upper,lower,frame,bone}
  }):[]
  const skeleton=new THREE.Skeleton(
    [...nodes.map(n=>n.bone),...hinges.map(h=>h.bone)],
    [...nodes.map(n=>n.inverse),...hinges.map(h=>h.lower.inverse)]
  )
  function fitElbows(mesh) {
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes
    if(!position||!skinIndex||!skinWeight)return
    for(let k=0;k<hinges.length;k++){
      const {upper,lower}=hinges[k]
      const a=index[upper.name],b=index[lower.name]
      for(let j=0;j<position.count;j++){
        const y=position.getY(j)
        if(y<lower.rest.y-.138||y>lower.rest.y+.133)continue
        let ia=-1,ib=-1
        for(let slot=0;slot<4;slot++){
          const id=skinIndex.getComponent(j,slot)
          if(id===a)ia=slot
          if(id===b)ib=slot
        }
        if(ia<0||ib<0)continue
        // Replace the part common to both links with the half-turn.
        // The sum of weights and the four-slot vertex layout stay intact.
        const u=skinWeight.getComponent(j,ia),v=skinWeight.getComponent(j,ib)
        const small=u<v?ia:ib,large=u<v?ib:ia
        skinIndex.setComponent(j,small,nodes.length+k)
        skinWeight.setComponent(j,small,2*min(u,v))
        skinWeight.setComponent(j,large,Math.abs(u-v))
      }
    }
    skinIndex.needsUpdate=skinWeight.needsUpdate=true
  }

  const pelvis=byName.Hips
  const limb=sides.map((side,i)=>{
    const group={side:i*2-1,turn:quat(),arm:quat(),fore:quat(),footPlane:quat()}
    for(const id of limbs)group[id]=byName[side+id]
    return group
  })
  const middle=['Spine','Spine1','Spine2','Neck'].map(name=>byName[name])
  const restChest=Math.max(.01,byName.Neck.rest.y-pelvis.rest.y)
  const drapes=[]
  let initialized=false,gloved=false

  function read(dst,object) {
    return dst.setFromMatrixPosition(object.matrixWorld).applyMatrix4(inverseRoot)
  }

  // Preserve the upper arm's axial twist while aiming its longitudinal
  // axis exactly at the next joint. This cancels the source torso's extra
  // shoulder width without losing contact at a wrist or stirrup.
  function segment(from,to,orientation) {
    along.subVectors(to.p,from.p)
    const length=along.length()
    if(length<.00001||from.length<.00001)return
    along.multiplyScalar(1/length)
    scratch.copy(down).applyQuaternion(orientation)
    adjust.setFromUnitVectors(scratch,along)
    from.q.multiplyQuaternions(adjust,orientation).normalize()
    from.size.y=length/from.length
  }

  function fingers(joint,hand,amount,rotationAxis) {
    handTurn.multiplyQuaternions(hand.q,adjust.copy(hand.bind).invert())
    joint.p.subVectors(joint.rest,hand.rest).applyQuaternion(handTurn).add(hand.p)
    joint.q.copy(hand.q).multiply(adjust.setFromAxisAngle(rotationAxis,amount))
  }

  // The source boot has a raised heel. A replacement boot often has a
  // different heel drop and toe length. Integrate the difference between
  // their support profiles; correcting height alone causes horizontal slip
  // every time the foot rolls. This is done once, for each weighted shoe.
  function fitShoes(mesh,transform) {
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes
    if(!position||!skinIndex||!skinWeight||!hero.soles)return
    const shoes=[[],[]],treads=[[],[]],lookup=new Int8Array(nodes.length)
    const rims=[new Map(),new Map()]
    for(let j=0;j<2;j++){
      lookup[index[sides[j]+'Foot']]=j+1
      lookup[index[sides[j]+'ToeBase']]=j+1
    }
    for(let n=0;n<position.count;n++){
      let side=0,total=0
      for(let j=0;j<4;j++){
        const id=lookup[skinIndex.getComponent(n,j)]
        if(!id)continue
        const weight=skinWeight.getComponent(n,j)
        if(weight>0){side=id;total+=weight}
      }
      if(total<.48)continue
      const foot=limb[side-1].Foot
      scratch.fromBufferAttribute(position,n).applyMatrix4(transform).sub(foot.rest)
      if(scratch.y<.006&&Math.abs(scratch.x)<.151&&Math.abs(scratch.z)<.36)
        shoes[side-1].push(scratch.y,scratch.z)
      // Keep the lowest material point in each small patch. A bevel or
      // raised inlay can lie just outside the old shoe's footprint.
      if(scratch.y<-.071&&Math.abs(scratch.x)<.133&&Math.abs(scratch.z)<.309){
        const grid=rims[side-1]
        const key=Math.round(scratch.x*142)*128+Math.round(scratch.z*142)
        if((grid.get(key)?.y??Infinity)>scratch.y)grid.set(key,scratch.clone())
      }
      if(scratch.y<-.069&&scratch.z<-.019&&scratch.z>-.214&&Math.abs(scratch.x)<.095)
        treads[side-1].push(scratch.x,scratch.y+.102,scratch.z+.101)
    }
    for(let j=0;j<2;j++){
      const pts=shoes[j],source=hero.soles[j].profile
      if(!source||pts.length<12||pts.length<=(limb[j].shoe?.count??0))continue
      const {origin,scale}=source
      const lift=new Float64Array(source.lift.length),move=new Float64Array(lift.length)
      for(let i=0;i<lift.length;i++){
        const a=(i-origin)/scale,c=cos(a),s=sin(a)
        let h=0
        for(let n=0;n<pts.length;n+=2)h=max(h,-pts[n]*c+pts[n+1]*s)
        lift[i]=h-source.lift[i]
        if(i)move[i]=move[i-1]+.5*(lift[i]+lift[i-1])/scale
      }
      // The ankle pivot and the centre of a handmade sole need not lie
      // on the same line. Centre the widest part inside the iron.
      const tread=treads[j]
      let left=Infinity,right=-Infinity
      for(let n=0;n<tread.length;n+=3)if(Math.abs(tread[n+2])<.022){
        left=min(left,tread[n])
        right=max(right,tread[n])
      }
      const centre=left<right?clamp((left+right)*.5,-.025,.025):0
      const rim=Array.from(rims[j].values()).sort((a,b)=>a.y-b.y)
      if(Math.abs(lift[origin])<.14)limb[j].shoe={lift,move,count:pts.length,tread,centre,rim}
    }
  }

  // The source rig fixes the ball of the boot on the iron. The imported
  // sole can be thicker. Project its underside onto the narrow tread in
  // the saddle frame, with a soft edge as a point rolls off the bar.
  function fitIron(foot,{tread,centre},sole) {
    const turn=adjust.copy(sole.iron).invert().multiply(foot.q)
    let correction=-.047
    for(let j=0;j<tread.length;j+=3){
      scratch.set(tread[j]-centre,tread[j+1],tread[j+2]).applyQuaternion(turn)
      const edge=max(0,Math.abs(scratch.z)-.034,Math.abs(scratch.x)-.071)
      correction=max(correction,-scratch.y-.74*edge)
    }
    foot.p.add(offset.set(-centre*sole.inIron,0,0).applyQuaternion(foot.q))
    foot.p.add(offset.set(0,correction*sole.inIron,0).applyQuaternion(sole.iron))
  }

  // The contact integral fixes the fore-aft roll. Check the new width
  // against the local stone independently. A planted sole keeps the same
  // support until its anchor or its attitude changes.
  const basePoint=vec(),floorTilt=quat()
  function fitStone(foot,shoe,sole,weight) {
    const {rim}=shoe
    if(!weight||!rim.length||!sole.ground)return
    const {anchor,yaw,roll,bank,air,ground}=sole
    if(shoe.x!==anchor.x||shoe.z!==anchor.z||shoe.yaw!==yaw||shoe.roll!==roll||
      shoe.bank!==bank||shoe.air!==air||shoe.ground!==ground||!sole.stuck){
      basePoint.copy(foot.p).applyQuaternion(source.quaternion).add(source.position)
      floorTilt.multiplyQuaternions(source.quaternion,foot.q)
      let floor=-Infinity
      for(const v of rim){
        scratch.copy(v).applyQuaternion(floorTilt)
        const y=basePoint.y+scratch.y
        if(scratch.y>-.06&&!sole.break)continue
        const height=ground(basePoint.x+scratch.x,basePoint.z+scratch.z)
        floor=max(floor,height-y)
      }
      shoe.x=anchor.x;shoe.z=anchor.z;shoe.yaw=yaw;shoe.roll=roll
      shoe.bank=bank;shoe.air=air;shoe.ground=ground
      const near=range(air,.026,.001)
      // During the descent the heel can still pass the high tread,
      // even with the ball well above its landing on the lower one.
      const lip=sole.break?max(0,floor+.001):0
      shoe.correction=Number.isFinite(floor)?clamp(mix(lip,floor+air,near),-.007,.012):0
    }
    foot.p.y+=shoe.correction*weight
  }

  const strideAxis=vec(),kneePole=vec(),kneeGuide=vec()
  const upperLine=vec(),lowerLine=vec()
  function alignKnee(joint,line,amount) {
    scratch.copy(across).applyQuaternion(joint.q)
    const turn=atan2(offset.crossVectors(scratch,kneeGuide).dot(line),scratch.dot(kneeGuide))
    joint.q.premultiply(adjust.setFromAxisAngle(line,amount*turn))
  }
  function fitLeg(i,b,unseated,loaded,roll) {
    const thigh=b.UpLeg,shin=b.Leg,foot=b.Foot
    const l=thigh.length,r=shin.length
    const d=along.subVectors(foot.p,thigh.p).length()
    if(d<.0001||min(l,r)<.0001)return
    along.multiplyScalar(1/d)

    // The imported hip socket sits lower than the driver's. Carry the
    // driver's bend plane to the new hip–ankle line, keeping the raised
    // knee out to the side when the rider steps up into an iron.
    strideAxis.subVectors(boots[i].position,thighs[i].position).normalize()
    kneePole.subVectors(shins[i].position,thighs[i].position)
    kneePole.addScaledVector(strideAxis,-kneePole.dot(strideAxis))
    kneePole.applyQuaternion(adjust.setFromUnitVectors(strideAxis,along)).normalize()
    kneeGuide.set(0,0,-1).applyQuaternion(b.footPlane).multiplyScalar(.34)
    kneeGuide.z-=.66
    kneeGuide.addScaledVector(along,-kneeGuide.dot(along)).normalize()
    const ride=hero.motion?.ride
    const step=ride?.vault?range(ride.progress,.255,.16):1
    const track=step*unseated*range(Math.abs(pelvis.q.y),.265,.12)*range(kneePole.dot(kneeGuide),.17,.83)
    if(kneePole.lengthSq()<.0001)kneePole.copy(kneeGuide)
    kneePole.lerp(kneeGuide,.6*track).normalize()
    // Let the calf wrap around the horse as the rider takes the seat.
    // Rotate on the bend circle so the sole keeps its point on the bar.
    if(loaded){
      const outside=ride?.vault&&ride.side!==b.side
      // On a descent the barrel passes farther under the free calf.
      // Ease the knee open until the heel settles on the far tread.
      const descent=outside?range(-ride.rotation.x,.026,.148)*
        range(ride.progress,.847,.927)*range(ride.progress,.996,.939):0
      const open=.342*loaded*(outside?2-loaded:1)+.097*descent
      kneePole.applyAxisAngle(along,b.side*open)
    }

    // Keep the original flex close to full extension without stretching
    // the short thigh alone. Share excess reach across both links and
    // round off the transition so the knee never snaps into lock.
    upperLine.subVectors(shin.p,thigh.p).normalize()
    lowerLine.subVectors(foot.p,shin.p).normalize()
    const reach=sqrt(max(.000001,l*l+r*r+2*l*r*upperLine.dot(lowerLine)))
    let scale=1+.026*Math.tanh((d/reach-1)/.026)
    const extension=d/(l+r)+.0021-scale
    // Leave a little more flex when rolling off a trailing toe. The
    // shin can then keep swinging as the foot starts its recovery.
    const release=unseated*range(-roll,.34,.86)
    scale+=.5*(extension+sqrt(extension*extension+.000013+.00018*release))
    const mid=(d*d+scale*scale*(l*l-r*r))/(2*d)
    const radius=sqrt(max(0,l*l*scale*scale-mid*mid))
    shin.p.copy(thigh.p).addScaledVector(along,mid).addScaledVector(kneePole,radius)

    // Swing in from the pelvis and the planted boot. The signed residual
    // twist can pass 180° on a deep fold. Choose its sign from the end
    // frames before distributing it, so the knee never flips mid-step.
    segment(thigh,shin,pelvis.q)
    segment(shin,foot,foot.q)
    const sign=pelvis.q.dot(foot.q)<0?-1:1
    const rel=adjust.copy(thigh.q).invert().multiply(shin.q)
    const twist=2*atan2(sign*rel.y,sign*rel.w)
    thigh.q.multiply(adjust.setFromAxisAngle(up,.365*twist))
    shin.q.multiply(adjust.setFromAxisAngle(up,-.335*twist))

    // While the foot is free, the knee is the hinge that determines
    // both trouser and boot facing. Return control to the tread before
    // the toe enters the far iron, also when played back in reverse.
    if(!ride?.vault)return
    const t=ride.progress,near=ride.side===b.side
    const lift=near?range(t,.175,.28)*range(t,.86,.66):range(t,.335,.508)*range(t,.975,.84)
    if(!lift)return
    upperLine.subVectors(shin.p,thigh.p).normalize()
    lowerLine.subVectors(foot.p,shin.p).normalize()
    kneeGuide.crossVectors(lowerLine,upperLine).normalize()
    alignKnee(thigh,upperLine,(near?.601:.83)*lift)
    alignKnee(shin,lowerLine,(near?.694:.89)*lift)
    if(!near){
      const swing=range(t,.406,.529)*range(t,.904,.75)
      const toe=-.345+.341*range(t,.546,.646)*range(t,.817,.741)
      foot.q.slerp(base.copy(shin.q).multiply(adjust.setFromAxisAngle(across,toe)),swing)
    }
  }

  function leg(i,riding) {
    const b=limb[i],sole=hero.soles?.[i]
    const foot=b.Foot
    const profile=sole?.profile
    const roll=sole?.roll??0
    const unseated=(1-riding)*(1-(sole?.inIron||0))
    const ground=unseated*range(sole?.air??0,.135,.02)
    foot.q.copy(boots[i].quaternion)
    if(profile){
      // Remove the source boot's built-in heel drop. An imported mesh
      // is already flat on its bind floor. The iron keeps its own pitch.
      foot.q.multiply(adjust.setFromAxisAngle(across,-profile.rest*unseated))
      b.footPlane.copy(foot.q).multiply(adjust.setFromAxisAngle(across,-roll))
      const {origin,scale}=profile
      let dh=foot.rest.y-profile.lift[origin],dz=dh*roll
      if(b.shoe){
        const {lift,move}=b.shoe
        const u=clamp(roll*scale+origin,0,lift.length-1.001),k=Math.floor(u)
        dh=mix(lift[k],lift[k+1],u-k)
        dz=mix(move[k],move[k+1],u-k)-move[origin]
      }
      foot.p.add(offset.set(0,dh,dz).multiplyScalar(ground).applyQuaternion(b.footPlane))
      if(b.shoe&&sole.air<(sole.break?.126:.026))
        fitStone(foot,b.shoe,sole,range(sole.air,.126,.091)*range(unseated,.77,1))
      if(sole.inIron&&b.shoe?.tread.length)fitIron(foot,b.shoe,sole)
    }
    b.UpLeg.p.copy(b.UpLeg.rest).sub(pelvis.rest).applyQuaternion(pelvis.q).add(pelvis.p)
    read(b.Leg.p,shins[i])
    if(options.points)fitLeg(i,b,unseated,riding*(sole?.inIron||0),roll)
    else {
      segment(b.UpLeg,b.Leg,thighs[i].quaternion)
      segment(b.Leg,foot,shins[i].quaternion)
    }
    b.ToeBase.p.subVectors(b.ToeBase.rest,foot.rest).applyQuaternion(foot.q).add(foot.p)
    const curl=.125*range(-roll,.38,1.15)*range(sole?.air??0,.002,.064)*(1-riding)
    b.ToeBase.q.copy(foot.q).multiply(adjust.setFromAxisAngle(across,curl))
  }

  // A narrower replacement coat should not stretch its sleeves to the
  // old wrist path. Follow the captured joint rotations at the new arm
  // lengths. During an interaction solve the elbow toward the exact grip,
  // sharing any unavoidable reach between both links.
  const pole=vec(),elbow=vec(),target=vec(),direction=vec(),wrist=vec()
  function fitArm(b,contact,rein=0) {
    const arm=b.Arm,fore=b.ForeArm,hand=b.Hand
    const l=arm.length,r=fore.length
    elbow.copy(down).applyQuaternion(b.arm)
    wrist.copy(down).applyQuaternion(b.fore)
    target.copy(arm.p).addScaledVector(elbow,l).addScaledVector(wrist,r)
    direction.subVectors(target,arm.p).normalize()
    hand.p.lerp(target,1-contact)
    fore.p.copy(arm.p).addScaledVector(elbow,l)
    if(contact<.00001)return
    const gap=along.subVectors(hand.p,arm.p).length()
    if(gap<.0001)return
    along.multiplyScalar(1/gap)
    // Transport the original bending plane with the hand direction.
    pole.copy(elbow).addScaledVector(direction,-direction.dot(elbow))
    if(pole.lengthSq()<.000001)pole.set(b.side,-.07,1)
    pole.applyQuaternion(adjust.setFromUnitVectors(direction,along))
    pole.addScaledVector(along,-pole.dot(along)).normalize()
    if(rein>0){
      // An elbow resting by the sides bends down and back. A small
      // outward allowance keeps the upper sleeve clear of the coat.
      scratch.set(.126*b.side,-.93,.691)
      scratch.addScaledVector(along,-scratch.dot(along)).normalize()
      pole.lerp(scratch,rein).normalize()
    }
    const excess=gap/(l+r)-.995
    const scale=1+(.5*excess+sqrt(.25*excess*excess+.000025))*contact
    const span=(gap*gap+(l*l-r*r)*scale*scale)/(2*gap)
    const bend=sqrt(max(0,(l*scale)**2-span*span))
    fore.p.copy(arm.p).addScaledVector(along,span).addScaledVector(pole,bend)
  }

  // The leather passes up through the curled fingers of each fitted
  // glove. Let the wrist follow the forearm, with the thumb on top.
  // The moving saddle grips and the two-handed rail have their own roll.
  const wristPose=quat(),neutral=quat(),gripFrame=mat(),thumbAxis=vec()
  const palm=vec(),socket=vec(),restAxis=vec(),foreAxis=vec()
  function takeRein(b,i,hold,support) {
    const hand=b.Hand
    const marker=hero.palms[i]
    // Share the final skinned hand frame with Rowan. The palm marker
    // remains the interaction target for every other action.
    const grip=marker.reinGrip??={hand:hand.bone,seat:vec(b.side<0?.029:-.034,-.117,.007),hold:0}
    grip.hold=hold
    if(hold<=0&&support<=0)return
    wristPose.copy(hand.q)
    read(palm,marker)
    socket.set(-b.side*.016,-.119,-.024).lerp(grip.seat,hold)
    offset.copy(socket).applyQuaternion(wristPose).add(hand.p)
    palm.lerp(offset,1-max(hold,range(support,.03,.62)))
    for(let pass=0;pass<4;pass++){
      foreAxis.subVectors(b.ForeArm.p,hand.p).normalize()
      hand.q.copy(wristPose)
      if(hold<1){
        // With a palm planted on the saddle the arm rolls around it.
        // Ease the wrist towards the forearm before it can fold back.
        restAxis.copy(up).applyQuaternion(wristPose)
        const bend=restAxis.angleTo(foreAxis)
        const ease=range(support,.01,.36)*max(0,1-.493/max(.001,bend))
        neutral.setFromUnitVectors(restAxis,foreAxis).multiply(wristPose)
        hand.q.slerp(neutral,ease)
      }
      if(hold>0){
        foreAxis.y+=.079
        foreAxis.x+=.024*b.side
        foreAxis.normalize()
        restAxis.set(1,.186*b.side,0)
        restAxis.addScaledVector(foreAxis,-restAxis.dot(foreAxis)).normalize()
        thumbAxis.crossVectors(restAxis,foreAxis)
        neutral.setFromRotationMatrix(gripFrame.makeBasis(restAxis,foreAxis,thumbAxis))
        hand.q.slerp(neutral,hold)
      }
      hand.p.copy(palm).sub(offset.copy(socket).applyQuaternion(hand.q))
      fitArm(b,1,hold)
    }
  }

  // The elbow pole can turn through half a revolution while the hand
  // sweeps round to the satchel. Preserve the actual shoulder and elbow
  // directions, but let the sleeve roll at the seam. Near a reversed
  // pole the twist passes smoothly through zero from either side.
  const sleeve=quat(),twist=quat(),fromElbow=vec(),toElbow=vec()
  function untwist(link,parent,limit=.387) {
    sleeve.copy(parent.q).multiply(adjust.copy(parent.bind).invert()).multiply(link.bind)
    fromElbow.copy(down).applyQuaternion(sleeve)
    toElbow.copy(down).applyQuaternion(link.q)
    sleeve.premultiply(adjust.setFromUnitVectors(fromElbow,toElbow))
    twist.copy(sleeve).invert().multiply(link.q)
    const s=2*twist.y*twist.w,c=twist.w*twist.w-twist.y*twist.y
    if(c>=limit)return
    const angle=mix(.71*s,atan2(s,c),range(c,-.944,limit))
    link.q.copy(sleeve).multiply(adjust.setFromAxisAngle(up,angle))
  }

  // The skin weights cross the cuff. Distribute pronation along the
  // forearm instead of reversing the hand against a fixed sleeve. Only
  // spin about the link so the elbow, wrist and grip stay put.
  const axial=quat()
  function turnCuff(fore,hand) {
    axial.copy(fore.q).invert().multiply(hand.q)
      .multiply(adjust.copy(hand.bind).invert()).multiply(fore.bind)
    const {y,w}=axial
    const angle=atan2(2*y*w,w*w-y*y)
    const spin=.49*angle*range(Math.abs(angle),.23,1.02)*range(Math.abs(angle),Math.PI,2.68)
    fore.q.multiply(adjust.setFromAxisAngle(up,spin))
  }

  // When the grip travels around the body to the pack, the elbow pole
  // can wind through a full revolution. Use the torso's own down axis
  // as a second frame for both the sleeve and glove in this part of the
  // arc. Re-solve the wrist from the palm contact before bending the arm.
  const palmPose=quat(),sleevePose=quat(),direct=quat()
  function alongGrip(to,ori){
    restAxis.copy(down).applyQuaternion(body.quaternion)
    foreAxis.copy(down).applyQuaternion(ori)
    return to.setFromUnitVectors(restAxis,foreAxis).multiply(body.quaternion)
  }
  function gripRoll(b,riding){
    const weight=hero.motion.weight??0
    if(b.side<0||riding>.001||weight===0)return 0
    const hand=b.Hand
    const axialDirection=restAxis.copy(down).applyQuaternion(hand.q)
      .applyQuaternion(adjust.copy(body.quaternion).invert())
    const w=range(weight,0,.62)*
       range(axialDirection.x,-.584,-.204)*range(axialDirection.z,-.87,-.317)*range(axialDirection.y,.799,.42)
    if(w>0){
      alongGrip(palmPose,hand.q)
      direct.copy(palmPose).invert().multiply(hand.q)
      // A periodic roll avoids the +/-PI cut as the glove turns over.
      const turn=2*direct.y*direct.w*(.865+.559*(direct.w*direct.w-direct.y*direct.y))
      palmPose.multiply(adjust.setFromAxisAngle(up,.727*turn))
      sleevePose.setFromAxisAngle(up,.532*turn)
      read(palm,hero.palms[1])
      socket.set(-.016,-.119,-.024)
      neutral.copy(hand.q).slerp(palmPose,w)
      offset.copy(socket).applyQuaternion(neutral)
      hand.p.lerp(palm.sub(offset),w)
    }
    return w
  }

  function sleeveRoll(arm,fore,hand,b,w){
    if(w>0)alongGrip(direct,fore.q).multiply(sleevePose)
    untwist(arm,b.Shoulder)
    if(w<1){
      untwist(fore,arm)
      turnCuff(fore,hand)
      untwist(hand,fore,-.214)
    }
    if(w>0){
      hand.q.slerp(palmPose,w)
      fore.q.slerp(direct,w)
    }
  }

  function arm(i,riding) {
    const b=limb[i],arm=b.Arm,fore=b.ForeArm,hand=b.Hand
    read(arm.p,arms[i])
    read(fore.p,elbows[i])
    read(hand.p,wrists[i])
    b.arm.multiplyQuaternions(body.quaternion,arms[i].quaternion)
    b.fore.multiplyQuaternions(b.arm,elbows[i].quaternion)
    hand.q.multiplyQuaternions(b.fore,wrists[i].quaternion)
    const s=b.side
    // The clavicle lifts with a raised sleeve. The wrist and elbow keep
    // the coordinates solved by the original interaction targets.
    along.subVectors(fore.p,arm.p).applyQuaternion(adjust.copy(body.quaternion).invert())
    const raise=.022*range(along.y,-.243,.065)
    const reach=clamp(along.z*.069,-.017,.017)
    let roll=0,rein=0
    const tailored=options.points&&options.freeArms!==false
    if(tailored){
      const dx=arm.rest.x-s*.248
      offset.set(dx,arm.rest.y-pelvis.rest.y-.432+raise,.57*(arm.rest.z-pelvis.rest.z)+reach)
      arm.p.add(offset.applyQuaternion(body.quaternion))
      const gesture=hero.motion?.reach?.[i]??0
      // The new gauntlet has a longer palm. Back the wrist away from
      // the solved grip so the thumb and curled fingers meet around it.
      if(gloved)hand.p.add(offset.set(-s*.017,.044,.003).applyQuaternion(hand.q))
      if(gloved&&hero.palms)roll=gripRoll(b,riding)
      fitArm(b,max(range(gesture,.012,.171),range(riding,.017,.251)))
      if(gloved&&hero.palms){
        rein=range(riding,.753,.996)*range(gesture,.382,.198)
        // Wait until the travelling hand is ahead of the withers before
        // turning the wrist for a thumb-up hold. Earlier, the arm still
        // points back and the elbow can flip across the rein plane.
        const ride=hero.motion.ride
        if(ride?.vault)rein*=range(ride.progress,.796,.931)
        takeRein(b,i,rein,hero.motion?.saddleSupport?.[i]??0)
      }
    }else arm.p.add(offset.set(arm.rest.x-s*.264,raise,reach).applyQuaternion(body.quaternion))
    b.Shoulder.p.subVectors(b.Shoulder.rest,pelvis.rest).applyQuaternion(body.quaternion).add(pelvis.p)
    segment(b.Shoulder,arm,b.turn.multiplyQuaternions(body.quaternion,b.Shoulder.bind))
    segment(arm,fore,b.arm)
    segment(fore,hand,b.fore)
    if(rein>0)wristPose.copy(hand.q)
    if(gloved)sleeveRoll(arm,fore,hand,b,roll)
    if(rein>0)hand.q.slerp(wristPose,rein)
    const flex=gloves[i]?.morphTargetInfluences
    const grasp=(flex?.[1]??0)-.28*(flex?.[0]??0)
    fingers(b.Thumb,hand,(gloved?.322-.189*rein:.264)*grasp,across)
    if(rein>0)b.Thumb.q.multiply(adjust.setFromAxisAngle(front,-s*.178*rein))
    fingers(b.Fingers,hand,-s*(gloved?1.031+.429*rein:.757)*grasp,front)
  }


  function commit() {
    for(const n of nodes) {
      n.world.compose(n.p,n.q,n.size)
      if(n.above)n.bone.matrix.multiplyMatrices(inverseFrame.copy(n.above.world).invert(),n.world)
      else n.bone.matrix.copy(n.world)
      n.bone.matrix.decompose(n.bone.position,n.bone.quaternion,n.bone.scale)
      n.bone.matrixWorldNeedsUpdate=true
    }
    for(const {bone,upper,lower,frame} of hinges){
      bone.position.copy(lower.p)
      bone.quaternion.multiplyQuaternions(upper.q,frame).slerp(lower.q,.5)
      bone.scale.y=.5*(upper.size.y+lower.size.y)
    }
    root.updateMatrixWorld(true)
    skeleton.update()
  }

  function sample(dt=0,riding=0) {
    hips.updateWorldMatrix(true,true)
    inverseRoot.copy(source.matrixWorld).invert()
    read(pelvis.p,hips)
    for(let i=0;i<2;i++)read(limb[i].Foot.p,boots[i])
    along.subVectors(thighs[1].position,thighs[0].position)
    const yaw=atan2(-along.z,along.x)
    const tilt=clamp((limb[1].Foot.p.y-limb[0].Foot.p.y)*.149,-.033,.033)*(1-riding)
    pelvis.q.setFromAxisAngle(up,yaw).multiply(adjust.setFromAxisAngle(front,tilt))
    headTurn.multiplyQuaternions(body.quaternion,head.quaternion)
    const chest=body.quaternion
    for(let i=0;i<middle.length;i++){
      const n=middle[i]
      const fraction=clamp((n.rest.y-pelvis.rest.y)/restChest)
      n.p.subVectors(n.rest,pelvis.rest).applyQuaternion(chest).add(pelvis.p)
        .addScaledVector(body.position,fraction)
      n.q.copy(pelvis.q).slerp(chest,range(fraction,-.12,.861))
    }
    byName.Neck.q.slerp(headTurn,.306)
    const brow=byName.Head,hood=byName.Hood
    read(brow.p,head)
    brow.q.copy(headTurn)
    // Face and eyes arrive first. The cloth behind them continues to
    // turn for a small fraction of a second, anchored at the collar.
    base.copy(chest).slerp(headTurn,.671)
    if(!initialized||dt<=0)hoodTurn.copy(base)
    else hoodTurn.slerp(base,1-Math.exp(-dt*15.2))
    hood.q.copy(hoodTurn)
    hood.p.subVectors(hood.rest,brow.rest).applyQuaternion(hood.q).add(brow.p)
    for(let i=0;i<2;i++){leg(i,riding);arm(i,riding)}
    for(const update of drapes)update(dt,riding)
    commit()
    initialized=true
    return skeleton
  }

  // The explicit bind transform keeps the asset's local pivots intact,
  // even if it arrives after the traveller has left the starting point.
  function bind(mesh,meshToCharacter) {
    if(!mesh.isSkinnedMesh)throw Error('relay.bind expects a THREE.SkinnedMesh')
    if(!mesh.parent)source.add(mesh)
    mesh.updateWorldMatrix(true,false)
    if(!meshToCharacter){
      source.updateWorldMatrix(true,false)
      meshToCharacter=attach.copy(source.matrixWorld).invert().multiply(mesh.matrixWorld)
    }
    fitShoes(mesh,meshToCharacter)
    if(options.points&&mesh.userData.points&&hero.motion){
      hero.motion.tailored=gloved=true
      fitElbows(mesh)
    }
    if(options.points&&options.drape!==false){
      const update=pilgrimDrape(hero,mesh,limb,index,gloves)
      if(update)drapes.push(update)
    }
    mesh.bind(skeleton,meshToCharacter)
    mesh.frustumCulled=false
    return mesh
  }

  // Optional capture for inspection or retargeting. Per joint: position,
  // quaternion and scale in character space, in jointNames order.
  function snapshot(out=new Float32Array(nodes.length*10)) {
    for(let i=0;i<nodes.length;i++){
      const n=nodes[i]
      n.p.toArray(out,i*10)
      n.q.toArray(out,i*10+3)
      n.size.toArray(out,i*10+7)
    }
    return out
  }
  function dispose(){root.removeFromParent();skeleton.dispose()}
  commit()
  return {root,bones,index,skeleton,pose,bind,sample,snapshot,dispose}
}
