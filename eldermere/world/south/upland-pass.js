import {glaze} from '../carve.js'
import {mix,smooth,noise} from '../land.js'
import {edge,xmin,extent} from './ground.js'
import {rim} from './chart.js'

const {abs,min,max,hypot}=Math
const end=108
const outer=x=>smooth(153,193,abs(x))
const weight=(x,z)=>smooth(-1,-9,rim(x,z))*max(smooth(edge,26,z),outer(x))*
  smooth(end,71,z)*smooth(28,46,abs(x))

// The last cross section in the old strip is much coarser than the
// metre grid of the peat banks. Its corner stations land on whole metres.
// The heights between them follow that exact chord on BOTH meshes.
export const lipStation=(x,f)=>Math.round(x+(Math.sign(x)*288-x)*f*(68+113*f)/181)
export function lipHeight(x,h) {
  if(x>=-154&&x<=157)return h
  const first=x<0?-154:157
  let a=first,old=h
  for(let i=1;i<=11;i++){
    const b=lipStation(first,i/11)
    const y=mix(h,11.27+16.1*noise(.029*b,1,917),smooth(0,33,abs(b-first)))
    if(abs(x)<=abs(b))return mix(old,y,(x-a)/(b-a))
    a=b;old=y
  }
  return old
}

// The road is screened from adjoining land by two high shoulders. On
// a flight we can see over them. Lower only the back of the old screen,
// beyond every walkable cell. Only the banks outside the flight volume
// have room to rise above the existing obstacle survey.
export function gradeHeight(x,z,h) {
  if(z===edge)return lipHeight(x,h)
  if(z<edge||z>=end)return h
  const k=weight(x,z)
  if(!k)return h
  const fold=noise(.019*x,.014*z,1013)
  const crease=noise(.053*x,.042*z,954)-.5
  const fleck=noise(.22*x,.21*z,123)-.5
  const level=9.17+16.97*fold+8.23*crease+1.36*fleck
  const low=mix(min(level,h),level,outer(x))
  const toe=smooth(edge,edge+12,z)
  const levelled=mix(h,low,k)
  return mix(lipHeight(x,h),levelled,max(toe,1.-outer(x)))
}

export function* gradePass(land,south,displaced,groves) {
  const {heights,stride}=land.south.grid
  const table=heights.slice(0,(end-edge+2)*stride)
  for(let z=edge;z<end;z++){
    for(let x=xmin;x<=xmin+extent;x++) {
      const i=(z-edge)*stride+x-xmin
      table[i]=gradeHeight(x,z,table[i])
    }
    if((z&31)===0)yield
  }
  for(const mesh of south) {
    if(mesh.geometry.boundingBox.min.z>=end)continue
    const {position,color,normal}=mesh.geometry.attributes
    const lo=position.array.slice(),pigment=color.array.slice(),slope=normal.array.slice()
    let change=false
    for(let i=0;i<lo.length;i+=3){
      const x=lo[i],z=lo[i+2]
      if(z>=end||z<edge)continue
      const k=weight(x,z)
      if(k===0)continue
      const n=(z-edge)*stride+x-xmin
      lo[i+1]=table[n]
      const nx=.5*(table[x===xmin?n:n-1]-table[x===xmin+extent?n:n+1])
      const nz=.5*(table[z===edge?n:n-stride]-table[n+stride])
      const norm=1/hypot(nx,1,nz)
      slope[i]=nx*norm;slope[i+1]=norm;slope[i+2]=nz*norm
      const q=noise(x*.067,z*.052,142),w=noise(x*.15,z*.17,219)
      const moss=glaze(0x1c2921,0x65583c,.59*q+.393*w)
      const v=(.59+.374*w)*(.512+.489*norm)
      pigment[i]=mix(pigment[i],moss.r*v,k)
      pigment[i+1]=mix(pigment[i+1],moss.g*v,k)
      pigment[i+2]=mix(pigment[i+2],moss.b*v,k)
      change=true
    }
    if(!change)continue
    displaced.push({attr:position,hi:position.array.slice(),lo},
      {attr:color,hi:color.array.slice(),lo:pigment},
      {attr:normal,hi:normal.array.slice(),lo:slope})
    yield
  }
  // The older grove extends a few metres over the gate. Its trunks
  // and detached crown sprays are instanced in separate cells. Move
  // both by the same amount as the triangle holding the original root.
  for(const mesh of groves){
    if(mesh.name!=='The dark wood'&&mesh.name!=='Autumn canopy')continue
    const attr=mesh.instanceMatrix
    if(!attr)continue
    const hi=attr.array
    let lo
    for(let i=12;i<hi.length;i+=16) {
      const x=hi[i],z=hi[i+2]
      if(z<=edge||z>=end)continue
      const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b
      const j=a-xmin+(b-edge)*stride
      const level=u+v<=1?
        table[j]*(1-u-v)+table[j+1]*u+table[j+stride]*v:
        table[j+stride+1]*(u+v-1)+table[j+stride]*(1-u)+table[j+1]*(1-v)
      const delta=level-land.south.surface(x,z)
      if(Math.abs(delta)<.0001)continue
      if(!lo)lo=hi.slice()
      lo[i+1]+=delta
    }
    if(lo)displaced.push({attr,hi:hi.slice(),lo,mesh})
  }
  return table
}
