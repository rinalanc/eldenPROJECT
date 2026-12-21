import {ease,clamp,lerp} from './chart.js'
import {edge,xmin} from './ground.js'

const {min,max,abs,ceil,floor,round,sqrt}=Math

// Keep the old opening intact. Start the turn out over the heath beyond
// the gate and leave a band of high land outside even the widest orbit.
export function southernBounds(z) {
  const spread=ease(54,178,z)
  const width=222-100*ease(445,580,z)
  return [lerp(-71,-width,spread),lerp(77,width,spread)]
}

// Two metres between posts, reaching past the far limit of the camera.
const ox=-256,oz=-18,W=257,H=311
const length=W*H

// A call may leave the ship at any point on its circuit. Take the union
// of the tower, rays and tail envelopes over an entire dive and recovery.
function mobileForms(field,disc) {
  // The whale turns four metres north of the centre of its clearing.
  // The town and the long flukes occupy different rings. Its low
  // stroke faces north, leaving a close approach from the old fleet.
  for(let z=370;z<=450;z+=2)for(let x=118;x<=200;x+=2){
    const r=sqrt((x-159)**2+(z-410)**2)
    if(r>39.7)continue
    const wake=min(48,42.96+.162*(z-400))-1.24*max(0,r-34.5)
    const mast=r<18?min(51.26,48.14+.39*(z-405)):0
    const i=((z-oz)*W+x-ox)*.5
    field[i]=max(field[i],wake,mast)
  }
  // The high fragments trace a flattened oval just above the split globe.
  disc(0,566,13.5,73.8)
  disc(0,564,10.6,77)
  // Both wrists rise before the membrane is fully stretched. Cushions
  // between the knuckles cover the sweep along the far edges of the wings.
  disc(-165,413,7,32)
  disc(-158,424,9.2,39)
  for(const [x,z,r,h] of [
    [-165,419,3,46],[-170,420,4,53.5],[-177,422,4.3,52.9],
    [-183,424,4.7,50.6],[-188,427,4.8,45],[-191,430,3,40],
    [-153,427,4,44],[-149,429,4,49],[-143,429,4,47],[-138,429,4,43]
  ])disc(x,z,r,h)
}

// Sample each species once. A trunk and a leeward bough have very
// different heights. Filling the entire crown at the height of its tip
// would close the passage on both sides of the stair.
function* forest(wood,field) {
  for(const stand of wood) {
    const crown=new Map()
    for(const {mesh} of stand.levels){
      const p=mesh.geometry.attributes.position.array
      for(let j=0;j<p.length;j+=3) {
        const key=round(p[j])*128+round(p[j+2])
        const high=crown.get(key)
        if(!high||high[1]<p[j+1])crown.set(key,[p[j],p[j+1],p[j+2]])
      }
    }
    for(const tree of stand.trees){
      const t=tree.matrix.elements
      for(const [x,y,z] of crown.values()) {
        const i=round((x*t[0]+z*t[8]+t[12]-ox)*.5)
        const j=round((x*t[2]+z*t[10]+t[14]-oz)*.5)
        if(i<0||i>=W||j<0||j>=H)continue
        const n=i+j*W
        field[n]=max(field[n],y*t[5]+t[13]+.53)
      }
    }
    yield
  }
}

// Static crowns are made from many differently tilted clusters. Include
// the vertical component of each scaled axis in the height of the box.
function instances(o,disc) {
  const {min:lo,max:hi}=o.geometry.boundingBox,m=o.instanceMatrix.array
  const w=(hi.x-lo.x)*.5,h=(hi.y-lo.y)*.5,d=(hi.z-lo.z)*.5
  const x=lo.x+w,y=lo.y+h,z=lo.z+d
  for(let i=0;i<16*o.count;i+=16) {
    const a=m[i+12]+m[i]*x+m[i+4]*y+m[i+8]*z
    const b=m[i+14]+m[i+2]*x+m[i+6]*y+m[i+10]*z
    if(b<oz||abs(a)>266)continue
    const top=m[i+13]+m[i+1]*x+m[i+5]*y+m[i+9]*z+
      abs(m[i+1])*w+abs(m[i+5])*h+abs(m[i+9])*d
    const span=sqrt((m[i]**2+m[i+2]**2)*w*w+(m[i+8]**2+m[i+10]**2)*d*d)
    const tilt=sqrt(m[i+4]**2+m[i+6]**2)*h
    disc(a,b,span+tilt+1.43,top)
  }
}

function carving(o,field) {
  const attr=o.geometry.attributes.position,p=attr.array,t=o.matrix.elements
  const stride=attr.isInterleavedBufferAttribute?attr.data.stride:attr.itemSize
  for(let k=attr.offset||0;k<p.length;k+=stride) {
    const u=p[k],v=p[k+1],w=p[k+2]
    const j=round((u*t[2]+v*t[6]+w*t[10]+t[14]-oz)*.5)
    if(j<0||j>=H)continue
    const i=round((u*t[0]+v*t[4]+w*t[8]+t[12]-ox)*.5)
    if(i<0||i>=W)continue
    const n=i+j*W,y=u*t[1]+v*t[5]+w*t[9]+t[13]
    if(y>field[n])field[n]=y
  }
}

function* measure({studio,south,land,nav}) {
  const field=new Float32Array(length)
  function disc(x,z,r,h) {
    const l=max(0,ceil((x-r-ox)*.5)),u=min(W-1,floor((x+r-ox)*.5))
    const a=max(0,ceil((z-r-oz)*.5)),b=min(H-1,floor((z+r-oz)*.5))
    for(let j=a;j<=b;j++)for(let i=l;i<=u;i++){
      const n=i+j*W
      if(h>field[n]&&(ox+2*i-x)**2+(oz+2*j-z)**2<=r*r)field[n]=h
    }
  }
  const {heights,stride}=south.grid
  // Incorporate the intermediate one-metre samples, including the banks
  // outside the path. A low baseline covers the grass and small rubble.
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=ox+2*i,z=oz+2*j,n=i+j*W
    if(z<edge){field[n]=land.surface(x,z)+1.72;continue}
    const a=(z-edge)*stride+x-xmin
    field[n]=max(heights[a],heights[a+1],heights[a+stride],heights[a+stride+1])+1.72
  }
  // The tree renderer rewrites instance buffers when it swaps distance
  // levels. Its planting records retain the position of every tree.
  const wood=south.models?.wildwood?.wood
  yield
  if(wood)yield* forest(wood,field)
  for(const b of nav?.footprints?.()||[]) {
    if(!(b.hi>0&&b.hi<103)||b.z<18)continue
    const r=max(b.rx,b.rz)
    if(!wood&&b.round&&r<2.1&&b.hi-b.lo>5*r)disc(b.x,b.z,max(4,.36*(b.hi-b.lo)),b.hi+2)
    else disc(b.x,b.z,r+1.48,b.hi)
  }
  // Static carvings retain their positions at all viewing distances.
  // Ignore the current frustum and include fine pieces such as flagpoles.
  yield
  let vertices=0
  const group=studio.group
  for(const o of group.children) {
    if(!o.isMesh||o.name==='Peat banks of the Long South'||o.name.startsWith('Southern wood · '))continue
    const geo=o.geometry,b=o.isInstancedMesh?o.boundingBox:geo?.boundingBox
    if(!geo?.attributes?.position||!b||b.max.z+o.position.z<oz||b.min.z+o.position.z>602||b.max.y+o.position.y<3)continue
    if(vertices>94000){yield;vertices=0}
    if(o.isInstancedMesh) {
      instances(o,disc)
      vertices+=o.count*14
    }else{
      carving(o,field)
      vertices+=geo.attributes.position.count
    }
  }
  mobileForms(field,disc)
  return field
}

function expand(field,out,i,j,crown) {
  const from=max(-j,0)*W,to=(H-max(j,0))*W,dx=max(-i,0),end=W-max(i,0),offset=j*W+i
  for(let row=from;row<to;row+=W)for(let k=row+dx;k<row+end;k++){
    const h=field[k+offset]-crown
    if(h>out[k])out[k]=h
  }
}

// Expand the measured field by the flight radius plus the uncertainty
// of a grid cell. A pair of chamfer sweeps rounds the shoulders without
// smoothing down a spire or lowering the top of a moving envelope.
function* broaden(field,pad,rise,wing) {
  const out=field.slice(),n=floor(pad),corner=rise*Math.SQRT2
  let passes=0
  for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++) {
    if((!i&&!j)||i*i+j*j>pad*pad)continue
    if(++passes%8===0)yield
    // Fully banked, a downstroke reaches 5.74 m below the thorax.
    // At full span the wing is nearly level, so round off the margin.
    const crown=wing ? .46*max(0,2*sqrt(i*i+j*j)-4.95) : 0
    expand(field,out,i,j,crown)
  }
  yield
  for(let i=1;i<H;i++)for(let j=1;j<W-1;j++) {
    const k=i*W+j
    out[k]=max(out[k],out[k-W]-rise,out[k-1]-rise,out[k-W-1]-corner,out[k-W+1]-corner)
  }
  for(let i=H-2;i>=0;i--)for(let j=W-2;j>0;j--) {
    const k=i*W+j
    out[k]=max(out[k],out[k+W]-rise,out[k+1]-rise,out[k+W+1]-corner,out[k+W-1]-corner)
  }
  return out
}

export function southernRelief(state) {
  let near,wide,pending
  function* build() {
    const field=yield* measure(state)
    yield
    near=yield* broaden(field,2,2.69,false)
    yield
    wide=yield* broaden(field,4.51,2.08,true)
  }
  // Boarding spreads the work over several frames. A direct entry
  // finishes the same survey even if a previous boarding was interrupted.
  function* prepare(){
    if(wide)return
    pending??=build()
    while(!wide&&!pending.next().done)yield
    pending=null
  }
  function lookup(x,z,r=6.4) {
    if(!wide)for(const _ of prepare()){}
    const i=clamp((x-ox)*.5,0,W-1.001),j=clamp((z-oz)*.5,0,H-1.001)
    const u=floor(i),v=floor(j),k=u+v*W,h=r<2?near:wide
    const a=lerp(h[k],h[k+1],i-u),b=lerp(h[k+W],h[k+W+1],i-u)
    const margin=r<2 ? .76+.7*r : 6.75+max(0,r-6.4)
    return lerp(a,b,j-v)+margin
  }
  lookup.prepare=prepare
  return lookup
}
