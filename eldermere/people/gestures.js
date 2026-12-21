import * as THREE from 'three'
import { Cut, grain } from './traveler-cut.js'
import {circle, joint, shapes, range, mix, clamp, damp, vec} from './etch.js'

const {sin,cos,sqrt,PI}=Math
const leather=0x935037, saddle=0x65311e, seam=0xb87949, worn=0xac6741
const axis=vec(0,-1,0)

// Three poses with identical topology let the fingers fold from the
// knuckles first, then wrap their pads around the little brass shaft.
function glove(s,pose) {
  const b=new Cut().as(grain.hide)
  const spread=pose===1?1:0,grasp=pose===2?1:0
  b.loft(leather,[
    [-.082,.014,.029,-.021,s*.009,.87],[-.066,.029,.046,-.023,s*.005,.96],
    [-.041,.035,.052,-.024,0,1],[-.014,.032,.042,-.018,0,.91],
    [.028,.03,.034,-.008,0,.83],[.039,.011,.016,0,0,.67]
  ],13,10)
  b.oval(saddle,-s*.016,-.044,-.031,.022,.038,.041,9,5)
  for(let j=0;j<4;++j) {
    const z=-.056+.0213*j,edge=j-1.5
    const len=[.063,.073,.068,.056][j],tip=z+spread*edge*.008
    const r=[.0125,.013,.0121,.011][j]
    const finger=[
      [s*.013,-.048,z,.734],[s*.021,-.064,z,1.058],
      [s*(.019+.001*spread-.007*grasp),-.067-.305*len,z+.18*(tip-z),.974],
      [s*(.011+.009*spread-.016*grasp),-.068-.53*len+grasp*.008,z+.41*(tip-z),1.012],
      [s*(-.003+.017*spread-.023*grasp),-.068-.72*len+grasp*.018,z+.63*(tip-z),.853],
      [s*(-.018+.026*spread-.026*grasp),-.068-.778*len-.007*spread+.028*grasp,z+.81*(tip-z),.877],
      [s*(-.029+.029*spread-.022*grasp),-.063-.773*len-.016*spread+.043*grasp,tip,.784],
      [s*(-.034+.032*spread-.017*grasp),-.058-.75*len-.025*spread+.048*grasp,tip,.26]
    ]
    b.line((u,v)=>v>.789?saddle:v>.157&&v<.26?worn:leather,finger,r,7,12,false,.894,[0,0,1])
    b.line(seam,[[s*.031,-.039,z+.002,.03],[s*.034,-.059,z,.812],[s*.031,-.072,z,.024]],.0021,4,4)
    if(j<3) b.line(saddle,[[s*.032,-.016,-.024+edge*.009,.12],[s*.036,-.04,z+.01,.71],
      [s*.029,-.064,z+.011,.16]],.0017,3,5)
  }
  b.line(worn,[[-s*.011,-.024,-.043,.67],[-s*.026,-.033,-.055,1.2],
    [-s*.039,-.042,-.066-.009*spread,.97],[-s*.046,-.056,-.066-.017*spread+.009*grasp,.846],
    [-s*(.04+.012*spread),-.069,-.055-.026*spread+.019*grasp,.707],
    [-s*(.032+.019*spread),-.073,-.049-.039*spread+.022*grasp,.241]],.016,8,11)
  // A long patch over the knuckles and a hand-sewn edge. These are
  // part of all three poses, so the seam follows the closing fingers.
  b.oval(worn,s*.026,-.044,-.021,.011,.024,.037,10,6)
  b.as(grain.flax)
  for(let j=0;j<6;j++){
    const z=-.054+.011*j
    b.line(seam,[[s*.033,-.048,z,.56],[s*.037,-.047,z+.003],[s*.035,-.048,z+.006,.47]],.00135,4,3)
  }
  return b
}

export function hands(arm,mat,s) {
  const hand=joint(arm,'Wrist',0,-.277,0)
  const grip=joint(hand,'Palm',-.033*s,-.075,-.021)
  const mesh=glove(s,0).mount(hand,mat,'Chamois glove')
  const flex=shapes(mesh,...[1,2].map(i=>{
    const points=glove(s,i).p
    return (x,y,z,j)=>[points[3*j]-x,points[3*j+1]-y,points[3*j+2]-z]
  }))
  // A narrow edge of worn leather below the green wool.
  const cuff=new Cut().as(grain.hide)
  // Under the loose wool the glove continues up to the forearm. Its
  // narrow stitching appears when the sleeve slides up over the creel.
  cuff.loft(saddle,[[-.289,.037,.044],[-.264,.039,.047],[-.246,.048,.053],
    [-.233,.044,.049],[-.205,.052,.055],[-.181,.055,.057]],12,9)
  for(const height of [-.248,-.238,-.217])
    cuff.loop(height===-.238?seam:leather,circle(14,a=>[.046*sin(a),height+.004*cos(a),.052*cos(a)]),.003,4,15)
  for (const height of [-.284,-.291])cuff.loop(height>-.29?seam:saddle,
    circle(16,a=>[.039*sin(a),height,.051*cos(a)-.013]),.0052,4,17)
  cuff.mount(arm,mat,'Wrist binding')
  return {hand,grip,flex}
}

// Two-link arm solve, in the spine's local space, with a separate wrist
// target. The palm stays on the object as the upper arm and elbow turn.
const reach=vec(),wrist=vec(),elbow=vec(),pole=vec(),dir=vec()
const fingers=vec(),normal=vec(),palm=vec(),goal=vec()
const qTop=new THREE.Quaternion(),qFore=qTop.clone(),qWrist=qTop.clone(),q=qTop.clone()
const basis=new THREE.Matrix4(),upper=vec(),lower=vec(),rest=vec(),prev=vec()
const original=vec(),bendAxis=vec(),baseline=new THREE.Quaternion()
function transport(orientation,prior,target) {
  // Carry the sleeve around the upper arm on the plane of the flexed
  // elbow. This also handles the forearm turning all the way over.
  baseline.setFromRotationMatrix(basis.makeBasis(original,prior,palm.crossVectors(original,prior)))
  q.setFromRotationMatrix(basis.makeBasis(bendAxis,target,palm.crossVectors(bendAxis,target)))
  orientation.premultiply(q.multiply(baseline.invert()))
}
function guide(arm,w,open,close,px,py,pz,swing=0,arc=0,plant=0,forward=0) {
  if(w<=0)return
  const {top,fore,hand,grip,flex,s}=arm
  fingers.normalize().negate()
  normal.addScaledVector(fingers,-normal.dot(fingers)).normalize().multiplyScalar(-s)
  palm.crossVectors(normal,fingers)
  basis.makeBasis(normal,fingers,palm)
  qWrist.setFromRotationMatrix(basis)
  wrist.copy(grip.position).applyQuaternion(qWrist).negate().add(goal)
  // Interpolate the wrist path before solving. Blending the two joint
  // rotations separately takes a discontinuous path near a raised elbow.
  qTop.copy(top.quaternion)
  qFore.multiplyQuaternions(qTop,fore.quaternion)
  upper.copy(axis).applyQuaternion(qTop)
  lower.copy(axis).applyQuaternion(qFore)
  rest.copy(upper).multiplyScalar(.279).addScaledVector(lower,.277)
  reach.copy(rest).lerp(dir.subVectors(wrist,top.position),w)
  reach.x+=s*swing*sin(PI*w)
  if(forward)reach.z-=forward*sin(PI*w)
  if(arc)reach.y+=arc*Math.pow(Math.max(0,sin(PI*w)),.689)
  qWrist.copy(q.multiplyQuaternions(qFore,hand.quaternion).slerp(qWrist,w))
  const d=clamp(reach.length(),.094,.555)
  reach.normalize()
  wrist.copy(top.position).addScaledVector(reach,d)
  const span=.5*(d+(.279*.279-.277*.277)/d)
  const bend=sqrt(Math.max(0,.279*.279-span*span))
  rest.normalize()
  prev.copy(upper).addScaledVector(rest,-upper.dot(rest)).normalize()
  pole.set(px,py,pz).normalize()
  pole.lerp(prev,(1-w)*(1-plant))
  pole.y-=sin(PI*w)*swing*7.1
  pole.addScaledVector(reach,-pole.dot(reach)).normalize()
  elbow.copy(top.position).addScaledVector(reach,span).addScaledVector(pole,bend)
  original.crossVectors(upper,lower).normalize()
  bendAxis.crossVectors(pole,reach).normalize()
  transport(qTop,upper,dir.subVectors(elbow,top.position).normalize())
  transport(qFore,lower,dir.subVectors(wrist,elbow).normalize())
  top.quaternion.copy(qTop)
  fore.quaternion.copy(qTop.invert().multiply(qFore))
  if(forward){
    // The knuckles travel with the forearm until they rise above the
    // breast. A world-space wrist blend can unwind the cuff mid-reach.
    // Give the wrist a small inward curl on the way up. Track the actual
    // mouth target over the final short arc, when the forearm is upright.
    q.set(.27,s*.182,-s*.203,.9235).normalize()
    if(w>.86)q.slerp(qFore.invert().multiply(qWrist),range(w,.86,1))
    hand.quaternion.slerp(q,w)
  }else hand.quaternion.copy(qFore.invert().multiply(qWrist))
  flex[0]=mix(flex[0],open,w)
  flex[1]=mix(flex[1],close,w)
}

const pulse=(t,a,b,c,d)=>range(t,a,b)*(1-range(t,c,d))

// Small gestures bracket the portraits, so that a greeting is answered
// just as the camera leaves the speaker and returns to the traveler.
export function gestures(body,head,load,bell,arms) {
  const right=arms[1],left=arms[0]
  const sleeve=right.fore.getObjectByName('Deep cuff')
  const mark=vec(.151,-.03,.139)
  let paused=0,walked=0,brace=0,cinch=0,tug=0
  const swing=[0,0],lag=[0,0]
  const prior=arms.map(a=>({top:a.top.quaternion.clone(),fore:a.fore.quaternion.clone()}))
  const motion={grip:right.grip,weight:0,keyTurn:0,strap:0,tailored:false,reach:[0,0],pose}
  function pose(t,dt,speed,riding,busy,story,whistle,horse,saddle,ride,gait) {
    const id=story?.event||'',clock=story?.age??40
    const age=id==='lake'?clock-.583*range(clock,3.082,4.411):clock
    const carrying=id==='lake'&&age<6.6
    const hurry=range(speed,.44,2.86)
    const free=(1-riding)*(carrying||id==='bridge'&&age<1.93||(id==='armillary'||id==='mill')&&age<3.17?1:1-hurry)*(1-busy)
    const active=free*(carrying?1:1-whistle)
    motion.weight=motion.keyTurn=0
    sleeve.scale.y=1
    const heights=motion.reach
    heights[0]=heights[1]=0
    if(!dt||speed>.47||riding>.01||id&&age<6||whistle>0)paused=0
    else paused+=dt
    if(!dt||riding>.01)walked=0
    else if(speed>.61)walked+=dt
    for(const a of arms) {
      const arm=a.s>0?gait.form.right:gait.form.left
      const flick=gait.weight*(1-riding)
      const index=a.s>0?1:0
      // On foot the forearm follows the shoulder a fraction late.
      // Save only the free swing, before any reach or grasp takes over.
      const last=prior[index]
      if(dt&&speed>.028&&!busy&&!saddle?.busy&&!riding&&!whistle&&(!id||age>7)&&!gait.arrival){
        const follow=range(speed,.028,.336)
        a.top.quaternion.slerp(last.top,follow*Math.exp(-dt*51))
        a.fore.quaternion.slerp(last.fore,follow*Math.exp(-dt*44))
      }
      last.top.copy(a.top.quaternion)
      last.fore.copy(a.fore.quaternion)
      const drive=dt?clamp((arm-swing[index])/dt,-7,7):0
      lag[index]=dt?damp(lag[index],drive,14.3,dt):0
      swing[index]=arm
      const trail=lag[index]*flick
      a.hand.rotation.set(.054*riding+.038*sin(t*1.86+a.s)*free-.109*arm*flick-.023*trail,
        a.s*(-.075*flick+.013*trail),a.s*(.022+.051*riding+.062*flick-.008*trail))
      a.flex[0]=.069*free
      // The hand at the front of a stride is loose, with curled fingers.
      // Close a little more on the drive, then relax past the hip. The
      // rein, stirrup and story grips take over below.
      const energy=range(speed,1.75,4.19)
      const driveHand=range(arm,-.49,.39)
      const curl=.15+.273*energy+(.047+.044*energy)*driveHand
      a.flex[1]=clamp(.72*riding+.071*speed+flick*curl)
    }
    // The narrow strap bites on a long climb. Catch it as the left
    // arm comes forward, then let it slip back when the path levels.
    const quiet=(!id||age>7)&&whistle<=0&&!busy&&riding<=0
    const hiking=range(speed,.61,1.29)*range(speed,3.2,2.12)
    const check=pulse(walked%14.2,4.49,5.17,6.12,6.91)
    const climb=range(gait.grade,.077,.246)
    const hold=quiet?hiking*Math.max(check,climb):0
    brace=dt?damp(brace,hold,hold>brace?6.9:8.41,dt):0
    const sash=motion.tailored
    // Start a new interaction from the hand's current hold. On release,
    // the fingers leave the strap before the weight settles on the back.
    if(brace>.002){
      if(sash){
        goal.set(-.018,.281+.012*climb,-.164)
        normal.set(.093,.052,1)
        fingers.set(.739,.503,-.271)
      }else{
        goal.set(-.183,.381+.019*climb,-.203)
        normal.set(.37,.073,1)
        fingers.set(.703,.641,-.108)
      }
      guide(left,brace,.062,sash?.368:.787,-.59,-1,.142,.079)
      heights[0]=.44*brace
    }
    if(quiet&&walked>2.93&&paused>3.573&&paused<6.644){
      cinch=pulse(paused,3.608,4.32,5.024,5.958)*active
      tug=pulse(paused,4.338,4.662,4.811,5.512)*active
      if(paused>=6)walked=0
    }else{
      cinch=dt?damp(cinch,0,7.7,dt):0
      tug=dt?damp(tug,0,9.2,dt):0
    }
    if(cinch>.002){
      if(sash){
        goal.set(.039+.019*tug,.226-.031*tug,-.16-.014*tug)
        fingers.set(-.673,.594,-.188)
      }else{
        goal.set(.19,.393-.064*tug,-.169-.049*tug)
        fingers.set(-.554,.661,-.027)
      }
      normal.set(.011,-.022,1)
      guide(right,cinch,.126,sash?.356:.73,.93,-1,.014)
      load.position.y+=.037*tug
      body.rotation.x-=.071*tug
      head.rotation.x-=.159*cinch
      head.rotation.y-=.192*cinch
      heights[1]=.43*cinch
    }
    motion.strap=.54*brace+tug
    const support=motion.saddleSupport??=[0,0]
    support[0]=support[1]=0
    if(story?.flight) {
      // Hands curl around the two leather arches in front of the saddle.
      for(const arm of arms) {
        const s=arm.s,w=range(riding,.09,.84)
        body.worldToLocal(story.rail.localToWorld(goal.set(s*.239,.624,-.044)))
        normal.set(-s,.037,.048)
        fingers.set(.039*s,-.984,-.137)
        guide(arm,w,0,.969,s,-.43,.13,.058)
        heights[s>0?1:0]=w*.68
      }
      return
    }
    if(horse?.body&&!saddle?.flight&&(riding>0||saddle?.busy)) {
      const q=ride.progress, mount=saddle?.busy, s0=saddle?.side
      for(const arm of arms) {
        const s=arm.s, near=s===s0
        const firm=mount?range(q,near?.066:.117,near?.349:.396):riding
        const grasp=mount?range(q,near?.883:.918,near?.601:.557):0
        support[s>0?1:0]=mount?firm:0
        // Reach to the pommel with the near hand, cantle with the far
        // hand. After the crossing, gather the reins above the withers.
        const give=ride.give,shorten=-s*ride.steer
        // Keep the fists over the withers, a little apart on either side
        // of the crest. As the rider folds forward, the elbows open to
        // follow Rowan's nod without pumping the hands up and down.
        const advance=range(-ride.fold,.107,.416)
        const spread=.116+.018*advance+.006*shorten
        goal.set(s*spread,1.783+give*.39+ride.post*.17+.032*advance+.006*shorten,
          -.406+ride.fold*.175+give*.38+.033*shorten+.58*ride.reach)
        if(mount){
          // Start at the apron and slide up on to the raised rim.
          const lip=near?range(q,.505,.363):0
          // On the low side of a hill, plant on the part of the cantle
          // within reach. Slide toward the crown as the chest comes up.
          const rise=range(saddle.stepUp||0,.038,.213)*range(q,.527,.405)*range(q,.256,.366)
          const palmRoll=.037*(1-rise)*range(q,.498,.416)
          goal.x=mix(goal.x,s0*(near?.196+.053*lip:.009+.169*rise+palmRoll),grasp)
          goal.y=mix(goal.y,near?1.611-.081*lip:1.704-.086*rise*rise,grasp)
          goal.z=mix(goal.z,near?-.272+.085*lip:.261,grasp)
          goal.y+=(near?.059:.122)*sin(PI*grasp)
          // Give the shoulder room if the traveller first has to turn
          // around. Only the hand moving across Rowan needs this arc.
          const turn=range(s*(saddle.approach?.twist||0),.236,1.32)
          const arc=turn*range(q,.077,.138)*range(q,.303,.22)
          goal.x+=s0*.122*arc
          goal.y+=.087*arc
          if(!near){
            // Ease the glove round the flank before setting it down on
            // the cantle. On crossing, scoop up the opposite rein at
            // the pommel before raising it to the riding position.
            const around=range(q,.105,.225)*range(q,.394,.264)
            const gather=range(q,.661,.811)*range(q,.933,.817)
            goal.x+=s0*.405*around+s*.095*gather
            goal.y+=.349*around-.132*gather
            goal.z+=-.496*around-.046*gather
          }
        }
        body.worldToLocal(horse.body.localToWorld(goal))
        normal.set(-s*(1-.58*grasp),-.186-.598*grasp,.071)
        fingers.set(s*mix(-.186,.046,grasp),mix(-.26,-.087,grasp),mix(-.948,-.988,grasp))
        const lift=mount&&!near?range(q,.11,.218)*range(q,.557,.4):0
        const flare=.16*range(q,.251,.33)-1.12*range(q,.335,.268)
        guide(arm,firm,.012,.92,s*(mix(.142,1,grasp)+1.1*lift),-.942+.312*grasp+.499*lift,
          .704+.136*grasp+flare*lift,.066*(1-lift),.023,lift)
        heights[s>0?1:0]=firm*(.18+.225*grasp)
      }
      if(mount||riding>.995)return
    }
    if(free<=0)return
    if(whistle>0) {
      const caller=carrying?left:right,s=caller.s
      if(sash){
        goal.set(s*.067,-.088,-.115)
        fingers.set(-s*.484,.418,.676)
      }else{
        goal.set(s*.038,-.059,-.188)
        fingers.set(-s*.472,.44,-.713)
      }
      goal.applyQuaternion(head.quaternion).add(head.position)
      normal.set(-s*.603,-.09,.334)
      const call=whistle*free
      guide(caller,call,.056,.548,s*.531,-.948,-.089,.026,0,0,.209)
      support[carrying?0:1]=call
      heights[carrying?0:1]=whistle*free*.59
    }
    if(active<=0)return
    if((id==='wizard'||id==='hart'||id==='cathedral')&&age<6.4) {
      const reply=id==='wizard'?pulse(age,4.23,4.78,5.26,6.23):0
      const salute=active*(pulse(age,.017,.536,1.237,2.07)+reply)
      const inhale=.021*sin(age*5.42)
      goal.set(-.011,.352+inhale,sash?-.181-.372*inhale:-.213)
      fingers.set(-1,.305+inhale,.053)
      normal.set(.02,.042,1)
      guide(right,salute,.763,.077,.96,-1,.072)
      body.rotation.x-=.123*reply*active
      head.rotation.x-=.147*reply*active
      heights[1]=salute*.37
    } else if(id==='hermit'&&age<7.68) {
      const weight=pulse(age,.036,.649,6.081,7.164)*active
      const nod=pulse(age,5.077,5.98,6.161,7.264)*active
      const dip=.071*pulse(age,.734,1.56,4.99,5.91)
      for(const arm of arms) {
        const s=arm.s
        goal.set(s*(sash?.0258:.007),.417-dip,-.316-.024*nod)
        fingers.set(sash?-.17*s:-.48*s,1,sash?-.31:-.097)
        normal.set(-s,0,.017)
        guide(arm,weight,sash?.211:.974,sash?.094:0,s*(sash?.58:1),-1,.108)
      }
      body.rotation.x-=.131*nod
      head.rotation.x-=.103*nod
      heights[0]=heights[1]=.38*weight
    } else if(carrying) {
      const reach=pulse(age,.011,.592,5.59,6.449)*active
      const draw=range(age,.752,1.916),lift=range(age,1.901,3.452)
      const hold=pulse(age,1.566,3.339,4.376,5.241)*(1-hurry*.8)*(1-whistle)
      const close=pulse(age,.924,1.511,5.393,5.748)
      const turn=range(age,4.273,5.492)
      const side=sin(PI*turn)
      goal.set(.256-.092*draw+.251*lift,.384-.051*draw+.267*lift,-.597+.148*draw+.201*lift)
      palm.copy(mark).multiply(load.scale).applyQuaternion(load.quaternion).add(load.position)
      goal.lerp(palm,turn)
      goal.x+=side*.318+.02*hold*sin(6*age)
      goal.y+=.017*sin(4.2*age)-side*.051-.176*hurry*(1-turn)
      const direction=PI*turn
      // Rotate the palm with the arc of the key. The fingers point
      // out to the side as the hand crosses from the chest to the bag.
      if(sash){
        fingers.set(.023+.916*side-.494*turn**3,.22*(1-draw)+.24*lift+.15*side-.35*turn,-cos(direction))
        normal.set(-cos(direction*.68)-.22*turn,.69*(1-draw)+.88*turn**2,-.89*side)
      }else{
        fingers.set(.023,-sin(direction)+.22*(1-draw),-cos(direction))
        normal.set(-1,.69*(1-draw),0)
      }
      guide(right,reach,.837*(1-close),close,1,-.727,.034,.083)
      body.rotation.y-=.207*hold*active
      body.rotation.x-=.092*reach*(1-draw)
      head.rotation.y=mix(head.rotation.y,-.846,hold*active)
      head.rotation.x-=.209*hold*active
      head.rotation.z+=.122*hold*active
      motion.weight=reach*pulse(age,1.032,1.244,5.401,5.564)
      motion.keyTurn=sin(4.8*age)*.296*hold
      heights[1]=reach*(.663+.124*hold)
    } else if(id==='vault'&&story.unlock==='foot'&&age<2.88) {
      // Reverse the movement that stowed the key. The fingers open
      // when the crown begins to pull away toward the three leaves.
      const reach=pulse(age,.002,.263,1.78,2.71)*active
      const turn=range(age,.281,.721)
      sleeve.scale.y=1-reach*(.313-.113*range(age,.474,.807))
      const lift=range(age,.416,.867)
      const curl=pulse(age,.186,.302,.575,.789)
      const twist=range(age,1.076,1.491)
      const follow=range(age,1.531,2.461)
      const sweep=sin(PI*turn)
      goal.copy(mark).multiply(load.scale).applyQuaternion(load.quaternion).add(load.position)
      palm.set(.396-.052*lift,.462+.121*lift+.089*follow,-.541-.053*lift)
      goal.lerp(palm,turn)
      goal.x+=.342*sweep
      goal.y-=.053*sweep
      if(sash){
        fingers.set(.339*turn+.159*twist+.881*sweep-.519*(1-turn)**3,-.097+.759*turn+.08*sweep,cos(PI*turn))
        normal.set(-.26-.74*turn+.817*twist,.82-.38*turn+twist,.164*turn-.93*sweep)
      }else{
        fingers.set(.339*turn+.159*twist,-(1-turn)-sweep*.216+.641*turn,-turn)
        normal.set(-1+.817*twist,.44*turn+twist,.164*turn)
      }
      const transfer=range(age,.193,.41)
      guide(right,reach,.788*(1-curl),curl,1-.854*transfer,.511-1.82*transfer,.435-.762*transfer,.075)
      body.rotation.y-=(.163*(1-turn)+.067*turn)*reach
      body.rotation.x-=.098*reach*turn
      head.rotation.x+=reach*(-.138*(1-lift)+.247*follow)
      head.rotation.y-=.498*(1-turn)*reach
      motion.weight=reach*pulse(age,.184,.268,.898,1.054)
      motion.keyTurn=-.094*lift
      heights[1]=reach*(.69+.28*lift)
    } else if((id==='ringer'||id==='folio')&&age<2.24&&story.grip) {
      // Hover briefly over the plunger. On the folio the first two fingers
      // carry the corner up, then slip free as the page takes its own weight.
      const page=id==='folio'
      const grasp=pulse(age,.021,.473,page?.809:.993,page?1.542:1.527)*active*(1-story.release)
      const curl=pulse(age,.381,.523,.774,1.189)
      const lift=page?range(age,.509,1.06):0
      const load=page?lift:pulse(age,.491,.673,.828,1.168)
      sleeve.scale.y=1-.319*grasp
      body.rotation.x-=grasp*((page?.214:.108)+.043*load-.092*lift)
      body.rotation.y+=grasp*(.121-.196*lift)
      head.rotation.x-=grasp*(.24+.086*load-.298*lift)
      head.rotation.y-=grasp*(.164-.209*lift)
      body.worldToLocal(goal.copy(story.grip))
      goal.y+=page?.015:.0024
      goal.z+=page?.021:.014
      normal.set(-.163-.542*lift,-1+.543*lift,.196-.28*lift)
      fingers.set(-.21-.397*lift,-.318+.755*lift,-1)
      guide(right,grasp,.864-(page?.579:.143)*curl,page?.263*curl:.09*curl,.94,-1,.193,.053,page?.175:.208)
      heights[1]=grasp*(.688+.212*lift)
    } else if(id==='mill'&&age<3.17&&story.grip) {
      // At the high point the thumb rolls over the brass. The hips
      // settle back before the water starts pulling on the gate.
      const grasp=pulse(age,.034,.507,1.932,2.703)*active*(1-story.release)
      const curl=pulse(age,.384,.552,1.831,2.226)
      const load=range(age,.55,1.77),strain=sin(PI*load)
      const recoil=pulse(age,1.463,1.819,1.832,2.31)
      sleeve.scale.y=1-.258*grasp
      body.rotation.x-=grasp*(.134-.149*load-.056*recoil)
      body.rotation.y+=grasp*(.18-.151*load+.052*strain)
      head.rotation.x-=grasp*(.176+.184*load-.103*strain)
      head.rotation.y-=.092*grasp
      body.worldToLocal(goal.copy(story.grip))
      normal.set(-.163,-1,.141-.581*load)
      fingers.set(-.113,-.369*load-.114,-1)
      guide(right,grasp,.81*(1-curl),.988*curl,.9,-1,.19,.066)
      heights[1]=grasp*(.704+.162*strain)
    } else if(id==='armillary'&&age<3.17&&story.grip) {
      // The handle describes a complete circle in the plane of the bezel.
      // First shift the shoulder, then solve for the knuckles in that frame.
      const pull=pulse(age,.008,.312,2.46,3.09)*active*(1-story.release)
      const curl=pulse(age,.235,.327,2.337,2.66)
      sleeve.scale.y=1-.307*pull
      const effort=pulse(age,.514,1.24,1.47,2.13)
      body.rotation.x-=pull*(.086+.125*effort)
      body.rotation.y+=pull*(.095+.036*effort)
      head.rotation.x-=pull*(.238+.136*effort)
      head.rotation.y-=.144*pull
      body.worldToLocal(goal.copy(story.grip))
      normal.set(-.269,-.971,-.234)
      fingers.set(.923,-.235,-.392)
      guide(right,pull,.813*(1-curl),.98*curl,.426,-1,.076,.071)
      heights[1]=pull*.82
    } else if(id==='bridge'&&age<1.91) {
      const strike=pulse(age,.007,.546,.831,1.646)*active
      const windup=pulse(age,.017,.253,.346,.546)+pulse(age,.831,1.101,1.174,1.577)
      goal.copy(bell.position)
      goal.y-=.047
      goal.multiply(load.scale).applyQuaternion(load.quaternion).add(load.position)
      if(sash){
        // Strike the outside lip on the first chime, then draw back
        // before the swinging bell returns under its own weight.
        goal.x-=.016+.058*windup+.093*range(age,.493,.61)
        goal.y-=.031+.044*windup
        goal.z-=.021+.13*windup+.039*range(age,.491,.65)
      }else{
        goal.x-=.086*windup+.022*sin(24*age)
        goal.y-=.044*windup
        goal.z-=.13*windup
      }
      fingers.set(.121-(sash?.533*windup:0),.635,.789)
      normal.set(1,-.064,.04)
      guide(left,strike,.617,.137,-1,-.482,.342,.26)
      head.rotation.y+=.293*strike
      body.rotation.y+=.092*strike
      heights[0]=strike
    }
  }
  return motion
}
