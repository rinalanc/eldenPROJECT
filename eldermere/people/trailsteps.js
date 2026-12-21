import { clamp, damp, mix } from './etch.js'
const { abs, sin, cos, max, min }=Math

// Integrate the walkable profile beneath the body. On stairs a step in the
// root height occurs in one frame. Its contribution to the body's height
// is proportional to how much of the stride is above that tread. Locate
// each sharp edge by bisection so the filter also works at very low speed.
export function trailProfile() {
  const path={level:0,grade:0,edge:0,tread:0,sample}
  function sample(p,a,ground,dt,speed,reset) {
    if(reset) {
      path.grade=path.edge=path.tread=0
      path.level=p.y
      return
    }
    if(speed<.09){
      path.grade=damp(path.grade,0,4,dt)
      path.level=damp(path.level,p.y,8,dt)
      path.edge=damp(path.edge,0,5,dt)
      return
    }
    const x=sin(a),z=cos(a)
    const width=1.24,step=width/12
    let dist=-width*.5
    let y=ground(p.x-dist*x,p.z-dist*z)
    const near=y
    let sum=0,edge=null,edgeHeight=0,tread=0
    for(let i=0;i<12;i++){
      const next=ground(p.x-(dist+step)*x,p.z-(dist+step)*z)
      const rise=next-y
      let amount=.5
      if(abs(rise)>.058&&abs(rise)<.328) {
        let l=dist,r=dist+step
        for(let j=0;j<5;j++){
          const d=(l+r)*.5
          if(abs(ground(p.x-d*x,p.z-d*z)-y)<abs(rise)*.5)l=d
          else r=d
        }
        const boundary=(l+r)*.5
        amount=(dist+step-boundary)/step
        if(edge!==null&&edgeHeight*rise>0&&abs(edgeHeight-rise)<.041)tread=boundary-edge
        edge=boundary
        edgeHeight=rise
      }
      sum+=mix(y,next,amount)
      dist+=step
      y=next
    }
    path.riser=edge
    const grade=clamp((y-near)/width,-.54,.54)
    path.grade=damp(path.grade,grade,10.8,dt)
    path.edge=damp(path.edge,edge===null?0:1,edge===null?6:24,dt)
    const mean=clamp(sum/12,p.y-.159,p.y+.159)
    const lead=speed*path.grade*.038
    path.level=damp(path.level,mean+lead,21,dt)
    if(tread>.285&&tread<.851)path.tread=path.tread?damp(path.tread,tread,11,dt):tread
    else if(path.edge<.12)path.tread=0
  }
  return path
}

// Reserve room for the heel and the whole rolling toe. Choose the nearest
// clear patch in the direction of travel, with a bias against overreaching.
export function placeOnTread(aim,yaw,reach,ground) {
  const s=sin(yaw),c=cos(yaw)
  const fore=ground(aim.x-.258*s,aim.z-.258*c)
  const heel=ground(aim.x+.108*s,aim.z+.108*c)
  const mid=ground(aim.x-.072*s,aim.z-.072*c)
  if(abs(fore+heel-2*mid)<.053)return false
  let best=Infinity,shift=0
  for(let j=1;j<=12&&.016*j<best;j++)for(let k=-1;k<=1;k+=2){
    const d=.016*j*k
    const x=aim.x+s*d,z=aim.z+c*d
    const start=ground(x+.108*s,z+.108*c)
    const end=ground(x-.258*s,z-.258*c)
    const cost=abs(d)+max(0,reach-d-.374)*1.32+max(0,.166-reach+d)*.67
    if(cost<best&&abs(start-end)<.033) {best=cost;shift=d}
  }
  aim.x+=s*shift
  aim.z+=c*shift
  return best<Infinity
}
