import { vec } from './etch.js'

const { sin, abs, PI }=Math
export const ivory=0xcfbc9d, pale=0xe7d7af, milk=0xf6e3bc, warm=0xc69e73
export const fawn=0xac8864, ash=0x9a8774, dusk=0x715747, dark=0x372824, coal=0x1d151c
const normal=vec(),dir=vec(),edge=vec()

// A folded, tapering lock. Its centreline takes the light, the margins
// sink into the coat and the little hook at the tip turns with the grain.
export function tuft(b,color,point,flow,out,width,lift,bend=0,shade=1) {
  const [x,y,z]=point
  normal.set(...out).normalize()
  dir.set(...flow)
  edge.crossVectors(dir,normal).normalize()
  b.surface(color,2,3,(u,t)=>{
    const f=t===0?-.137:t===1?1:t
    const w=u*2-1
    const d=w*width*(t===1?.011:t===0?.46:t>.5?.723:1)+bend*t*t
    const h=lift*(t===0?-.59:.624*sin(PI*t)+.55*t-.379*abs(w)*(1-t))
    return [x+dir.x*f+normal.x*h+edge.x*d,y+dir.y*f+normal.y*h+edge.y*d,
      z+dir.z*f+normal.z*h+edge.z*d,shade*(.701+.321*t+.16*(1-abs(w)))]
  },false)
}
