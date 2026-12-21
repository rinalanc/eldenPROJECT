import * as THREE from 'three'
import {Carving,paint,glaze} from '../carve.js'
import {sites,ease,clamp,lerp} from './chart.js'
export {Carving,paint,glaze,sites,ease,clamp,lerp}

const {sin,cos,PI,max,min,floor}=Math
export const tau=2*PI, C=sites.whale
export function random(seed){
  return (lo=0,hi=1)=>{seed=Math.imul(seed,1664525)+1013904223 | 0;return lo+(hi-lo)*(seed>>>0)/4294967296}
}

// Sections of the body use deliberately unequal station spacing, particularly
// at the chin and the notch between the two flukes. Interpolate in metres.
export function section(p,t){
  const n=p.length-1
  if(t<=p[0][0])return p[0].slice()
  if(t>=p[n][0])return p[n].slice()
  let i=0
  while(p[i+1][0]<t)i++
  const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(n,i+2)]
  const w=c[0]-b[0],f=(t-b[0])/w
  const r=[t],g=f*f*(3-2*f),l=f*(1-f)*(1-f)*w/(c[0]-a[0]),h=f*f*(1-f)*w/(d[0]-b[0])
  for(let k=1;k<c.length;k++)r.push(lerp(b[k],c[k],g)+l*(c[k]-a[k])-h*(d[k]-b[k]))
  return r
}

export function fair(p,n){
  const knots=p.map((q,j)=>[j,...q]),steps=[]
  for(let j=0;j<=n;j++)steps.push(section(knots,(p.length-1)*j/n).slice(1))
  return steps
}
export function cord(b,pts,r,dye,n=5,slack=0,steps=11) {
  const nodes=pts.length===2&&slack
    ?[pts[0],[(pts[0][0]+pts[1][0])*.5,(pts[0][1]+pts[1][1])*.5-slack,(pts[0][2]+pts[1][2])*.5],pts[1]]
    :pts
  b.tube((nodes.length===2?nodes:fair(nodes,steps)).map(p=>[...p,r]),dye,n)
}
export function point(p,x,y,z){return [p[0]+x,p[1]+y,p[2]+z]}
export function ring(b,p,r,h,angle,gauge,dye,sides=5,steps=14){
  // Give the first and last section exactly the same tangent. Treating
  // a closed loop as an open tube would overlap the two ends of a link.
  const c=cos(angle),s=sin(angle)
  const long=h>1.7*r&&steps%2===0
  b.surface(dye,sides,steps,(u,v,i,j)=>{
    const half=steps*.5,side=j%steps>=half?1:0
    const a=long?PI*(side+(j%half)/(half-1)):tau*v
    const radius=long?r:h,offset=(h-radius)*(1-2*side)
    const x=cos(a),y=sin(a),k=gauge*cos(tau*u)/Math.hypot(radius*x,r*y)
    const beam=(r+radius*k)*x,depth=-gauge*sin(tau*u)
    return [p[0]+beam*c-depth*s,p[1]+offset+(radius+r*k)*y,p[2]+beam*s+depth*c]
  })
}
export function bead(b,p,rx,ry,rz,dye,n=9,m=6,tone=1){
  b.surface(dye,n,m,(u,v)=>{
    const e=(v-.5)*PI*.999
    return [p[0]+rx*cos(e)*sin(u*tau),p[1]+ry*sin(e),p[2]+rz*cos(e)*cos(u*tau),tone*(.75+.25*v)]
  })
}

// For a section that closes to a point, share one last vertex. Its ring
// of triangles holds a single normal even as the fin or eyelid bends.
export function capped(b,dye,sides,rows,sample,flip=false){
  const first=b.count
  for(let j=0;j<rows;j++)for(let i=0;i<=sides;i++){
    const u=i/sides,v=j/rows
    b.point(sample(u,v,i,j),dye,1,u,v)
  }
  b.skin(first,sides,rows-1,flip)
  const tip=b.point(sample(.5,1,0,rows),dye,1,.5,1)
  for(let k=tip-sides-1;k<tip-1;k++){
    if(flip)b.f.push(k,tip,k+1)
    else b.f.push(k,k+1,tip)
  }
}

const ZERO=new THREE.Vector3(C.x,C.y,C.z)
// The studio indexes world-space bounds, while a moving carving needs its
// original local coordinates to keep the engraved lines on the same skin.
export function mobile(studio,root,mesh,label,range=135,shadow=false,pad=19,minimum=0){
  const geo=mesh.geometry,box=geo.boundingBox
  geo.boundingBox=box.clone().expandByScalar(pad).translate(ZERO)
  studio.add(mesh,'Whale Road · '+label,range,shadow,minimum)
  geo.boundingBox=box
  mesh.matrixAutoUpdate=true
  root.add(mesh)
  return mesh
}
export function carving(studio,root,b,ink,label,range=135,shadow=false,pad=19){
  if(!b.count)return
  const mat=typeof ink==='string'?studio.material(ink):ink
  return mobile(studio,root,new THREE.Mesh(b.geometry(),mat),label,range,shadow,pad)
}
export function binding(geo,bones,rule) {
  const p=geo.attributes.position,n=p.count
  const index=new Uint16Array(n*4),weight=new Float32Array(n*4)
  for(let i=0;i<n;i++){
    const a=rule(i,p.getX(i),p.getY(i),p.getZ(i)),id=i*4,j=floor(a)
    index[id]=j
    index[id+1]=min(bones.length-1,j+1)
    weight[id]=1-(a-j)
    weight[id+1]=a-j
  }
  geo.setAttribute('skinIndex',new THREE.BufferAttribute(index,4))
  geo.setAttribute('skinWeight',new THREE.BufferAttribute(weight,4))
}
export function skin(geo,mat,bones,pad=8){
  const mesh=new THREE.SkinnedMesh(geo,mat)
  for(const bone of bones)if(!bone.parent)mesh.add(bone)
  mesh.bind(new THREE.Skeleton(bones))
  mesh.boundingSphere=geo.boundingSphere.clone()
  mesh.boundingSphere.radius+=pad
  return mesh
}
