import { clamp } from './etch.js'

const { abs, hypot, max }=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Join a hand-laid path when nearby. Compare altitude as well to distinguish
// a walk on the roof of a wall from a walk at the same x and z beneath it.
export function sideRoad(world,p,margin) {
  let error=Math.min(margin-.52,4.25),best=null
  for(const path of Object.values(world.sideRoads||{})) {
    for(let i=1;i<path.length;i++) {
      const a=path[i-1],b=path[i]
      const dx=b.x-a.x,dz=b.z-a.z
      const s=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/Math.max(.00001,dx*dx+dz*dz))
      const x=a.x+s*dx,z=a.z+s*dz,y=world.heightAt(x,z)
      const gap=hypot(p.x-x,p.z-z,1.22*(p.y-y))
      if(gap>=error)continue
      error=gap
      best={path,i,point:{x,y,z}}
    }
  }
  if(!best)return []
  const out=[best.point]
  // Preserve corners while collapsing the short collinear samples between.
  for(const q of best.path.slice(best.i)) {
    const b=out.at(-1),a=out.at(-2)
    if(distance(q,b)<.045)continue
    if(a&&abs((a.x-b.x)*(b.z-q.z)-(b.x-q.x)*(a.z-b.z))<.00001)out.pop()
    out.push(q)
  }
  return out
}

// Only used when returning from free exploration. Find a route across the
// actual walkable surface, then remove intermediate points wherever a swept
// body can pass directly. Staircases must be approached from the landing.
export function trail(world,origin,goal,riding) {
  const radius=riding?.725:.413
  const step=riding?.874:.682
  const start={x:origin.x,y:origin.y,z:origin.z,i:0,j:0,g:0,f:0}
  const clear=(a,b,r=radius)=>{
    const p=world.resolveMove(b.x,b.z,a.x,a.z,r)
    return distance(p,b)<.023
  }
  if(clear(start,goal))return [goal]
  const queue=[start],seen=new Map([[0,start]])
  function push(node) {
    let i=queue.length
    while(i>0) {
      const k=(i-1)>>1
      if(queue[k].f<=node.f)break
      queue[i]=queue[k]
      i=k
    }
    queue[i]=node
  }
  function take() {
    const node=queue[0],tail=queue.pop()
    let i=0
    while(2*i+1<queue.length) {
      let j=i*2+1
      if(j+1<queue.length&&queue[j+1].f<queue[j].f)j++
      if(queue[j].f>=tail.f)break
      queue[i]=queue[j]
      i=j
    }
    if(queue.length)queue[i]=tail
    return node
  }
  const directions=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]
  const limit=clamp(distance(start,goal)*87,770,4100)
  for(let n=0;n<limit&&queue.length;n++) {
    const node=take()
    if(node.closed)continue
    node.closed=true
    if(distance(node,goal)<step*2&&clear(node,goal)) {
      const path=[goal]
      for(let p=node;p.previous;p=p.previous)path.push(p)
      // Test farther corners first, with a little room to lean into turns.
      let current=start
      const straight=[]
      for(let i=path.length-1;i>=0;) {
        let j=0
        while(j<i&&!clear(current,path[j],radius+.091))j++
        current=path[j]
        straight.push(current)
        i=j-1
      }
      return straight
    }
    for(const [dx,dz] of directions) {
      const i=node.i+dx,j=node.j+dz,k=i*1024+j,old=seen.get(k)
      if(old?.closed)continue
      let g=node.g+step*(dx&&dz?Math.SQRT2:1)
      if(old&&old.g<=g)continue
      const x=start.x+step*i,z=start.z+step*j
      if(!clear(node,{x,z}))continue
      const y=world.heightAt(x,z)
      g+=max(0,abs(y-node.y)-.063)*.614
      if(node.previous&&(node.i-node.previous.i!==dx||node.j-node.previous.j!==dz))g+=.12
      if(old&&old.g<=g)continue
      const p={i,j,x,y,z,g,f:g+1.25*hypot(x-goal.x,z-goal.z),previous:node}
      if(old)old.closed=true
      seen.set(k,p)
      push(p)
    }
  }
  return []
}
