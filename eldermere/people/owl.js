import * as THREE from 'three'
import {FeatherMesh} from './owl-mesh.js'
import {clamp,range,mix,delta,turn,damp,spline,TAU,joint,dice,vec} from './etch.js'
import {makeBreast,makeCope,scales} from './owl-cope.js'
import {makeFace} from './owl-face.js'
import {makeWing,makeTail} from './owl-wing.js'

const {cos,sin,PI,max,min,atan2,hypot}=Math
const pulse=(t,a,b,c,d)=>range(t,a,b)*range(t,d,c)
const easeAngle=(a,b,t)=>a+delta(a,b)*t
const heading=(p,q)=>atan2(p.x-q.x,p.z-q.z)
const halfPi=PI*.5
const axis=vec(0,1,0),aim=vec(),knee=vec(),at=vec()
function tarsi(root,torso,material,s){
  const ankle=joint(root,'Tarsus and toes',s*.089,0,0)
  const hip=joint(torso,'Haunch',s*.088,.308,.036)
  const feather=new FeatherMesh(),shin=new FeatherMesh()
  const r=dice(51143+s)
  feather.loft(0xe2c698,[[0,.024,.025,0],[.073,.039,.04,.002],[.344,.056,.061,.006],
    [.655,.071,.079,.014],[.94,.064,.088,.024],[1,.029,.048,.022]],18,16)
  for(let j=0;j<42;j++){
    const a=TAU*r(),c=cos(a),d=sin(a),y=r()*.69+.11
    const q=.027+.056*y
    feather.line(j%4===0?0x936844:0xf0d4a3,[[q*d,y+.16,q*c,.48],
      [(q+.011)*d,y,(q+.01)*c,.934],[q*d,y-.153,q*c,.08]],.0054,4,4)
  }
  shin.loft(0xd1a76f,[[0,.021,.02],[.061,.021,.021],[.261,.016,.017],
    [.712,.021,.024],[.91,.026,.031],[1,.024,.026]],14,11)
  for(let j=0;j<9;j++){
    const y=.089+.0813*j
    shin.line(0x9b693e,[[-.019,y,.003],[-.01,y+.011,-.019],[0,y,-.022],[.014,y+.023,-.008]],.0018,4,5)
  }
  const thigh=feather.mount(root,material,'Feathered thigh')
  const shank=shin.mount(root,material,'Pale leg')
  const toes=[]
  for(let j=0;j<4;j++){
    const f=j>=2?1:-1, dx=[-.023,.009,-.018,.021][j]*s
    const b=new FeatherMesh()
    const z=.005*(j%2)
    // Two toes forward, two behind the rod. The bridge of each toe is
    // just above the curved oak and each dark hooked tip curls underneath.
    b.line(0xbe8753,[[0,.008,0,1.32],[0,.014,f*(.012+z),1.02],[dx*.48,.008,f*.025,1.19],
      [dx*.81,-.003,f*.037,.93],[dx,-.014,f*.044,1.147],[dx,-.026,f*.049,.77]],.0113,8,14)
    for(let i=0;i<4;i++){
      const h=i*.21,x=dx*h,y=.024-.021*h*h,d=f*(.014+.035*h)
      b.line(0xe5b777,[[x-.007,y-.009,d,.37],[x,y,d,1],[x+.007,y-.008,d,.27]],.00264,4,4)
    }
    b.line(0x462d1d,[[dx,-.018,.047*f,1.086],[dx,-.03,.053*f,.918],
      [dx,-.048,.052*f,.593],[dx,-.061,.044*f,.367],[dx,-.073,.03*f,.03]],.0089,8,10)
    b.line(0xaa7643,[[dx,-.022,.055*f,.064],[dx,-.037,.059*f,.859],[dx,-.049,.056*f,.034]],.00245,4,5)
    const finger=b.mount(ankle,material,'Hooked toe',false)
    finger.position.set([-.011,.015,-.012,.013][j]*s,0,0)
    toes.push(finger)
  }
  function link(piece,from,to){
    aim.subVectors(to,from)
    piece.scale.y=aim.length()
    piece.position.copy(from)
    piece.quaternion.setFromUnitVectors(axis,aim.normalize())
  }
  function pose(lift,reach,flare,spring){
    hip.updateWorldMatrix(true,false)
    at.setFromMatrixPosition(hip.matrixWorld)
    root.worldToLocal(at)
    ankle.position.set(s*(.091-.011*lift+.038*flare),lift*.203+.041*flare,.247*lift-.206*flare)
    ankle.rotation.x=-.986*lift+.39*flare
    for(let i=0;i<4;i++){
      const f=i>=2?1:-1
      toes[i].rotation.x=f*(-.714*reach+.319*lift)
      toes[i].rotation.y=.238*(i%2?1:-1)*s*reach
    }
    knee.set(.105*s,.127-.047*spring+.115*lift,.083+.196*lift-.151*flare)
    link(thigh,knee,at)
    link(shank,ankle.position,knee)
  }
  return pose
}

function* shoulders(rack,material) {
  const pads=[]
  for(const side of [-1,1]){
    const b=new FeatherMesh()
    const profile=[[-.18,.006,.013,.092],[-.151,.031,.069,.067],[-.083,.046,.111,.02],
       [.028,.058,.113,-.007],[.097,.055,.108,-.014],[.161,.037,.064,-.025],[.19,.009,.032,-.011]]
    b.loft((u,v)=>v>.488?0x996039:0x84512d,profile,20,14)
    yield* scales(b,profile,4456+side,.072,.729,17,5,PI)
    const pad=b.mount(rack,material,'Scapular mantle')
    pad.position.set(side*.171,.382,-.003)
    pads.push(pad)
  }
  return (arm,y,z)=>{
    const k=1-arm*.967
    for(const p of pads){
      p.position.y=y-.148*k
      p.position.z=z+.085*k
      p.scale.set(1-.518*arm,k,k)
    }
  }
}

function* anatomy(root,head,ink){
  const material=(kind,hatch=1)=>ink({kind,hatch,color:0xffffff,side:THREE.DoubleSide,vertexColors:true})
  const materials={plume:material('libraryOwl',.93),brass:material('libraryBrass',.936),velvet:material('cloth',.84)}
  const hips=joint(root,'Body hinge',0,.373,0)
  const torso=joint(hips,'Velvet and down',0,-.373,0)
  const left=tarsi(root,torso,materials.plume,-1)
  yield
  const right=tarsi(root,torso,materials.plume,1)
  yield
  const breast=yield* makeBreast(torso,materials)
  yield
  const cope=yield* makeCope(torso,materials)
  yield
  const tail=yield* makeTail(torso,materials)
  yield
  const pivot=joint(torso,'Shoulder line',0,.568,-.071)
  const rack=joint(root,'Pectoral girdle')
  const cover=yield* shoulders(rack,materials.plume)
  const wings=[]
  for(const side of [-1,1])wings.push(yield* makeWing(rack,materials,side))
  yield
  const face=yield* makeFace(head,materials)
  const nape=joint(torso,'Articulated neck',0,.783,-.102)
  const v=vec()
  function local(p){
    p.updateWorldMatrix(true,false)
    v.setFromMatrixPosition(p.matrixWorld)
    return root.worldToLocal(v)
  }
  function pose(t,phase,start,landing,bank,look,tilt,cant,blink,bow,curious,page,jump){
    const off=start
    const hop=pulse(jump,3.986,4.183,4.55,4.835)
    const perch=range(page,4.761,5.392)
    const flying=range(off,-.072,.417)*range(landing,.127,-.48)+.393*hop
    const altitude=range(off,.031,.472)*range(landing,-.011,-.472)+.648*hop
    const reach=range(off,-.274,.238)*range(landing,.949,.233)+.429*pulse(jump,3.882,4.071,4.727,5.134)
    const crouch=pulse(off,-.394,-.139,-.111,.066)+pulse(landing,-.015,.125,.157,.463)
      +.721*pulse(jump,3.691,3.924,3.973,4.101)+.807*pulse(jump,4.766,4.907,4.956,5.241)+.316*perch
    const raise=pulse(off,-.08,.117,.171,.34)
    const flare=pulse(landing,-.639,-.284,-.196,.019)+.426*pulse(jump,4.475,4.637,4.712,4.84)
    const rest=1-flying
    const beat=sin(phase)
    const power=.9+.131*sin(phase*.279)
    const strength=.939-.681*pulse(off%4.76,2.18,2.786,3.341,4.249)
    const stroke=sin(phase)*strength*power
    const rapid=sin(phase-.916)*strength
    const bend=(rapid-stroke)*.481-.083*cos(phase)*strength
    const lean=sin(phase-1.96)*strength
    hips.position.y=.373-.059*crouch-.026*bow+.026*raise+.0038*sin(t*2.53)*rest-.061*perch
    hips.rotation.x=-.071-.993*flying-.213*crouch-.187*bow+.051*beat*flying+.123*flare
    hips.rotation.y=(.386+.072*sin(t*.689))*rest+.071*bank-.426*range(page,5.061,5.956)
    hips.rotation.z=bank*.164
    breast[0]=.51+.404*sin(t*2.614)+.097*beat
    cope(reach,clamp(flying*(.61+.387*rapid)+.114*crouch))
    tail(clamp(flying*.76+reach*.17+.41*flare),-.194*flying+.074*rapid*flying+.593*flare,.209*bank)
    const shoulder=local(pivot)
    const y=shoulder.y,z=-hypot(shoulder.x,shoulder.z)
    rack.rotation.y=hips.rotation.y*rest
    cover(reach,y,z)
    for(let i=0;i<2;i++){
      const side=i?1:-1
      const spread=clamp(reach+(i?.067:-.067)*pulse(landing,.139,.316,.477,.76))
      const fan=pulse(landing,-.402,-.143,.162,.519)
      const settle=pulse(landing,.064,.222,.255,.641)
      const sweep=.087*spread+.849*stroke*flying+.347*pulse(off,1.498,2.148,3.278,4.096)+.788*raise+fan*(.703-.167*side)+side*settle*.436
      const back=side*rest*.006
      wings[i].pose(.141,y-back*.085,z-back,spread,sweep,
        bend*flying-.223*raise-.362*fan+.304*settle*side,
        -.157*reach+.204*cos(phase)*flying+.246*fan,lean*.58*flying-.178*raise)
    }
    const opening=pulse(off,-.059,.107,.145,.347)+pulse(landing,-.641,-.277,-.088,.084)+pulse(jump,3.961,4.046,4.695,4.893)
    left(altitude,opening,flare,crouch)
    right(altitude,opening,flare*.917,crouch)
    head.position.copy(local(nape))
    head.position.x+=.021*sin(cant*4)*rest
    head.position.y+=.033*flying+.014*curious-.022*bow+.027*rest
    head.position.z-=.031*flying+.043*curious+.026*rest+.019*bow
    head.rotation.order='YXZ'
    head.rotation.y=look
    head.rotation.x=tilt-.349*bow-.079*crouch
    head.rotation.z=cant-bank*.677
    face(blink,curious,.13*flying*beat+.6*bow+.526*crouch,t,range(page,5.157,5.731))
  }
  return {pose,wings}
}
const touchDown=2.113
const upperRail=vec(141.932,-2.313,-130.28)
const flutter=(t,c,w=.136)=>pulse(t,c-w*.41,c,c+.009,c+w*.61)

export function makeKeeper({root,head,ink,path,origin,end,cue,defer=false}){
  // Split mesh assembly across the walk down the passage. Direct
  // bookmarks finish the same sequence before the first pose is shown.
  const pieces=anatomy(root,head,ink)
  let rig=null
  function assemble(complete=false){
    if(rig)return true
    const limit=complete?0:performance.now()+3.64
    do{
      const part=pieces.next()
      if(part.done){rig=part.value;return true}
    }while(complete||performance.now()<limit)
    return false
  }
  if(!defer)assemble(true)
  const from=vec()
  const target=vec(),previous=vec()
  const tangent=vec(),before=vec(),after=vec()
  let glance=0,roll=0,course=halfPi,offCourse=0,land=-1
  let orbit=-1,far=false,passed=0,heave=0,followLag=0
  // Her approach curves around the island. This lets her come back at
  // the rail facing her visitor instead of turning through a planted foot.
  const landing=[
    [139.29,-.55,-130.44],[140.11,-.54,-132.17],[141.48,-.785,-133.61],
    [143.08,-1.177,-133.41],[143.35,-1.683,-132.317],
    [142.62,-1.857,-131.727],[142.018,-2.08,-131.665],[end.x,end.y,end.z]
  ]
  // She circles once over the opening pages to catch the traveller's
  // eye again before climbing into the long curve across the gallery.
  const circle=[
    [114.46,-132.1],[115.79,-131.93],[117.45,-130.85],[117.51,-129.334],
    [116.28,-128.34],[115.22,-128.433],[115.07,-129.47],[116.61,-130.24],
    [118.46,-130.113],[120.27,-129.78],[121.27,-130.22],[123.07,-129.63]
  ]
  function cruise(v,d,t){
    const q=path.sample(min(path.book-.17,d))
    const a=range(d,path.bell+1.39,path.first+1.42)
    const x=q.x+.214*sin(t*.923)*a
    const lift=pulse(t,.418,1.51,3.31,5.249)
    const z=-129.89+(q.z+129.89)*.674-1.561+.745*sin(t*1.054-.352)-.774*lift
    const h=q.y+3.184+.28*sin(t*1.105)+.244*sin(t*.428)+1.33*lift+2.441*pulse(t,.803,2.008,3.26,4.836)
    const bank=pulse(t,.714,1.34,4.667,5.973)
    if(bank>0){
      const aim=spline(circle,clamp((t-.896)/4.668))
      v.set(mix(x,aim[0],bank),h,mix(z,aim[1],bank))
    }else v.set(x,h,z)
  }
  function arm(s,t,instant){
    previous.copy(root.position)
    if(instant){
      land=-1
      offCourse=roll=passed=heave=followLag=0
      far=false
      glance=0
      course=halfPi
      orbit=-1
      if(s.arrival>=0){
        land=touchDown+4.6
        far=true
      }
    }
    const start=s.intro-2.04
    if(start<=0){
      root.position.copy(origin)
      root.rotation.set(0,halfPi,0)
      return
    }
    if(land<0&&start>1.133&&(s.progress>path.book-6.481||s.arrival>=0)){
      land=0
      from.copy(root.position)
    }
    // A reader can walk back into the narrow passages. The owl waits
    // for them in open air over the first span, above the moving leaves.
    const d=min(max(s.progress,path.bell)+5.592,path.book-.6)
    const flight=range(start,0,1.39)
    cruise(target,d,start)
    if(!s.guided&&(s.speed<.42||s.progress<path.bell-.16)&&start>1.081&&land<0){
      if(orbit<0)orbit=0
      orbit+=.867*t
      offCourse=damp(offCourse,1,2.81,t)
    }else{
      offCourse=damp(offCourse,0,2.38,t)
      if(offCourse<.004)orbit=-1
    }
    if(orbit>=0){
      target.x+=offCourse*(1.73*sin(orbit)+.094)
      target.z+=offCourse*1.539*(cos(orbit)-1)
    }
    if(land<0){
      const release=range(start,.141,1.524)
      const lift=range(start,0,1.019)
      target.x=mix(origin.x,target.x,release)
      target.z=mix(origin.z,target.z,release)-.573*sin(PI*flight)
      target.y=mix(origin.y,target.y,lift)+.111*sin(flight*PI)
      // Ease into a resumed crossing. Remove the previous wingbeat
      // displacement before integrating the next body position.
      followLag=s.guided?max(0,followLag-1.831*t):1
      if(followLag>0)root.position.y-=heave
      root.position.lerp(target,instant||followLag===0?1:1-Math.exp(-t*5.4/followLag))
      if(start<.68){
        root.position.y=mix(origin.y,target.y,1)
        root.position.y+=.063*pulse(start,.002,.121,.166,.491)
      }
    }else{
      const prev=land
      land+=t
      const w=clamp(land/touchDown)
      const step=spline(landing,w)
      const offset=1-range(w,0,.4)
      if(!far){
        root.position.set(step[0]+(from.x-landing[0][0])*offset,
          step[1]+(from.y-landing[0][1])*offset,step[2]+(from.z-landing[0][2])*offset)
      }else root.position.copy(end)
      if(prev<touchDown&&land>=touchDown){
        far=true
        cue('Touch',end,.717)
      }
    }
    if(far)root.position.copy(end)
    tangent.subVectors(root.position,previous)
    let desired=course
    if(land>=0&&land<touchDown){
      const w=clamp(land/touchDown)
      before.fromArray(spline(landing,max(0,w-.111)))
      after.fromArray(spline(landing,min(1,w+.111)))
      desired=heading(before,after)
    }else if(land>=touchDown)desired=halfPi
    else if(orbit<0&&s.guided){
      const shift=.468
      cruise(before,d-shift,start-.19)
      cruise(after,d+shift,start+.19)
      desired=heading(before,after)
    }else if(tangent.x*tangent.x+tangent.z*tangent.z>.000003)desired=heading(previous,root.position)
    const angle=delta(course,desired)
    const turnRate=land>=0?9.66:6.66
    course+=clamp(angle*(1-Math.exp(-t*turnRate)),-4.67*t,4.67*t)
    const turnIn=range(start,.017,.981)
    const turnOut=range(land,touchDown-.419,touchDown-.112)
    const bank=clamp(-angle*1.163,-.551,.551)*turnIn*(1-turnOut)
    roll=damp(roll,bank,6.872,t)
    // Course is continuous. Keep that winding while she pivots off the
    // perch, even when her course passes the opposite heading mid-turn.
    const yaw=land>=touchDown?halfPi:easeAngle(mix(halfPi,course,turnIn),halfPi,turnOut)
    root.rotation.order='YXZ'
    root.rotation.set(0,yaw,roll*(1-turnOut))
  }
  function pose(s,dt,t,player){
    if(!rig){
      if(s.progress<path.start-4.81){
        root.visible=false
        s.leading.copy(origin).y+=.792
        return
      }
      assemble(true)
    }
    root.visible=s.active
    const start=s.intro-2.04
    arm(s,dt,dt===0)
    const landing=land<0?-100:land-touchDown
    const pathing=range(start,-.106,.542)*range(landing,-.03,-.473)
    const flight=range(start,.04,.371)*range(landing,-.116,-.664)
    const page=s.turnage,returning=s.closing>=0
    // Follow the departing tree with her eyes, then spring toward her
    // old roost. Her feet reach forward again on the return journey.
    const jump=returning?4.011+(s.closing-.892)*(.829/.732):page
    const hop=returning?1-range(jump,4.011,4.84):range(jump,4.011,4.84)
    const lean=pulse(jump,3.744,4.156,4.419,4.836)
    if(page>=4.011||returning){
      root.position.lerpVectors(end,upperRail,hop)
      const u=clamp((jump-4.011)/.829)
      root.position.y+=2.074*u*(1-u)
      root.rotation.y=halfPi+(returning?-1.249:1.527)*pulse(jump,4.011,4.289,4.442,4.831)
      const age=returning?s.closing:page
      const lift=returning?.892:4.011,drop=returning?1.624:4.84
      if(dt>0&&age>=lift&&age-dt<lift)cue('Leap',returning?upperRail:end,.584)
      if(dt>0&&age>=drop&&age-dt<drop)cue('Settle',returning?end:upperRail,.642)
    }
    const phase=jump>3.34?(jump-3.977)*TAU*2.741+.861:start*TAU*2.089+.126*sin(start*TAU*.694)
    const pass=Math.floor((phase+.377)/TAU)
    if(flight>.54&&passed!==pass&&dt>0){
      cue('Wing',root.position,.39+.17*sin(phase*.252),1+.106*sin(start*1.48))
    }
    passed=pass
    heave=.053*sin(phase-1.26)*flight
    root.position.y+=heave
    s.wing=sin(phase)*flight
    s.touch=landing>=0?landing:-1
    s.fly=pathing
    const a=s.intro,b=s.arrival
    const inquisitive=pulse(a,.58,.844,1.309,1.594)
    const study=pulse(a,.88,1.247,1.559,1.814)
    const nod=pulse(b,.447,.965,1.087,1.786)
    const read=pulse(s.turnage,.089,.536,1.156,1.942)
    const waiting=pulse(a,1.41,1.706,1.781,1.957)
    const face=range(a,1.604,2.123)
    const toDesk=clamp(nod+.774*read)
    const watching=delta(root.rotation.y,heading(root.position,player))
    const desk=1.402
    const interested=clamp(watching,-1.697,1.697)
    const onlooker=mix(interested,desk,toDesk)
    const landmark=mix(onlooker,1.326,face*(1-range(start,.384,.626)))
    // Look at the little tree first. Turn the mask towards the reader
    // a beat before the shoulders follow, while both feet stay planted.
    const offer=range(page,5.118,5.736)
    const bend=.172*pulse(start,1.711,2.245,2.526,3.21)
    const forward=mix(mix(landmark,clamp(roll*-.581,-.463,.463)+bend,pathing),.851-.677*lean+.031*sin(t*1.35)-.98*offer,range(page,3.4,3.893))
    const aim=returning?mix(forward,-.37+.271*lean,pulse(s.closing,.224,.644,1.541,2.061)):forward
    glance=dt===0?aim:turn(glance,aim,study>0?11.42:7.891,dt)
    const blink=max(flutter(a,.651),flutter(a,1.604),flutter(start,4.112),flutter(start,9.234),
      flutter(b,.452),flutter(b,1.336),flutter(s.turnage,1.668),flutter(t%4.924,2.184,.17)*(a<0||b>2.34?1:0))
    const tilt=mix(-.111-.073*inquisitive+.034*study+.031*sin(t*.77),-.059+.037*sin(t*1.214),pathing)-.044*hop+.413*offer
    const bow=.493*inquisitive+.353*waiting+nod+.59*read+.36*range(page,4.774,5.398)+.425*pulse(page,4.996,5.317,5.362,5.863)
    const cant=.041*sin(1.22*t)-.223*study+.096*waiting+.118*nod-.168*read-.183*range(page,5.076,5.671)
    rig.pose(t,phase,start,landing,roll,glance,tilt,cant,max(blink,flutter(page,5.212)),bow,inquisitive+.381*nod,page,jump)
    head.getWorldPosition(s.leading)
  }
  return {pose,assemble,get assembled(){return !!rig}}
}
