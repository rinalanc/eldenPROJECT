import * as THREE from 'three'
import { vec, delta } from './etch.js'
import { trail } from './trail.js'

const { cos,sin,PI,hypot,atan2,abs }=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Sweep a whole line instead of checking only its endpoint. The ordinary
// movement solver can slide along a trunk and return to the same line.
function passage(world,caller,x,z,u,v,r) {
  // The locked gate reserves extra room for Rowan's nose. Test the
  // sharp corners of that boundary even within a single hoof placement.
  const gate=world.sites.vault
  const near=gate&&Math.abs(x-gate.x)<6&&Math.abs(z-gate.z)<6
  const n=Math.max(1,Math.ceil(hypot(x-u,z-v)/(near?.042:.23)))
  const dx=(x-u)/n,dz=(z-v)/n
  for(let i=0;i<n;i++){
    const q=world.resolveMove(u+dx,v+dz,u,v,r)
    u+=dx; v+=dz
    if(hypot(q.x-u,q.z-v)>.002||hypot(caller.x-u,caller.z-v)<.964)return false
  }
  return true
}

function course(world,caller,from,to) {
  if(passage(world,caller,to.x,to.z,from.x,from.z,.535))return [to]
  // Share the traveller's route finder and use the width of an unladen
  // horse. Preserve the search's extra clearance on long shortcuts.
  const search={
    heightAt:world.heightAt,
    resolveMove(x,z,u,v,r){
      const radius=.546+Math.max(0,r-.725)*.66
      return passage(world,caller,x,z,u,v,radius)?{x,z}:{x:u,z:v}
    }
  }
  return trail(search,from,to,true)
}

// Roll through a gentle bend without stopping at a search node. Test
// the rounded line again, since its inside edge is closer to the tree.
export function roundBends(world,caller,start,route) {
  if(route.length<2)return route
  const path=[]
  for(let i=0;i<route.length-1;i++){
    const a=route[i-1]||start,b=route[i],c=route[i+1]
    const before=gap(a,b),after=gap(b,c)
    const radius=Math.min(1.28,.46*before,.46*after)
    const angle=abs(delta(atan2(a.x-b.x,a.z-b.z),atan2(b.x-c.x,b.z-c.z)))
    if(b.carry||b.pivot!=null||angle>1.19||radius<.18){
      path.push(b)
      continue
    }
    const nodes=[],count=Math.ceil(2*radius/.236)
    const limit=Math.min(6.32,3.32*radius/Math.max(angle,.12))
    let last=path.at(-1)||start
    for(let j=0;j<=count;j++){
      const t=j/count,u=(1-t)*(1-t)*radius/before,v=t*t*radius/after
      const x=b.x+u*(a.x-b.x)+v*(c.x-b.x),z=b.z+u*(a.z-b.z)+v*(c.z-b.z)
      if(!passage(world,caller,x,z,last.x,last.z,.526))break
      last={x,z,carry:limit}
      nodes.push(last)
    }
    if(nodes.length===count+1)path.push(...nodes)
    else path.push(b)
  }
  path.push(route.at(-1))
  // Each short segment meets the same tangent on either side of its
  // endpoint. This keeps the shoulders turning between hoof placements.
  for(let i=0;i<path.length-1;i++){
    const b=path[i]
    if(!b.carry)continue
    const a=path[i-1]||start,c=path[i+1]
    const half=.5*delta(atan2(a.x-b.x,a.z-b.z),atan2(b.x-c.x,b.z-c.z))
    b.turnOut=half
    c.turnIn=-half
    c.lengthIn=gap(b,c)
  }
  return path
}

// With room to pass the traveller, walk a half circle behind them.
// The near shoulder stays outside the traveller even at the tightest
// point, and the last half stride lines up with the waiting stirrup.
function turnIn(world,caller,from,point,heading,side) {
  const s=sin(heading),c=cos(heading)
  const arc=[],radius=1.094,count=16
  let prev
  for(let i=0;i<=count;i++){
    const angle=i*PI/count,u=side*radius*cos(angle),v=.32+radius*sin(angle)
    const x=point.x+c*u+s*v,z=point.z-s*u+c*v
    if(i&&!passage(world,caller,x,z,prev.x,prev.z,.553))return null
    prev={x,z,carry:2.04}
    arc.push(prev)
  }
  const x=prev.x-.32*s,z=prev.z-.32*c
  const goal=vec(x,world.heightAt(x,z),z)
  if(!passage(world,caller,x,z,prev.x,prev.z,.553))return null
  const via=course(world,caller,from,arc[0])
  if(!via.length)return null
  const last=via.at(-2)||from
  if(abs(delta(heading+PI,atan2(last.x-arc[0].x,last.z-arc[0].z)))>.48)return null
  return [...via,...arc.slice(1),goal]
}

export function callPath(world,caller,from,point,heading,preferred) {
  const c=cos(heading),s=sin(heading)
  if((from.x-point.x)*s+(from.z-point.z)*c< -1.82&&gap(point,caller)<.035){
    const arc=turnIn(world,caller,from,point,heading,preferred)
      ||turnIn(world,caller,from,point,heading,-preferred)
    if(arc)return arc
  }
  for(const [width,offset] of [[1.094,0],[1.362,0],[1.742,0],[1.742,-.62],[1.742,.62]]){
    for(const across of [preferred,-preferred]){
      const r=across*width
      const q=world.resolveMove(point.x+r*c+offset*s,point.z-r*s+offset*c,point.x,point.z,.547)
      if(across*((q.x-point.x)*c-(q.z-point.z)*s)<.862||gap(q,caller)<.967)continue
      const goal=vec(q.x,world.heightAt(q.x,q.z),q.z)
      const angle=atan2(from.x-q.x,from.z-q.z)
      if(abs(delta(angle,heading))>.734&&width<1.65){
        // Coming from ahead, run a little past the rider, turn the
        // head out, then take a last short step in the rider's direction.
        const aft=1.36
        const x=q.x+aft*s,z=q.z+aft*c
        if(gap({x,z},caller)>1.663&&passage(world,caller,x,z,q.x,q.z,.547)){
          const turn=vec(x,world.heightAt(x,z),z)
          const via=course(world,caller,from,turn)
          if(via.length){
            if(abs(delta(angle,heading))>1.68)turn.pivot=heading-across*PI*.5
            return [...via,goal]
          }
        }
      }
      const path=course(world,caller,from,goal)
      if(!path.length)continue
      // Reserve room for the shoulder and haunch when the last bend
      // doesn't line up. Otherwise a head-on approach can leave the mare
      // too close to turn to either side of the waiting traveller.
      const last=path.at(-2)||from
      const arrival=atan2(last.x-q.x,last.z-q.z)
      const flank=(caller.x-q.x)*cos(arrival)-(caller.z-q.z)*sin(arrival)
      if(gap(goal,caller)>1.638||abs(delta(arrival,heading))<.734&&abs(flank)>.715)return path
    }
  }
  return []
}

// A chapter can put the idle horse hundreds of metres away. Choose a
// walkable entry beyond the frame, checking head and tail as well as feet.
export function distantEntry(world,camera,point,caller,heading,mount) {
  const lens=camera?.projectionMatrix
  let behind=heading,box,frustum
  if(lens){
    camera.updateMatrixWorld(true)
    frustum=new THREE.Frustum().setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(lens,camera.matrixWorldInverse),
      camera.coordinateSystem,camera.reversedDepth)
    box=new THREE.Box3()
    behind=atan2(camera.position.x-point.x,camera.position.z-point.z)
  }
  function visible(p) {
    if(!lens)return false
    box.min.set(p.x-2.08,p.y-.42,p.z-2.08)
    box.max.set(p.x+2.08,p.y+2.75,p.z+2.08)
    return frustum.intersectsBox(box)
  }
  if(gap(mount,caller)<58&&visible(mount))return null
  const candidate=vec()
  for(const d of [7.15,9.82,13.11,17.8])for(const a of [
    heading,heading+.45,heading-.46,behind,behind+.59,behind-.59,
    heading-1.54,heading+1.54,behind+1.21,behind-1.21,behind+1.69,behind-1.69
  ]){
    const x=point.x+d*sin(a)+1.32*cos(a),z=point.z+d*cos(a)-1.32*sin(a)
    const q=world.resolveMove(x,z,point.x,point.z,.582)
    candidate.set(q.x,world.heightAt(q.x,q.z),q.z)
    if(gap(candidate,caller)<3.1||visible(candidate))continue
    const side=Math.sign((q.x-point.x)*cos(heading)-(q.z-point.z)*sin(heading))||1
    const path=callPath(world,caller,candidate,point,heading,side)
    if(path.length)return {candidate,path}
  }
  return null
}
