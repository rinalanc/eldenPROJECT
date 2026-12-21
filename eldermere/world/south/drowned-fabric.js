import {DoubleSide} from 'three'
import {block,place} from '../city-fabric.js'
import {needle,band} from '../city-mason.js'
import {PI,TAU,noise,smooth} from '../land.js'
import {highWater} from './drowned-tide.js'

export {block,place}
export const C={
  ash:0x889687,ivory:0xc5ba95,break:0xaea583,
  tarn:0x475c54,tuff:0x69786b,shade:0x414c49,
  gold:0xc99859,oak:0x754932,pitch:0x281f22,
  copper:0x477466,iron:0x3f4744
}
const {cos,sin,min}=Math
// The water is opaque. The innermost 84% of the inlet is always inside
// its irregular bank, even between the knots of the shore profile. Omit
// sealed faces below that surface and compact the remaining buffers.
function submerged({p,c,uv,f}) {
  const index=new Int32Array(p.length/3)
  let n=0
  for(let k=0;k<index.length;k++){
    const i=k*3
    if(p[i+1]<highWater-.024&&(p[i]/33.54)**2+((p[i+2]-310)/26.25)**2<.84*.84)
      index[k]=-1
  }
  for(let i=0;i<f.length;i+=3){
    const a=f[i],b=f[i+1],d=f[i+2]
    if(index[a]===-1&&index[b]===-1&&index[d]===-1)continue
    f[n++]=a;f[n++]=b;f[n++]=d
  }
  if(n===f.length)return
  f.length=n
  for(const k of f)index[k]=1
  n=0
  for(let k=0;k<index.length;k++)if(index[k]===1){
    index[k]=n
    for(let j=0;j<3;j++){
      p[3*n+j]=p[3*k+j]
      c[3*n+j]=c[3*k+j]
    }
    uv[2*n]=uv[2*k];uv[2*n+1]=uv[2*k+1]
    n++
  }
  p.length=c.length=n*3;uv.length=n*2
  for(let k=0;k<f.length;k++)f[k]=index[f[k]]
}

// A wall can run uninterrupted from the mud to the parapet. Split its
// faces at the levels reached by standing water, moss and dried salt,
// keeping the original winding, shade and roof coordinates. The cuts
// share edge vertices and never put a second face on top of the first.
function saltLine({p,c,uv,f}) {
  const level=[]
  for(let i=0;i<p.length;i+=3)
    level.push(p[i+1]-.112*(noise(.941*p[i],1.132*p[i+2],183)-.5))
  const source=f.slice(),shared=new Map(),heights=[1.14,1.387,1.614]
  f.length=0
  function emit(poly) {
    for(let i=2;i<poly.length;i++)f.push(poly[0],poly[i-1],poly[i])
  }
  function split(a,b,h) {
    const key=a<b?a+65536*b:b+65536*a
    let i=shared.get(key)
    if(i!==undefined)return i
    const t=(h-level[a])/(level[b]-level[a])
    i=level.length
    for(let j=0;j<3;j++){
      p.push((1-t)*p[a*3+j]+t*p[b*3+j])
      c.push((1-t)*c[a*3+j]+t*c[b*3+j])
    }
    for(let j=0;j<2;j++)uv.push((1-t)*uv[a*2+j]+t*uv[b*2+j])
    level.push(h)
    shared.set(key,i)
    return i
  }
  for(let i=0;i<source.length;i+=3){
    let poly=source.slice(i,i+3)
    const minH=min(level[poly[0]],level[poly[1]],level[poly[2]])
    const maxH=Math.max(level[poly[0]],level[poly[1]],level[poly[2]])
    for(const h of heights){
      if(minH>=h)continue
      if(maxH<=h)break
      const low=[],high=[]
      let a=poly.at(-1)
      for(const b of poly){
        if((level[a]-h)*(level[b]-h)<0){
          const k=split(a,b,h)
          low.push(k);high.push(k)
        }
        if(level[b]<=h)low.push(b)
        if(level[b]>=h)high.push(b)
        a=b
      }
      emit(low)
      poly=high
    }
    emit(poly)
  }
  return level
}

// Keep the same line pitch as the old city. The joints, however, are
// broader in these early foundations, and there is a dark band of silt
// below the last flood line. Broken off corners expose warmer stone.
function tideMark(part,cut=false) {
  const levels=cut?saltLine(part):null
  const {p,c}=part
  for(let k=0;k<p.length;k+=3){
    const h=p[k+1]
    if(h>5.4)continue
    const x=p[k],z=p[k+2]
    const streak=noise(x*1.51,z*1.51,426)
    const water=smooth(2.16+.74*streak,.91,h)
    const damp=smooth(3.63+streak*1.17,1.29,h)*(.167+.833*streak)
    const shade=(1-.387*damp)*(1-.416*water)
    if(levels){
      const l=levels[k/3]
      const stain=smooth(1.58,1.142,l)
      const crust=smooth(1.178,1.379,l)*smooth(1.615,1.39,l)*(.13+.91*streak)
      c[k]*=shade*(1-.272*stain+.77*crust)
      c[k+1]*=shade*(1+.294*stain+.951*crust)
      c[k+2]*=shade*(1+.292*stain-.203*crust)
    }else{
      c[k]*=shade*(1-.347*water)
      c[k+1]*=shade
      c[k+2]*=shade*(1+.175*water)
    }
  }
}
const kinds={wall:'cityAshlar',trim:'cityStone',spire:'citySpire',roof:'cityRoof',
  gilt:'cityBrass',glass:'cityGlass',oak:'cityOak',iron:'cityIron',flags:'cloth'}
export function setDown({studio,dress},body,title,range,shadow=true,light) {
  for(const [key,kind] of Object.entries(kinds)){
    const part=body[key]
    if(!part?.count)continue
    submerged(part)
    if(!part.count)continue
    if(key==='wall'||key==='trim'||key==='roof')tideMark(part,key!=='trim')
    const name='The Sunken See · '+title+' · '+key
    if(key==='wall')dress(part,name,range,shadow,.153)
    else{
      const pigment=key==='trim'?'stonework':
        key==='glass'&&light?light:studio.material(kind,{kind,side:DoubleSide})
      studio.mount(part,pigment,name,range,shadow&&key!=='glass'&&key!=='gilt')
    }
    part.p.length=part.c.length=part.uv.length=part.f.length=0
  }
}

// A bundle of reed-thin shafts rises out of a nearly submerged plinth.
// The last ring and the abacus are omitted on a fractured column.
export function shaft(q,x,z,base,h,r,ornate=false,broken=false){
  const a=PI/8
  const foot=min(1.19*r,h*.213),neck=h-foot
  band(q.trim,x,base,z,1.16*r,foot*.45,C.tuff,.843,8,1.27*r)
  band(q.trim,x,base+foot*.441,z,r*.966,foot*.56,C.break,.926,8,r*1.174)
  band(q.wall,x,base+foot,z,r*.843,neck-(broken?0:foot*.783),C.ash,.947,8,r*.931)
  if(ornate)for(let i=0;i<6;i++){
    const f=i*TAU/6,dx=.84*r*cos(f),dz=.84*r*sin(f)
    q.trim.prism(x+dx,base+foot*.623,z+dz,.231*r,.179*r,
      h-(broken?.674+.242*sin(5*f):1.333)*foot,C.break,6,1,a)
  }
  if(broken){
    band(q.trim,x,base+h-.106,z,r*.773,.143,C.break,.947,8,r*.878)
    return
  }
  band(q.trim,x,base+h-.89*foot,z,.973*r,.144*foot,C.ivory,.984,8)
  band(q.trim,x,base+h-.75*foot,z,1.177*r,.532*foot,C.break,.875,8,.832*r)
  band(q.trim,x,base+h-.22*foot,z,1.25*r,.221*foot,C.ivory,1.094,8)
}

export function crocket(q,x,y,z,r,h,broken=false) {
  band(q.trim,x,y,z,r*1.144,h*.097,C.ivory,.921,4,r)
  band(q.wall,x,y+h*.095,z,r*.894,h*.227,C.break,.917,4,r)
  band(q.trim,x,y+h*.321,z,r*1.072,h*.043,C.ivory,1.073,4,.899*r)
  if(broken){
    q.trim.prism(x,y+h*.362,z,r*.929,r*.625,h*.15,C.tuff,5)
    return
  }
  needle(q,x,y+h*.362,z,r*1.07,h*.638,4,C.copper,1)
  // Folded leaves spring out of the seams of the copper cap. Each is
  // rooted just inside a hip, with a smaller return towards the finial.
  for(const s of [-1,1])for(const b of [.451,.576,.701]){
    const u=(.957-b)*1.766
    const w=(1.23-b)*r
    const tip=(a,t,d,g)=>[x+s*(u*r+a*w),y+b*h+t*w,z+u*r*.886,d*w,g]
    q.trim.tube([tip(-.19,-.153,.19,.48),tip(.172,.143,.152,.764),
      tip(.21,.449,.207,.963),tip(-.052,.773,.014,.713)],C.ash,5)
  }
}

// Roll a collapsed wall about its buried foot before positioning it.
export function settle(out,p,x,y,z,yaw=0,roll=0,fall=0,s=1){
  for(const q of Object.values(p)){
    if(!q?.p)continue
    for(let i=0;i<q.p.length;i+=3){
      const dx=q.p[i],dy=q.p[i+1],dz=q.p[i+2]
      const u=dx*cos(roll)-dy*sin(roll),v=dx*sin(roll)+dy*cos(roll)
      q.p[i]=u
      q.p[i+1]=v*cos(fall)-dz*sin(fall)
      q.p[i+2]=v*sin(fall)+dz*cos(fall)
    }
  }
  place(out,p,x,y,z,yaw,s)
}

export function hoop(out,x,y,z,r,w,tint,n=24,depth=0,phase=0,end=TAU){
  // Use the radius of the circle as the section axis at both ends.
  // Independent end tangents would put two small wedges on one plane.
  out.surface(tint,6,n,(u,v)=>{
    const angle=phase+end*v,radial=r+w*cos(TAU*u)
    return [x+radial*sin(angle),y+radial*cos(angle),z+w*(1+depth)*sin(TAU*u),1,u,r*end*v]
  })
}
