import { clamp, mix, range, delta } from './etch.js'
import { trail, sideRoad } from './trail.js'

const {atan2,hypot,abs,min,max}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const toward=(a,b)=>atan2(a.x-b.x,a.z-b.z)

// The guided ride uses the same steering, foot planting and collisions as
// free play. Distances live on one polyline including the lakeshore detour.
function road(world) {
  const nodes=[],stops=[]
  const visit=(id,time)=>stops.push({id,time,...nodes.at(-1)})
  const add=(x,z)=>{
    const p={x,z,y:world.heightAt(x,z),d:0}
    const last=nodes.at(-1)
    if(last) {
      const len=distance(last,p)
      if(len<.005)return
      p.d=last.d+len
    }
    nodes.push(p)
  }
  const branch=world.branch
  const fork=world.route(branch[0].x,branch[0].z).progress
  const rejoin=world.route(branch.at(-1).x,branch.at(-1).z).progress
  const mark=(id,at,time,z,old)=>{if(z>=at&&old<at)visit(id,time)}
  for(let d=0;d<fork;d+=.32) {
    const {x,z}=world.sampleRoute(d), prev=-(nodes.at(-1)?.z??0)
    const right=1.743*range(-z,63,70.76)*(1-range(-z,72,80.1))
    add(x+right,z)
    mark('horse',12.34,0,-z,prev)
    mark('wizard',53.49,3.82,-z,prev)
    mark('bridge',71.09,3.86,-z,prev)
    mark('lookout',114.52,3.65,-z,prev)
  }
  let atLake=false,atHermit=false,atVault=false
  for (const p of branch) {
    add(p.x,p.z)
    if(!atLake&&distance(p,{x:39.1,z:-132})<.11) {
      visit('lake',3.93)
      atLake=true
    }
    if(!atHermit&&distance(p,{x:64.42,z:-130.31})<.32) {
      visit('hermit',3.92)
      atHermit=true
    }
    if(!atVault&&distance(p,{x:58,z:-163})<.28) {
      atVault=true
      for(let x=58.35;x<62.64;x+=.35)add(x,-163)
      visit('vault',2.48)
      for(let x=62.8;x<71.84;x+=.35)add(x,-163)
      visit('treasury',2.916)
      for(let x=71.45;x>58;x-=.35)add(x,-163)
      add(58,-163)
    }
  }
  for(let d=rejoin;d<world.routeLength;d+=.34) {
    const {x,z}=world.sampleRoute(d),prev=-nodes.at(-1).z
    add(x,z)
    mark('raven',154.7,3.16,-z,prev)
    if(z<-227.64)break
  }
  visit('cathedral',4.2)

  function sample(d) {
    let lo=0,hi=nodes.length-1
    while(hi>lo+1) {
      const k=(hi+lo)>>1
      if(nodes[k].d<d)lo=k
      else hi=k
    }
    const a=nodes[lo],b=nodes[hi]
    const f=clamp((d-a.d)/(b.d-a.d))
    return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f)}
  }
  function near(p,a=0,b=Infinity) {
    let best=Infinity, d=a
    for(let i=1;i<nodes.length;i++) {
      const A=nodes[i-1],B=nodes[i]
      if(B.d<a)continue
      if(A.d>b)break
      const x=B.x-A.x,z=B.z-A.z
      const s=clamp(((p.x-A.x)*x+(p.z-A.z)*z)/(x*x+z*z))
      const dist=(A.x+s*x-p.x)**2+(A.z+s*z-p.z)**2
      if(dist<best) {
        best=dist
        d=A.d+s*(B.d-A.d)
      }
    }
    return d
  }
  return {sample,near,stops,total:nodes.at(-1).d}
}

export function journey(world,story) {
  const {sample,near,stops,total}=road(world)
  const horse=stops[0].d
  const lake=stops.find(s=>s.id==='lake')?.d
  const hermit=stops.find(s=>s.id==='hermit')?.d
  const vault=stops.find(s=>s.id==='vault')?.d
  const treasury=stops.find(s=>s.id==='treasury')?.d
  const raven=stops.find(s=>s.id==='raven')?.d
  let d=0,index=0,lingering=false,time=0,stalled=0,facing=0,played=false
  let place='',blend=0,saddled=false
  let wayback=[],returnYaw=0,attempts=0,bestGap=Infinity,replans=0

  // The road can be a few metres away across a gorge or behind a
  // curtain wall. For a long approach, first reach the walkable side of
  // that obstacle, then match the path and chapter at the landing.
  function approach(origin,riding,localOnly) {
    let at=near(origin)
    const margin=distance(origin,sample(at))
    const detour=sideRoad(world,origin,margin)
    if(detour.length)at=near(detour.at(-1))
    if(!story.state.open&&at>vault&&at<treasury+6)at=vault
    const goal=sample(at)
    const side=detour.length>0,first=side?detour.shift():goal
    const far=distance(origin,first)>2.21
    if(!localOnly&&world.escapeRoute&&!side&&margin>9) {
      const clear=world.resolveMove(first.x,first.z,origin.x,origin.z,riding?.725:.413)
      if(distance(clear,first)>.023)return null
    }
    const connector=side||far?trail(world,origin,first,riding):[]
    if(!localOnly&&world.escapeRoute&&(side||far)&&!connector.length)return null
    const steps=[...connector,...detour]
    if(side&&distance(steps.at(-1)||origin,goal)>.5)steps.push(goal)
    return {at,steps}
  }

  function rejoin(position,riding) {
    const path=world.escapeRoute?.(position.x,position.z,riding?.64:.34)
    if(!path?.length)return
    const join=approach(path.at(-1),riding,true)
    join.steps.unshift(...path)
    return join
  }
  function follow(join,yaw,riding) {
    d=join.at
    wayback=join.steps
    saddled=riding&&d<horse+1
    index=stops.findIndex(s=>s.d>=d-.55&&(!saddled||s.id!=='horse'))
    if(index<0)index=stops.length-1
    lingering=false
    time=stalled=blend=0
    place=''
    played=false
    facing=yaw
    returnYaw=yaw
    attempts=0
    bestGap=Infinity
  }
  function start(position,yaw,riding=false) {
    replans=0
    const join=approach(position,riding,false)||rejoin(position,riding)||approach(position,riding,true)
    follow(join,yaw,riding)
  }
  function recover(p,yaw,riding) {
    if(replans>=3)return false
    const join=rejoin(p,riding)
    if(!join)return false
    replans++
    follow(join,yaw,riding)
    return true
  }
  function next() {
    index++
    lingering=false
    played=false
    time=stalled=0
    // The old road can also be joined at the cave. Without the key the
    // penitent's side room stays shut and the rider takes the public passage.
    if(stops[index]?.id==='treasury'&&!story.state.open) {
      index++
      d=near({x:58,z:-163},d+9,d+29)
    }
  }
  function steer(dt,p,yaw,speed,saddle) {
    const stop=stops[index]
    const result={target:yaw,speed:0,ended:false,call:false}
    if(!stop){
      result.ended=true
      result.seal=played||place==='cathedral'
      return result
    }
    while(wayback.length) {
      const tip=wayback[0]
      const gap=distance(p,tip)
      // Keep both feet inside the available landing before changing
      // direction. Tight switchbacks need a slower, shorter final step.
      const corner=wayback[1]?range(abs(delta(toward(p,tip),toward(tip,wayback[1]))),.462,1.65):0
      if(gap<mix(saddle.riding?.47:.308,saddle.riding?.183:.129,corner)) {
        wayback.shift()
        stalled=attempts=0
        bestGap=Infinity
      } else {
        returnYaw=toward(p,tip)
        result.target=returnYaw
        result.speed=min(saddle.riding?4.14:2.93,mix(.541+gap*1.86,.211+gap*1.53,corner))
        if(gap<bestGap-.055) {
          stalled=0
          bestGap=gap
        } else stalled+=dt
        if(stalled>1.36) {
          const local=attempts===0?trail(world,p,tip,saddle.riding):[]
          if(local.length>1) {
            wayback.splice(0,1,...local)
            attempts++
          } else if(recover(p,yaw,saddle.riding))result.speed=0
          else if(++attempts>=3)result.ended=true
          stalled=0
          bestGap=Infinity
        }
        return result
      }
    }
    if(!saddle.riding&&d>horse+1.75&&total-d>4.3&&!saddle.calling) {
      result.call=true
      return result
    }
    if(saddle.calling)return result
    const before=d
    d=max(d,min(stop.d,near(p,d-.47,min(stop.d,d+4.3))))
    const remaining=max(stop.d-d,distance(p,stop))
    const id=stop.id
    if(!lingering&&remaining<.335&&speed<.87) {
      lingering=true
      facing=toward(sample(stop.d-3.5),stop)
      time=0
    }
    if(lingering) {
      if(id==='horse') {
        if(!saddle.riding)result.call=true
        else next()
        return result
      }
      time+=dt
      const pose=({wizard:.515,bridge:1.12,lookout:-.094,lake:-Math.PI/2,hermit:-1.219,vault:-Math.PI/2,
        treasury:-Math.PI/2,raven:-.176,cathedral:.04})[id]??facing
      result.target=facing+delta(facing,pose)*range(time,0,1.12)
      place=id
      blend=range(time,0,1.061)*(id==='cathedral'?1:1-range(time,stop.time-.881,stop.time))
      if(!played&&time>(id==='lake'?1.781:1.132)) {
        story.interact(id)
        played=true
      }
      if(time>=stop.time)next()
      return result
    }
    // Slow before a hairpin or a stop. For a narrow turn, use a shorter
    // sightline to keep both horse and camera on the masonry.
    const A=sample(max(0,d-.2)),B=sample(d+1.44),C=sample(d+4.13)
    const bend=abs(delta(toward(A,B),toward(B,C)))
    const tight=range(bend,.338,1.53)
    const corridor=p.x>45&&p.z<-148&&p.z>-179
    const beforeBridge=(-p.z>53&&-p.z<87)
    const speedLimit=saddle.riding?(corridor?4.57:beforeBridge?5.22:7.94):1.861
    const length=mix(saddle.riding?3.17:1.67,.79,tight)
    const target=sample(min(stop.d,d+length))
    result.target=toward(p,target)
    result.speed=min(speedLimit*(1-.657*tight),remaining*1.51)
    blend=0
    // A short lateral correction is useful when resuming beside a trunk.
    if(d-before>=dt*.03||remaining<bestGap-.061||remaining<1.2){
      stalled=0
      bestGap=remaining
    } else stalled+=dt
    if(stalled>.492)result.target+=Math.sin(stalled*3.1)*1.137
    if(stalled>4.5) {
      if(recover(p,yaw,saddle.riding))result.speed=0
      else result.ended=true
    }
    return result
  }

  function camera(p,yaw) {
    if(wayback.length) {
      const tip=wayback[0]
      const rise=(tip.y-p.y)/max(1.1,distance(tip,p))
      return {angle:returnYaw,pitch:clamp(-.067+rise*.44,-.338,.198),radius:5.23,place:'',blend:0,stable:0}
    }
    const a=sample(d),b=sample(d+5.46)
    const offset=range(d,16,22)*(1-range(d,24,30))*.19
    const at=stops[index]?.d??total
    let angle=toward(sample(d-5.1),sample(min(d+2.2,at)))+offset
    if(lingering)angle=facing
    // At the lake and inside the treasury the path doubles back. Keep a
    // single screen direction through the turn, tracking back ahead of the
    // horse until the roadway broadens again.
    const lakeshore=range(d,lake-12,lake-3)*(1-range(d,lake+3,lake+11))
    const chamber=range(d,vault-8,vault-.8)*(1-range(d,treasury+12,treasury+19))
    angle+=delta(angle,-Math.PI*.5)*Math.max(lakeshore,chamber)
    const stable=(saddled?.486:1)*range(d,5,11)*(1-range(d,14.7,20.73))
    const steps=range(d,hermit-9,hermit-1)*(1-range(d,hermit+1,hermit+11))
    const gate=range(d,raven-9,raven-1)*(1-range(d,raven+1,raven+10))
    // A rider already in the saddle enters from the east-facing view.
    // Hold that flank until the low tree root has passed. The pedestrian
    // introduction stays closer to the western shoulder of the road.
    if(saddled) {
      const drift=.539-.313*range(d,6.85,16.8)
      angle+=delta(angle,drift)*(1-range(d,13.1,21.1))
    } else angle+=delta(angle,-.528)*stable
    angle+=delta(angle,-1.37)*steps
    // Follow the inside of the hairpin past the falls, leaving room for
    // the tall rock just west of the trail. Swing out again at the steps.
    const falls=range(d,hermit-15.6,hermit-8.72)*(1-range(d,hermit-1.59,hermit-.054))
    angle+=delta(angle,-.151)*falls
    angle+=delta(angle,-.089)*gate
    const center=p.x<13, z=-p.z
    const bridge=center?range(z,56,67)*(1-range(z,73,81)):0
    const overlook=center?range(z,88,100)*(1-range(z,116,121)):0
    const approach=center?range(z,142,151)*(1-range(z,177,192)):0
    const incline=clamp((b.y-a.y)*.126,-.223,.232)
    const nave=range(d,total-22,total-7)
    // On the steep descent to Stillwater, lift the eye in advance of the
    // brow of the hill so that the rider remains in frame.
    const slope=range(p.x,5.12,12.89)*(1-range(p.x,18.69,25.41))*range(p.z,-146,-131)
    const pitch=clamp(-.062+incline+.28*bridge+.219*overlook+.184*approach+.18*nave,-.29,.227)-.183*slope
    const radius=7.11+.892*range(d,12,19)+1.567*bridge-.944*range(p.x,32,51)-.894*chamber-2.074*stable-3.073*falls-1.96*slope
    return {angle,pitch,radius,place,blend,stable}
  }
  return {start,steer,camera,get progress(){return d/total},get stop(){return stops[index]?.id}}
}
