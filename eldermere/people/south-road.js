import {clamp,range,delta,mix} from './etch.js'
import {trail} from './trail.js'

const {sin,cos,atan2,hypot,min,max,abs,PI}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const bearing=(p,q)=>atan2(p.x-q.x,p.z-q.z)
const order=['king','drowned','willow','whale','wyrm','moon']
const duration={king:10.6,willow:14.1,drowned:10.9,whale:15.7,wyrm:11.2,moon:11.7}

// Each line on the chart is also a bridle path. Coincident vertices are
// the crossroads, so a trip may start two-thirds of the way along a road.
function network(south) {
  const nodes=[],dict=new Map()
  function node(x,z) {
    const key=x.toFixed(3)+' '+z.toFixed(3)
    if(dict.has(key))return dict.get(key)
    const i=nodes.length,v={x,z,i,edges:[]}
    nodes.push(v)
    dict.set(key,v)
    return v
  }
  for(const path of Object.values(south.roads)){
    let prev=null
    for(const [x,z] of path){
      const v=node(x,z)
      if(prev&&v!==prev) {
        const d=distance(prev,v)
        prev.edges.push([v,d])
        v.edges.push([prev,d])
      }
      prev=v
    }
  }
  const sockets={}
  for(const c of south.courts)sockets[c.id]=node(c.x,c.z-28)
  sockets.gate=node(0,16)
  sockets.fork=node(0,96)
  sockets.pass=node(0,371)
  function nearest(p) {
    let best=Infinity,res
    for(const q of nodes){
      const d=(p.x-q.x)**2+(p.z-q.z)**2
      if(d<best){best=d;res=q}
    }
    return res
  }
  function route(from,id) {
    const goal=sockets[id],start=nearest(from)
    if(!goal||!start)return []
    const dist=new Float64Array(nodes.length).fill(Infinity)
    const prev=new Int32Array(nodes.length).fill(-1),queue=[start]
    dist[start.i]=0
    for(let i=0;i<queue.length;i++){
      const n=queue[i]
      for(const [other,d] of n.edges){
        if(dist[n.i]+d<dist[other.i]){
          dist[other.i]=dist[n.i]+d
          prev[other.i]=n.i
          queue.push(other)
        }
      }
    }
    if(!isFinite(dist[goal.i]))return []
    const result=[]
    for(let i=goal.i;i>=0;i=prev[i])result.push({x:nodes[i].x,z:nodes[i].z})
    return result.reverse()
  }
  return {route,nearest}
}

export function southRoad(world,ritual,notice){
  const {south}=world
  let graph,stack=[],route=[],cursor=0,d=0,total=1,where='',leg=0,segment=0,wait=0,spoken=false
  let face=0,angle=0,rejoin=0,joinLength=0,dwell=false,stuck=0,attempts=0,best=Infinity,limited=false
  const line=(from,id)=> (graph??=network(south)).route(from,id)
  function mapLine(p,id) {
    const path=line(p,id),c=south.sites[id]
    if(path.length&&c)path.push({x:c.x,z:c.z-18})
    return path
  }
  function setOut(p,ride){
    const prior=where
    where=stack[0]||''
    wait=stuck=cursor=d=joinLength=0
    spoken=dwell=false
    best=Infinity
    if(!where)return false
    const c=south.sites[where]
    // A long circuit avoids retracing whole valleys. On request, a
    // single destination still uses its shortest physical road.
    const choose=!limited&&leg>0&&(where==='willow'&&prior==='drowned'?'fork':where==='wyrm'&&prior==='whale'?'pass':'')
    let chain=mapLine(p,where)
    if(choose){
      const a=line(p,choose)
      if(a.length)chain=a.concat(mapLine(a.at(-1),where).slice(1))
    }
    if(!chain.length)return false
    if(c&&distance(p,c)<33&&p.z<c.z-6&&abs(p.x-c.x)<5.2)chain.splice(0,chain.length-1)
    let a=chain[0]
    a.y=world.heightAt(a.x,a.z)
    let local=[]
    if(distance(a,p)>1.22){
      local=trail(world,p,a,ride)
      if(!local.length&&ride)local=trail(world,p,a,false)
      if(!local.length)return false
      local.pop()
    }
    let posts=[...local,...chain]
    if(ride&&leg>0&&prior&&distance(p,south.sites[prior])<24&&chain[0].z<p.z-5.6) {
      // Walk a shallow horseshoe after an offering. Pivoting in place
      // would slide the planted hoof across the ground.
      const right=(chain[9]?.x??chain.at(-1).x)-p.x>0?1:-1
      for(const side of [right,-right]) {
        const curve=[]
        let last=p
        for(let i=1;i<=16;i++){
          const a=i*PI/16,r=1.32, x=p.x+side*r*(1-cos(a)),z=p.z+r*sin(a)
          const q=world.resolveMove(x,z,last.x,last.z,.71)
          if(abs(x-q.x)+abs(z-q.z)>.01)break
          curve.push({x,z});last=q
        }
        if(curve.length===16){
          const mid={x:p.x+side*2.19,z:p.z-3.6}
          if(distance(world.resolveMove(mid.x,mid.z,last.x,last.z,.71),mid)<.01) {
            posts=[...curve,mid,...chain]
            joinLength=5.2
            break
          }
        }
      }
    }
    route=[{x:p.x,z:p.z,d:0}]
    total=0
    for(let i=0;i<posts.length;i++){
      const q=posts[i],v=route.at(-1),distanceHere=distance(q,v)
      if(distanceHere>.01){
        const n=Math.max(1,Math.ceil(distanceHere/1.35))
        for(let j=1;j<=n;j++){
          total+=distanceHere/n
          route.push({x:mix(v.x,q.x,j/n),z:mix(v.z,q.z,j/n),d:total})
        }
      }
      if(i===local.length&&joinLength===0)joinLength=total
    }
    angle=route.length>1?bearing(p,route[1]):PI
    return true
  }
  function start(p,yaw,ride,destination,fullCircuit=false){
    attempts=leg=0
    limited=!!destination
    if(limited)stack=[destination]
    else{
      const choices=fullCircuit?[]:order.filter(k=>!south.done.has(k))
      stack=choices.length?choices:order.slice()
      const close=south.zone(p.x,p.z)
      if(close.d<64&&stack.includes(close.id)){
        stack.splice(stack.indexOf(close.id),1)
        stack.unshift(close.id)
      }
    }
    segment=stack.length
    face=angle=yaw
    return setOut(p,ride)
  }
  function point(at){
    let i=cursor
    while(i>0&&route[i].d>at)i--
    while(i<route.length-1&&route[i+1].d<=at)i++
    const a=route[i],b=route[i+1]
    if(!b)return a
    const f=clamp((at-a.d)/(b.d-a.d))
    return {x:mix(a.x,b.x,f),z:mix(a.z,b.z,f)}
  }
  function steer(dt,p,yaw,speed,saddle){
    const step={target:yaw,speed:0,ended:false,call:false}
    if(!route.length||!where){step.ended=true;return step}
    const id=where
    if(!saddle.riding&&total>30){step.call=!saddle.calling;return step}
    if(saddle.calling)return step
    const end=route.at(-1)
    if(dwell){
      wait+=dt
      step.target=face+delta(face,PI)*range(wait,0,.95)
      if(!spoken&&wait>=1.18){
        if(south.nearby(p)?.id===id&&(south.done.has(id)&&south.activity().time<8||ritual(south.sites[id])))spoken=true
      }
      if(wait>=duration[id]){
        stack.shift()
        leg++
        attempts=0
        if(!setOut(p,saddle.riding)){step.ended=true}
      }
      return step
    }
    let nearest=Infinity,cur=d,k=cursor
    for(let i=cursor;i<route.length-1;i++){
      const a=route[i],b=route[i+1]
      if(a.d>d+5)break
      const dx=b.x-a.x,dz=b.z-a.z
      const f=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/((b.d-a.d)**2))
      const q=(p.x-a.x-f*dx)**2+(p.z-a.z-f*dz)**2
      if(q<nearest){nearest=q;cur=mix(a.d,b.d,f);k=i}
    }
    d=max(cur,d)
    cursor=k
    const left=max(total-d,distance(p,end))
    if(left<.39&&speed<.89){
      face=yaw
      if(id==='gate'||limited){
        step.ended=true
        where=''
      }else dwell=true
      return step
    }
    const a=point(d-.61),b=point(d+1.88),c=point(d+5.92),v=point(d+9.6)
    const bend=abs(delta(bearing(a,b),bearing(b,c)))
    const next=abs(delta(bearing(b,c),bearing(c,v)))
    const joining=d+.5<joinLength
    const corner=range(bend,.21,1.5)
    const look=joining?1.14:mix(3.71,2.64,corner)
    const lookAhead=point(d+look)
    step.target=bearing(p,lookAhead)
    const brake=max(corner,.81*range(next,.43,1.95),range(abs(delta(yaw,step.target)),.24,1.19))
    const pace=joining?min(3.54,1.87+.39*d):8.36*(1-.65*brake)
    step.speed=min(left*1.54,saddle.riding?pace:2.03*(1-.38*brake))
    if(left<3&&distance(p,end)<1.02)step.target=bearing(p,end)
    if(left<best-.064){best=left;stuck=0}
    else stuck+=dt
    if(stuck>1.91) {
      step.speed=0
      if(++attempts>2||!setOut(p,saddle.riding)){
        step.ended=true
        notice('The path is narrow','Return to the road to pick up the trail.')
      }
    }
    angle=step.target
    return step
  }
  function camera(p,yaw) {
    const c=south.sites[where]
    const arriving=c?range(total-d,24,6):0
    const from=route.length?point(d-2.9):p,to=route.length?point(d+7.36):p
    const tangent=distance(from,to)>.26?bearing(from,to):yaw
    const near=range(d,0,5.8)
    let view=yaw+delta(yaw,tangent)*near
    const pitch=(world.heightAt(to.x,to.z)-world.heightAt(from.x,from.z))/max(1.5,distance(from,to))
    const {x,z}=p
    // Let a guide look through a bend rather than at the dirt below it.
    // These are windows in space, not cuts on a clock. They apply in either
    // tour mode but never when going back up the same path in reverse.
    let rise=-.042+clamp(pitch*.34,-.167,.16),radius=8.3
    const window=(s,a,b,c,d)=>range(s,a,b)*range(s,d,c)
    const up=range(to.z-from.z,-.4,2.35)
    function glance(tx,tz,f,y,wide=0) {
      if(f<.0001)return
      view+=clamp(delta(view,bearing(p,{x:tx,z:tz})),-1.21,1.21)*f
      rise=mix(rise,y,f)
      radius+=wide*f
    }
    if(z<68)rise+=.176*window(z,4,13,31,52)*up
    if(x<-12&&x>-98&&z<144){
      const dir=from.x>to.x?-1:1
      const encounter=window((x+60.6)*dir,-41,-17,-6,12)*range(abs(to.x-from.x),1,6)
      glance(-60.6,95.75,encounter*.423,.346,2.81)
    }
    if(x>182&&z>156&&z<219){
      const moment=window((z-185.2)*(to.z>=from.z?1:-1),-25,-10,-3,9)*range(abs(to.z-from.z),3,6)
      glance(210.46,185.2,moment*.48,-.074,1.09)
    }
    if(z>255&&z<390){
      if(x<-95){
        const lane=range(x,-99,-105)*up
        // Travel beneath the ribs, then let the empty eye socket lead
        // the gaze to a living red wing above the ridge.
        rise=mix(rise,.194,lane*window(z,266,282,290,306))
        glance(-125,325,.767*window(z,300,315,321,338)*lane,.14,.8)
        glance(-160,415,.699*window(z,335,351,368,388)*lane,.21,.36)
      } else if(x>90) {
        const a=range(x,93,104)*up
        glance(129,316,.415*window(z,262,282,294,306)*a,.158)
        rise=mix(rise,.186,a*window(z,264,287,297,317))
      } else if(x>41) {
        const a=range(x,99,81)*range(x,41,58)*up
        glance(64,317,.31*window(z,264,282,295,309)*a,.16)
        rise=mix(rise,.164,a*window(z,265,286,300,318))
      }
    }
    if(z>450&&where==='moon'){
      const h=abs(x),cross=range((x<0?1:-1)*(to.x-from.x),0,3.7)
      if(x<0) {
        // Pass between the two penitents. Let the viewer see the
        // hanging brazier, bowed head and gilding above the sword.
        const pray=window(h,192,151,116,101)*window(z,449,464,496,511)*cross
        rise=mix(rise,.194+.042*range(z,462,482),pray)
        radius+=1.38*pray
      }
      glance(0,557,.643*window(h,127,87,35,12)*cross,.219,.76)
    }
    // The last hundred metres often approach a monument from the
    // side. Look through that final corner before the mare turns.
    // Keep the moving subject framed until the close shoulder takes over.
    if(c) {
      const remaining=total-d
      const turn=range(remaining,65,21)*range(c.z-z,7,18)
      const limit=1.34+.47*arriving
      if(turn>0) {
        const horizontal=atan2(x-c.x,z-c.z-5)
        view+=clamp(delta(view,horizontal),-limit,limit)*turn
        const target=.049+.558*c.pitch+.066*range(remaining,38,15)
        rise=mix(rise,target,turn)
        radius+=.784*turn
      }
      view+=delta(view,PI)*arriving
    }
    return {angle:view,pitch:mix(rise,c?.pitch??.04,arriving),
      radius,place:'',blend:0,stable:0}
  }
  return {start,steer,camera,mapLine,
    get progress(){return clamp((leg+(total?d/total:0))/max(1,segment))},
    get stop(){return where}}
}
