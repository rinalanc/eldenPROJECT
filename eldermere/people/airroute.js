import * as THREE from 'three'
import {clamp,mix,range,damp,delta,vec} from './etch.js'

const {sin,cos,hypot,min,max,atan2,sqrt,abs}=Math
const heading=p=>atan2(-p.dx,-p.dz)
const elevation=p=>atan2(p.dy,hypot(p.dx,p.dz))

// The nave is above the cloister. Either side of the floating rock is
// navigable, so a change in altitude cannot imply a change of floor until
// the two open volumes really meet.
export function coursePilot(world,flight) {
  const {skyway,flightFloor}=world
  const {minX:minx,maxX:maxx,minZ:minz,maxZ:maxz,roof}=skyway.bounds
  const p=vec(),radius=6.4
  const north=[minx,maxx]
  const span=z=>z>0&&skyway.span?skyway.span(z):north
  function bound(x,z,pad=0){
    const [left,right]=span(z)
    return clamp(x,left+pad,right-pad)
  }
  let route=skyway,joining=null,joinAt=0,joiningAt=0,low=true
  let yaw=0,pitch=0,bank=0,speed=0,d=0,roll=0,climb=0
  let stepTurn=0,hold=0,returning=false
  function choose(home,south=false) {
    flight.homeward=home
    route=home?skyway.home:south?(skyway.long||skyway):skyway
    flight.southern=!home&&route!==skyway
  }
  function crossing() {
    if(!flight.southern)return 458
    const station=skyway.crossing
    if(Number.isFinite(station))return clamp(station,0,route.length)
    // With a custom guide, find its first outward crossing of the gate.
    for(let s=8;s<route.length;s+=8)if(route.sample(s).z>=0)return s
    return min(458,route.length*.5)
  }
  function publish(dt) {
    flight.progress=d/route.length
    flight.distance=d
    const sail=route===skyway&&flight.state==='glide'?range(d,414,444)*range(d,498,474):0
    flight.sail=dt!==undefined?flight.sail+clamp(sail-flight.sail,-1.21*dt,1.21*dt):sail
    flight.bank=mix(bank,-.211+.023*cos((d-443)*.14),flight.sail)
    flight.speed=speed
    flight.guided=flight.state!=='free'
    flight.heading=yaw
    flight.pitch=pitch
  }
  function start(home,station=0,south=false) {
    choose(home,south)
    d=station??crossing()
    const mark=route.sample(d)
    p.copy(mark)
    low=mark.y<55
    yaw=heading(mark)
    pitch=d?elevation(mark)*.69:0
    speed=d?14.35:0
    hold=stepTurn=climb=bank=roll=0
    joining=null
    flight.state='glide'
    publish()
  }
  function limits(x,z,y,lower,transfer=false) {
    if(z>=0)return {min:min(roof,flightFloor(x,z,radius)),max:roof,lower:y<55,open:true}
    const land=flightFloor(x,z,radius,0),over=flightFloor(x,z,radius)
    const ceiling=skyway.ceiling(x,z,radius,0)
    if(over===land||over<54.93) {
      const under=y<55
      // The two volumes meet here. A returning curve may safely pass
      // through any altitude above the landscape in this opening.
      return {min:under||transfer?land:over,max:roof,lower:under,open:true}
    }
    return lower?{min:land,max:max(land,min(54.86,ceiling)),lower,open:false}
      :{min:max(55.08,over),max:roof,lower,open:false}
  }
  function manual(dt,key) {
    // Return steering authority gradually approaching the rim. The rate
    // term keeps a held arrow from pinning the moth against the boundary.
    const left=clamp(key.x,-1,1)
    const demand=key.z<-.08?12.5*max(0,1+key.z):12.5+max(0,key.z)*(key.fast?10.1:5.83)
    const distance=min(33,6+speed*1.35)
    const aheadX=p.x-sin(yaw)*distance,aheadZ=p.z-cos(yaw)*distance
    const edge=clamp(aheadZ,minz+4,maxz-4)
    const px=bound(aheadX,edge,4)-aheadX,pz=edge-aheadZ
    const resistance=range(hypot(px,pz),0,distance*.65)
    let away=delta(yaw,atan2(-px,-pz))
    if(abs(away)>3)away=Math.sign(stepTurn||-left||1)*abs(away)
    const steer=mix(-left*(1.31-speed*.013),clamp(away*1.22,-1.48,1.48),resistance)
    stepTurn=damp(stepTurn,steer,4.67,dt)
    yaw+=dt*stepTurn
    const cruise=demand*(1-.36*resistance)
    speed=damp(speed,cruise,2.26,dt)
    let bottom=-Infinity,top=roof,thrust=1
    for(const s of [.206,.467,.692,1.043,1.375,1.789,2.213]) {
      const aim=yaw+stepTurn*s*.359
      const z=clamp(p.z-cos(aim)*speed*s,minz,maxz)
      const x=bound(p.x-sin(aim)*speed*s,z)
      const view=limits(x,z,p.y,low)
      bottom=max(bottom,view.min-2.93*s)
      top=min(top,view.max+2.93*s)
      const demand=max(0,(view.min-p.y)/s,(p.y-view.max)/s)
      thrust=min(thrust,1-.651*range(demand,7,21))
    }
    speed=min(speed,damp(speed,cruise*thrust,6.32,dt))
    const stride=speed*dt,desiredX=p.x-sin(yaw)*stride
    let newZ=clamp(p.z-cos(yaw)*stride,minz,maxz)
    let newX=bound(desiredX,newZ)
    if(newX!==desiredX&&hypot(newX-p.x,newZ-p.z)>stride){
      // The pass narrows faster than the moth can travel sideways.
      // Slide along the rim without ever spending more than one stride.
      let a=p.z,b=newZ
      for(let i=0;i<8;i++){
        const z=(a+b)*.5,x=bound(desiredX,z)
        if(hypot(x-p.x,z-p.z)<=stride)a=z
        else b=z
      }
      newZ=a
      newX=bound(desiredX,a)
    }
    const terrain=(u)=>limits(mix(p.x,newX,u),mix(p.z,newZ,u),p.y,low)
    let env=terrain(1),u=1
    const unsafe=e=>max(e.min-p.y,p.y-e.max)>17.38*dt
    if(unsafe(env)) {
      // A turn between the two foresight rays can still uncover a spire.
      // Spend the remaining thrust on lift before resuming forward travel.
      let a=0,b=1
      for(let i=0;i<7;i++){
        const t=(a+b)/2
        if(unsafe(terrain(t)))b=t
        else a=t
      }
      u=a
      env=terrain(u)
      speed*=.92+.08*u
    }
    p.x=mix(p.x,newX,u)
    p.z=mix(p.z,newZ,u)
    low=env.lower
    bottom=max(bottom,env.min)
    top=min(top,env.max)
    const wish=key.lift*(key.fast?14.37:9.77)
    const floor=min(bottom+1.04,env.max),ceiling=max(top-.56,env.min)
    const target=clamp(wish,min(17,(floor-p.y)*1.91),max(-17,(ceiling-p.y)*1.91))
    const old=p.y
    climb=damp(climb,target,5.78,dt)
    p.y=clamp(old+climb*dt,env.min,env.max)
    pitch=damp(pitch,clamp(atan2((p.y-old)/(dt||1),max(speed,8))*.72,-.453,.479),4.3,dt)
    bank=damp(bank,clamp((.39+.011*speed)*stepTurn,-.603,.603),4.39,dt)
    if(p.z>0&&!flight.southern&&skyway.long) {
      choose(false,true)
      d=crossing()
    }
    d=clamp(d+speed*dt*.32,39,route.length-54)
  }

  // In the south there may be a hundred metres of air between a free
  // pilot and the guide directly below. Fit the two turns in plan first,
  // so a descent can never double back vertically on a short tangent.
  function leg(a,from,b,to) {
    const tau=Math.PI*2,arc=v=>v-tau*Math.floor(v/tau)
    let best=Infinity,winner
    const bearing=atan2(b.z-a.z,b.x-a.x)
    for(const start of [from,bearing]) {
      if(start!==from&&winner?.gap<.02)break
      for(const r of [19,13])for(const i of [-1,1])for(const j of [-1,1]){
        const ax=a.x-i*r*sin(start),az=a.z+i*r*cos(start)
        const bx=b.x-j*r*sin(to),bz=b.z+j*r*cos(to)
        const u=bx-ax,v=bz-az,h=hypot(u,v),cross=(j-i)*r
        if(h<=abs(cross))continue
        const phi=atan2(v,u)-Math.asin(cross/h)
        const first=r*arc((phi-start)*i),last=r*arc((to-phi)*j)
        const line=sqrt(h*h-cross*cross),length=first+line+last
        const tx=cos(phi),tz=sin(phi)
        const point=(s,p)=>{
          if(s<first){
            const t=start+i*s/r
            p.x=ax+i*r*sin(t);p.z=az-i*r*cos(t)
          }else if(s<first+line){
            p.x=ax+i*r*tz+(s-first)*tx;p.z=az-i*r*tx+(s-first)*tz
          }else{
            const t=to-j*(length-s)/r
            p.x=bx+j*r*sin(t);p.z=bz-j*r*cos(t)
          }
          return p
        }
        const probe=vec()
        let gap=0
        for(let s=0;s<length;s+=1.73){
          point(s,probe)
          gap=max(gap,abs(probe.x-bound(probe.x,probe.z)),minz-probe.z,probe.z-maxz)
        }
        const short=max(0,abs(b.y-a.y)*1.88-length)
        const cost=length+2.6*short+gap*202+2*(19-r)+abs(delta(start,from))*21
        if(cost<best){best=cost;winner={length,point,gap}}
      }
    }
    return winner
  }
  function passage(q,end) {
    const from=atan2(-cos(yaw),-sin(yaw)),to=atan2(end.dz,end.dx)
    let first,last
    // A straight return from the outer hills would strike the narrowing
    // eastern or western rim. Turn through the gate on a common tangent.
    if(min(p.z,q.z)<0&&max(p.z,q.z)>79){
      const u=(56-p.z)/(q.z-p.z),m=p.clone().lerp(q,u)
      if(abs(m.x)>16){
        m.x=clamp(m.x*.21,-13,13)
        const f=atan2(m.z-p.z,m.x-p.x)
        const t=f+.5*delta(f,atan2(q.z-m.z,q.x-m.x))
        first=leg(p,from,m,t)
        last=leg(m,t,q,to)
      }
    }
    if(!first)first=leg(p,from,q,to)
    const length=first.length+(last?.length||0),n=max(8,Math.ceil(length/.59))
    const marks=[]
    for(let j=0;j<=n;j++){
      const v=j/n,s=v*length
      const m=last&&s>first.length?last.point(s-first.length,vec()):first.point(s,vec())
      m.y=mix(p.y,q.y,range(v,0,1))
      marks.push(m)
    }
    marks[0].copy(p)
    marks[n].copy(q)
    return marks
  }
  function profile(marks,corridor){
    const n=marks.length-1
    // Propagate each summit's required climb backwards and the descent
    // forwards. A short averaging pass rounds the changes of gradient.
    for(const dir of [1,-1])for(let k=1;k<n;k++){
      const i=dir===1?k:n-k,a=marks[i-dir],b=marks[i]
      const climb=.417*hypot(a.x-b.x,a.z-b.z)
      b.y=min(corridor[i].max,max(b.y,a.y-climb))
    }
    // Close to the ground the first summit can be nearer than the ideal
    // approach gradient. Use the available distance for a steeper climb
    // instead of leaving a vertical step right at either attachment.
    for(const dir of [1,-1])for(let k=1;k<n;k++){
      const i=dir===1?k:n-k,a=marks[i-dir],b=marks[i]
      const allowance=.84*hypot(a.x-b.x,a.z-b.z)
      b.y=max(corridor[i].min,min(b.y,a.y+allowance))
    }
    const original=marks.map(m=>m.y)
    for(let i=1;i<n;i++){
      let total=0,w=0
      const span=min(12,i,n-i)
      for(let j=-span;j<=span;j++){
        const weight=(1+span-abs(j))
        total+=weight*original[i+j]
        w+=weight
      }
      const {min:floor,max:roof}=corridor[i]
      marks[i].y=clamp(total/w,min(roof,floor+.26),roof)
    }
  }
  // Join the path on its tangent, never by snapping to a saved waypoint.
  // Project intermediate samples into the current air corridor, then
  // bound the climb rates from both ends of the connector.
  function connector(distance) {
    const end=route.sample(distance),q=vec().copy(end)
    const south=p.z>0||q.z>0
    let marks
    if(south)marks=passage(q,end)
    else{
      const arm=clamp(p.distanceTo(q)*.39,7,29)
      const a=vec(-sin(yaw),sin(pitch),-cos(yaw)).multiplyScalar(arm).add(p)
      const b=vec(-end.dx,-end.dy,-end.dz).multiplyScalar(arm).add(q)
      const line=new THREE.CubicBezierCurve3(p.clone(),a,b,q)
      marks=line.getSpacedPoints(max(8,Math.ceil(line.getLength()*2.22)))
    }
    const n=marks.length-1
    let lower=low
    const corridor=marks.map((v,j)=>{
      v.z=clamp(v.z,minz,maxz)
      v.x=bound(v.x,v.z)
      const room=limits(v.x,v.z,v.y,lower,true)
      // Give the curve room to round the abbey overhang. Taper this
      // margin at both ends to meet the pilot and the guide exactly.
      const setback=min(1.04,j*.22,(n-j)*.22)
      if(!room.open) {
        if(room.lower)room.max=max(room.min,min(room.max,55-setback))
        else room.min=min(room.max,max(room.min,55+setback))
      }
      lower=room.lower
      const clearance=min(south?1.36:.73,(room.max-room.min)*.41,j*.08,(n-j)*.08)
      v.y=clamp(v.y,room.min+clearance,room.max-clearance)
      return room
    })
    if(south)profile(marks,corridor)
    else for(let k=0;k<2;k++)for(let sign of [-1,1]) {
      for(let i=1;i<n;i++) {
        const j=sign===1?i:n-i,m=marks[j],prior=marks[j-sign]
        const stride=max(.113,hypot(m.x-prior.x,m.z-prior.z)*.567)
        m.y=clamp(clamp(m.y,prior.y-stride,prior.y+stride),corridor[j].min,corridor[j].max)
      }
    }
    const curve=new THREE.CatmullRomCurve3(marks,false,'centripetal')
    curve.arcLengthDivisions=max(200,n*3)
    const length=curve.getLength()
    return {length,sample(station) {
      const u=clamp(station/length),m=curve.getPointAt(u),w=curve.getTangentAt(u)
      return {x:m.x,y:m.y,z:m.z,dx:w.x,dy:w.y,dz:w.z}
    }}
  }
  function resume(land) {
    if(flight.state!=='free'&&flight.state!=='glide'&&flight.state!=='approach')return
    if(land&&flight.state==='approach'&&returning)return
    if(land&&flight.state==='glide'&&(d>route.length-97||d<36))return
    if(!land&&flight.state!=='free')return
    let target=route.length-103
    if(land) {
      // On the guided route, continue to the advertised landing. From
      // free flight choose the nearer deck, staying on the current side
      // of the rock when directly above or beneath its overhang.
      if(flight.state!=='glide') {
        const here=limits(p.x,p.z,p.y,low)
        const {roost,shrine}=world.sites
        choose(here.open?p.distanceToSquared(roost)<p.distanceToSquared(shrine):here.lower)
        d=clamp(d,39,route.length-54)
      }
      target=route.length-103
    } else {
      let best=Infinity
      for(let i=79;i<route.length-90;i+=2.25) {
        const v=route.sample(i),x=v.x-p.x,z=v.z-p.z
        const a=delta(yaw,atan2(-x,-z)),b=delta(heading(v),atan2(-x,-z))
        const run=p.z>0?max(28,abs(v.y-p.y)*1.67):24
        const cost=hypot(x,z,v.y-p.y)+21*(1-cos(a))+19*(1-cos(b))+max(0,run-hypot(x,z))*1.67
        if(cost<best){best=cost;target=i}
      }
    }
    const end=route.sample(target)
    if(p.distanceTo(end)<14.5)target+=19
    joinAt=target
    returning=land
    joining=connector(target)
    joiningAt=0
    hold=.72
    flight.state='approach'
    publish(0)
  }
  function guided(dt) {
    const finale=route.length-d
    if(joining&&joiningAt===0&&p.z>0) {
      // Facing outwards on the very rim leaves no room for a full arc.
      // Pivot over one spot before taking the tangent back into the valley.
      const aim=delta(yaw,heading(joining.sample(0)))
      if(abs(aim)>.16) {
        yaw+=clamp(aim*5,-1.68,1.68)*dt
        speed=damp(speed,0,4,dt)
        pitch=damp(pitch,0,4,dt)
        bank=damp(bank,clamp(aim*.21,-.37,.37),4,dt)
        return false
      }
    }
    const fields=range(p.z,2,78)
    let goal=joining?mix(13.43,18.25,fields):
      route===skyway?14.83-2.33*range(d,419,452)*range(d,496,472):mix(14.83,18.25,fields)
    if(!joining&&flight.southern&&p.z>80&&world.south?.courts){
      let nearest=Infinity
      for(const court of world.south.courts)nearest=min(nearest,hypot(p.x-court.x,p.z-court.z))
      goal-=2.7*range(nearest,80,37)
    }
    speed=min(goal+max(0,speed-goal)*Math.exp(-3.5*dt),speed+dt*6.47,
      joining?25:max(1.07,sqrt(max(0,2*7.24*finale))))
    stepTurn=damp(stepTurn,0,5,dt)
    if(joining) {
      joiningAt+=speed*dt
      if(joiningAt>=joining.length) {
        d=joinAt+(joiningAt-joining.length)
        joining=null
        flight.state='glide'
      }
    } else d=min(route.length,d+speed*dt)
    const path=joining||route,station=joining?joiningAt:d
    const m=path.sample(station),before=path.sample(station-5),after=path.sample(station+5)
    const desired=heading(m)
    yaw+=clamp(delta(yaw,desired)*(1-Math.exp(-13*dt)),-1.68*dt,1.68*dt)
    const arrival=joining?1:range(finale,.48,8.53)
    pitch=damp(pitch,clamp(elevation(m)*.696,-.44,.44)*range(speed,1.67,8.63)*arrival,5.23,dt)
    const curve=delta(heading(before),heading(after))/min(10,path.length)
    const turn=atan2(speed*speed*curve,10.21)
    roll=damp(roll,clamp(turn*.752,-.563,.563),5.77,dt)
    bank=damp(bank,roll*arrival,7.13,dt)
    if(joining){
      m.z=clamp(m.z,minz,maxz)
      m.x=bound(m.x,m.z)
      const room=limits(m.x,m.z,m.y,m.y<55,true)
      const skin=min(.233,(room.max-room.min)*.46,joiningAt*.104)
      m.y=clamp(m.y,room.min+skin,room.max-skin)
    }
    p.copy(m)
    low=p.y<55
    return !joining&&d>=route.length
  }
  function update(dt,key) {
    hold-=dt
    const manualControl=joining||d>36.4&&d<route.length-41.3
    if(flight.state!=='free'&&manualControl&&hold<=0&&(key.strength>.09||abs(key.lift)>.09)) {
      joining=null
      climb=sin(pitch)*speed
      flight.state='free'
    }
    let done=false
    if(flight.state==='free')manual(dt,key)
    else done=guided(dt)
    publish(dt)
    return done
  }
  return {p,start,update,resume}
}
