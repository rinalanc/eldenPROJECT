import * as THREE from 'three'
import {Etch, clamp, mix, spline, TAU} from './etch.js'

// Each family of marks occupies a separate strip of the same engraving.
// U goes across a muscle, tuft or strap, V follows it from root to end.
export const coat=0, wool=4, hair=6, hide=8, leather=10, metal=12, glass=14, horn=22, cordovan=24
export const bay=0x904c32, russet=0xb26840, seal=0x402725, ash=0x281e21
export const black=0x21191d, brown=0x48271d, oak=0x874123, bark=0x663121
export const copper=0xad6534, brass=0xd8a355, gold=0xffcf76, thread=0xd29758
export const iris=0x542d19, ivory=0xffdfa8, garnet=0x8b3429, jade=0x34715c
const {abs, sin, cos, exp, PI} = Math
export const hill=(x,at,width)=>exp(-(((x-at)/width)**2))
export function dye(a,b,t) {
  const q=Math.round(clamp(t)*32)/32
  const c=s=>Math.round(mix((a>>s)&255,(b>>s)&255,q))
  return (c(16)<<16)|(c(8)<<8)|c(0)
}

// Evaluate an unevenly spaced anatomical section table. Interpolate in
// height rather than in index space so the joints can have narrow ridges.
export function section(keys,y) {
  if(y<=keys[0][0])return keys[0]
  let r=1
  while(r<keys.length&&y>keys[r][0])r++
  if(r===keys.length)return keys[r-1]
  const f=(y-keys[r-1][0])/(keys[r][0]-keys[r-1][0])
  const p=spline(keys,(r-1+f)/(keys.length-1))
  p[0]=y
  return p
}

export class RowanMesh extends Etch {
  tile=coat
  cut(tile){this.tile=tile;return this}
  get count(){return this.p.length/3}
  xyz(i){return this.p.slice(i*3,i*3+3)}
  surface(color,nu,nv,at,wrapU=true,wrapV=false,flip=false) {
    const k=this.uv.length
    super.surface(color,nu,nv,at,wrapU,wrapV,flip)
    if(this.tile)for(let i=k;i<this.uv.length;i+=2)this.uv[i]+=this.tile
    return this
  }
  // A closed strap with softly bevelled edges. Width is measured from
  // the centreline, and the final station may narrow into a folded end.
  belt(color,keys,width,axis=[0,0,1],steps=keys.length*2,depth=.33){
    return this.cut(leather).line(color,keys,width,8,steps,false,depth,axis)
  }
  stud(x,y,z,r,color=brass) {
    return this.cut(metal).oval(color,x,y,z,r*.57,r,r,7,4)
  }
  // One small stamped motif. The corners are long so a mark can still
  // be read in silhouette from the travelling camera.
  stamp(color,point,width,height,raise=.002) {
    return this.surface(color,8,1,(u,v)=>{
      const a=u*TAU,k=(v?.015:1)*(cos(4*a)>0?1:.44)
      const p=point(width*k*sin(a),height*k*cos(a),raise*v)
      return [p[0],p[1],p[2],.84+.37*v+.21*cos(a)]
    })
  }
}

// Vertices of adjacent moving pieces meet at exactly the same ring.
// Let the light run continuously over both sides of the join at rest.
export function blendRim(fixed,edge,moving,start) {
  const a=fixed.attributes.normal,b=moving.attributes.normal
  const n=new THREE.Vector3(),v=new THREE.Vector3()
  for(let i=0;i<edge.length;i++){
    const k=edge[i],j=start+i
    n.fromBufferAttribute(a,k).add(v.fromBufferAttribute(b,j)).normalize()
    a.setXYZ(k,n.x,n.y,n.z)
    b.setXYZ(j,n.x,n.y,n.z)
  }
}
