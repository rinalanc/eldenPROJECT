import { garments } from './hearth.js'
import { TAU, vec, mix, clamp, range, delta, spline } from './etch.js'

const {PI,sin,cos,floor,sqrt,max,min,hypot,atan2}=Math
const pulse=(t,a,b,c,d)=>range(t,a,b)*(1-range(t,c,d))

// Measure the route to each landing. A shoe stays on its own sample
// while the wearer descends the steps.
function path(shape) {
  const data=[]
  let length=0,prev
  for(let k=0;k<=128;k++) {
    const p=shape(k/128)
    if(prev)length+=hypot(p[0]-prev[0],p[1]-prev[1])
    data.push({x:p[0],z:p[1],at:length})
    prev=p
  }
  function at(d) {
    d=clamp(d,0,length)
    let i=0,j=data.length-1
    while(j-i>1) {
      const k=(i+j)>>1
      if(data[k].at<=d)i=k
      else j=k
    }
    const a=data[i],b=data[j],q=(d-a.at)/(b.at-a.at)
    return {x:mix(a.x,b.x,q),z:mix(a.z,b.z,q)}
  }
  function sample(d) {
    const p=at(d),a=at(d-.296),b=at(d+.296)
    p.yaw=atan2(a.x-b.x,a.z-b.z)
    return p
  }
  return {length,sample}
}

export function* dress(a,m) {
  yield* garments(a,m)
  a.child=a.i===1||a.i===4
  const dock=a.child?4.82:4.91
  a.walk=path(u=>{
    // Cross the threshold before turning towards
    // the three lower landings, and face the water on the last step.
    const radius=mix(12.77,dock,u)
    return [-50+a.side*radius,mix(a.door,a.step,range(radius,10.414,6.774))]
  })
  if(a.i===3)a.back=path(u=>spline([[-45.09,-134.5],[-44.14,-134.5],[-43.16,-134.34],
    [-42.325,-133.39],[-41.782,-131.13],[-41.58,-128.716],[-41.113,-126.41],
    [-41.28,-124.18],[-41.28,-121.71]],u))
  a.arrive=a.release-1.813
}

const raised=vec(),axis=vec(0,-1,0),v=vec(),from=vec(),to=vec(),pole=vec(),bend=vec(),dir=vec()
function solve(upper,lower,lenA,lenB) {
  v.subVectors(to,from)
  const d=clamp(v.length(),.081,lenA+lenB-.001)
  v.normalize()
  const span=.5*(d+(lenA*lenA-lenB*lenB)/d)
  const radius=sqrt(max(0,lenA*lenA-span*span))
  pole.addScaledVector(v,-pole.dot(v)).normalize()
  bend.copy(from).addScaledVector(v,span).addScaledVector(pole,radius)
  upper.position.copy(from)
  upper.quaternion.setFromUnitVectors(axis,dir.subVectors(bend,from).normalize())
  lower.position.copy(bend)
  lower.quaternion.setFromUnitVectors(axis,dir.subVectors(to,bend).normalize())
  lower.scale.y=clamp(to.distanceTo(bend)/lenB,.91,1.098)
}

function ramp(q) {
  const edge=.094
  if(q<edge)return .5*q*q/(edge*(1-edge))
  if(q>1-edge)return 1-ramp(1-q)
  return (q-.5*edge)/(1-edge)
}

function plant(a,leg,road,cycle,step,weight,yaw,kneel,slope,floorAt) {
  const {s}=leg,{body,scale}=a
  const phase=cycle+(s<0?.5:0),last=floor(phase)
  const f=phase-last,u=range(f,.553,1)
  const c=cos(yaw),h=sin(yaw)
  const lift=sin(PI*u)*weight
  const contact=d=>{
    const anchor=road.sample(clamp(d,0,road.length))
    const width=s*.114*scale,x=anchor.x+width*cos(anchor.yaw),z=anchor.z-width*sin(anchor.yaw)
    const dx=x-body.position.x,dz=z-body.position.z
    const Y=floorAt(x,z),dy=Y-body.position.y
    return [(dx*c-dz*h)/scale,(dx*h+dz*c)/scale,clamp(dy/scale,-.231,.218),delta(yaw,anchor.yaw)]
  }
  const distance=(last+(s<0?-.5:0)+.268)*step
  const p=weight?contact(distance):null,q=weight?contact(distance+step):null
  const x=weight?mix(s*.116,mix(p[0],q[0],u),weight):s*.116
  const z=weight?mix(s*.059,mix(p[1],q[1],u),weight):s*.059
  const ground=weight?mix(p[2],q[2],u)*weight:0
  const roll=.181*lift*(2*u-1)
  const high=.097+ground+.127*lift+.066*lift*Math.abs(slope)
  to.set(mix(x,s*.158,kneel),mix(high,s>0?.221:.098,kneel),mix(z,s>0?.602:-.158,kneel))
  leg.shoe.position.copy(to)
  leg.shoe.rotation.set(mix(roll+.341*slope,s>0?-1.07:0,kneel),
    .052*s+(weight?weight*mix(p[3],q[3],u):0),s*.024*kneel)
  const zGap=to.z-a.spine.position.z,sideGap=to.x-a.spine.position.x-s*.099
  return to.y+sqrt(max(.12,.847**2-zGap*zGap-sideGap*sideGap))
}

function shoe(a,leg,kneel) {
  const {s}=leg
  to.copy(leg.shoe.position)
  from.copy(a.spine.position)
  from.x+=s*.099
  pole.set(s*(.05+.23*kneel),-.168*kneel,-1)
  solve(leg.thigh,leg.shin,.428,.421)
  if(a.long&&s<0) {
    const tucked=.773*range(kneel,.07,.411)
    leg.shin.position.lerp(to,tucked)
    leg.shin.scale.y*=1-tucked
  }
}

function sleeve(a,arm) {
  const {s,palm}=arm
  from.set(.196*s,.476,0).applyQuaternion(a.spine.quaternion).add(a.spine.position)
  to.copy(palm.position)
  pole.set(s*(.711+.134*a.bow),-.784+.396*a.bow,.272+.298*a.bow)
  solve(arm.upper,arm.fore,.301,.283)
}

// Positive Z is downstream. Keep a little lateral space between the wick,
// the lantern and the face. Let the free hands follow the paper after it slips.
function offer(a,t,release,walk,angle,bow,down,follow) {
  const {body,anchor,scale,lamp,spine}=a
  const time=t-release,low=range(time,-.941,-.032)
  const careful=pulse(time,-2.146,-1.121,.072,.932)
  const balance=.009*sin(angle*2+.239)*walk
  const boat=anchor.position
  boat.set(mix(lamp?.158:0,0,low),mix(1.103+balance+a.stepDown-(a.child?.073:0)*(1-bow)+.009*sin(t*2.29)-.573*down,(.486-body.position.y)/scale,low),
    mix(-.462-.106*careful,-(a.child?.49:.58)/scale,low))
  // Hold the wick ahead of the face through the bow.
  boat.z-=.067*pulse(time,-1.526,-.646,-.318,-.051)
  anchor.rotation.set(.023*cos(angle*2+.587)*walk,PI,.036*sin(angle+.486)*walk)
  const letGo=range(time,-.053,.304)
  const lift=range(time,.129,1.39)
  const smooth=range(time,.612,1.974)
  for(const arm of [a.left,a.right]) {
    const {palm,s}=arm
    if(lamp&&s<0) {
      palm.position.set(-.379-.083*bow+.019*sin(angle)*walk,1.076+a.stepDown-.406*bow+.019*cos(angle)*walk,
        -.389-.15*bow+.102*sin(angle+.55)*walk+.119*follow)
      palm.rotation.set(.055,.266,-.051)
      lamp.bail.position.set(0,.012,-.092).applyQuaternion(palm.quaternion).add(palm.position)
      lamp.bail.rotation.set(.111*sin(angle-.56)*walk+.026*sin(t*2.974),
        .281+.147*cos(angle-1)*walk+.052*sin(3.71*t),.066*sin(angle+.61)*walk+.036*sin(t*3.549))
    } else {
      const alone=!!lamp
      const d=raised.copy(boat)
      d.x+=s*((alone?.022:.105)+.084*letGo)
      d.z+=.074-.029*sin(PI*letGo)
      if(s<0) {
        const cup=pulse(time,-.744,-.236,.142,.421)
        d.x-=.039*cup
        d.z+=.034*cup
      }
      d.y-=.018-.016*letGo
      // For the last instant only the fingertips remain in the water.
      d.lerp(v.set(s*.303,.683,-.431),lift)
      const greeting=a.i===1?pulse(time,2.44,3.02,4.58,5.24):a.i===4?pulse(time,1.74,2.49,3.11,4.21):0
      const chest=a.i===0||a.i===5?pulse(time,2.25,3.614,5.182,6.11):0
      const salute=s>0?greeting+chest:0
      const px=s*.255+spine.position.x+.025*cos(1.94*t+s)
      v.set(px,spine.position.y-.059+.054*bow+.014*sin(3.04*t+s),-.077-.146*walk*s*sin(angle))
      v.lerp(dir.set(.374+.064*sin(8.41*time),1.417+.044*sin(6.873*time),-.323),s>0?greeting:0)
      v.lerp(dir.set(.083,1.233,-.169),s>0?chest:0)
      palm.position.lerpVectors(d,v,smooth)
      palm.rotation.set(mix(-.061-.112*letGo,-1.044+.173*walk*s*sin(angle)+2.26*salute,smooth),
        s*(.222+.13*lift)+.793*salute,mix(s*.188,s*1.249-.729*salute,smooth))
    }
    sleeve(a,arm)
  }
}

export function animate(a,t,floorAt,player) {
  const {body,spine,head,scale,side,release,start,arrive,skirt}=a
  const time=t-release,home=a.back&&time>=1.624
  const returnTurn=a.back?range(time,1.614,2.513):0
  const q=home?clamp((t-release-2.201)/8.558):clamp((t-start)/(arrive-start))
  const walk=range(q,0,.088)*(1-range(q,.917,1)),road=home?a.back:a.walk
  const distance=road.length*ramp(q),point=road.sample(distance)
  const stride=road.length/Math.round(road.length/(1.059*scale*(home?1.26:1)))
  const cycle=distance/stride,angle=cycle*TAU
  let yaw=point.yaw
  if(home) {
    // Turn the lantern towards the bridge as the children look after
    // their lights. Leave room for the return up the landing steps.
    yaw=PI*.5+PI*returnTurn
    yaw+=delta(yaw,point.yaw)*range(q,.04,.163)
    yaw+=delta(yaw,PI*.456)*range(q,.913,1)
  }
  const coast=range(time,.66,2.947)*(1-returnTurn)
  const gentle=sin(.972*t+a.i)
  const approach=range(time,-1.927,-.471)
  const stand=range(time,.392,1.813)
  const down=approach*(1-stand)
  const bow=range(time,-1.182,-.129)*(1-range(time,.156,1.321))
  a.bow=bow
  const greeting=range(time,1.214,2.931)*(1-returnTurn)
  yaw+=side*(.241+.099*gentle)*greeting
  body.rotation.y=yaw
  // The landing is still after the release. Keep looking and breathing
  // there without probing the same tread and footfalls each frame.
  if(body.position.x!==point.x||body.position.z!==point.z)body.position.set(point.x,floorAt(point.x,point.z),point.z)
  let slope=0
  if(walk) {
    const ahead=road.sample(distance+.334*scale),behind=road.sample(distance-.334*scale)
    slope=walk*clamp((floorAt(ahead.x,ahead.z)-floorAt(behind.x,behind.z))/(.668*scale),-.763,.763)
  }
  const breath=.004*sin(t*2.02+a.i)
  const rocking=sin(angle+.087)*walk
  spine.position.set(.03*rocking+.012*gentle-.021*down,
    mix(.88-.034*cos(2*angle)*walk-.106*Math.abs(slope),.411-.056*bow,down)+breath,
    -.025*walk-.004+.025*down)
  // Carry the weight over the planted knee. This also leaves the
  // flame beside the face as the paper touches the stream.
  const aside=pulse(time,-1.541,-.812,.257,1.253)
  spine.position.x-=.152*aside
  spine.position.y-=.041*bow
  const forward=-.055-.074*walk-.111*slope+.014*gentle
  spine.rotation.set(mix(forward,-.561-.773*bow,down),.079*rocking+side*.261*coast,-.046*rocking-.038*down+.151*aside,'YXZ')
  const right=plant(a,a.right,road,cycle,stride,walk,yaw,down,slope,floorAt)
  const left=plant(a,a.left,road,cycle,stride,walk,yaw,down,slope,floorAt)
  const slack=min(left,right)-spine.position.y
  a.stepDown=min(0,slack)-.009*range(Math.abs(slack),.049,0)
  spine.position.y+=a.stepDown
  skirt.position.copy(spine.position)
  skirt.scale.y=1-.121*Math.abs(slope)
  skirt.rotation.y=.084*rocking+side*.104*coast
  a.hems[0]=down
  a.hems[1]=walk*sin(angle-.624)
  a.hems[2]=walk+.281*down
  const yawToBoat=side*(.521+.133*sin(1.043*t))*greeting
  let glance=0,tilt=0
  if(time>3&&player) {
    const dx=body.position.x-player.x,dz=body.position.z-player.z
    const d=hypot(dx,dz),turn=delta(yaw+spine.rotation.y,atan2(dx,dz))
    const weight=range(d,6.14,1.24)*range(Math.abs(turn),1.811,.784)*range(time,3.47,4.586)
    glance=turn*weight
    tilt=atan2(player.y+1.436-body.position.y-1.51*scale,d)*weight
  }
  const lower=pulse(time,-2.78,-1.589,.563,2.212)
  // The child holds the moth below her chin, then catches sight of it
  // in the reflection and glances over at the dog.
  const child=a.i===1?1:0
  const glanceDownstream=child*pulse(time,-.123,.626,.762,1.471)
  const meetLight=child*(.079*pulse(time,-3.616,-3.124,-.033,.319)+.229*pulse(time,-.176,.392,.475,1.151))
  head.rotation.set(-.147-.455*lower-.192*bow+.046*walk*cos(angle*2+.517)+.064*gentle+tilt+meetLight-spine.rotation.x,
    clamp(.083*sin(1.461*t+a.i)+yawToBoat+glance+.391*glanceDownstream+.121*child*lower,-1.231,1.231),
    .058*gentle+.041*coast-.107*glanceDownstream,'YXZ')
  const blink=(t+a.i*2.211)%(3.719+.17*sin(a.i))
  a.expression[0]=pulse(blink,.051,.132,.154,.257)
  a.expression[1]=.147+.153*(1+gentle)+.527*range(time,-.156,.273)+.204*glanceDownstream
  a.expression[2]=pulse(time,-.743,-.201,.123,.692)+.212*gentle
  for(const leg of [a.left,a.right])shoe(a,leg,down)
  offer(a,t,release,walk,angle,bow,down,coast)
}
