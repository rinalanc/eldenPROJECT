import {Carving,glaze} from '../carve.js'
import {noise,mix,TAU} from '../land.js'

const {cos,sin,max,min,floor,exp}=Math
export const bronze=0xb28648, leaf=0xe0ba6c, iron=0x564435, copper=0x58694f
export const ash=0xb39d77, coal=0x281c19, rust=0x8a412b
export const bell=x=>exp(-x*x)
export const seq=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n,j))
export const slabs=()=>({mass:new Carving(),border:new Carving(),chase:new Carving(),gilt:new Carving()})

// The profiles are measured at anatomical landmarks. Interpolate in
// their own parameter so a section can double back over the one below it.
export function sample(keys,t) {
  const q=max(0,min(t,1))*(keys.length-1)
  const j=min(keys.length-2,floor(q)),v=q-j
  const a=keys[max(0,j-1)],b=keys[j],c=keys[j+1],d=keys[min(j+2,keys.length-1)]
  return b.map((p,i)=>mix(p,c[i],v*v*(3-2*v))+.5*v*(1-v)*((c[i]-a[i])*(1-v)-(d[i]-p)*v))
}

export function profile(out,color,sides,steps,keys,sculpt) {
  const rows=seq(steps,t=>sample(keys,t))
  out.surface(color,sides,steps,(u,t,i,j)=>{
    const [y,x,z,w,d,b=1]=rows[j],a=u*TAU
    const p=[x+w*sin(a),y,z+d*cos(a),b]
    return sculpt?sculpt(p,a,t,rows[j]):p
  })
}
export function stroke(out,keys,rgb,n=8,density=2) {
  out.tube(seq((keys.length-1)*density,t=>sample(keys,t)),rgb,n)
}
export function bead(out,[x,y,z],w,h,d,dye,n=9,k=6) {
  out.surface(dye,n,k,(u,v)=>{
    const a=u*TAU,b=(v-.5)*Math.PI
    return [x+w*cos(b)*sin(a),y+h*sin(b),z+d*cos(b)*cos(a),.84+.13*sin(b)]
  })
}
export function riven(out,tint,bark,keys,sides=11,n=2,scale=.082) {
  const line=seq((keys.length-1)*n,t=>sample(keys,t))
  out.tube(line,tint,sides,1,(p,a,j)=>{
    const q=line[j],f=j/(line.length-1)
    const v=cos(6*a+f*5.4)+.71*cos(3*a-f*4.32)+.432*sin(8*a+1.313)
    const radial=scale*v
    const x=p[0]+radial*(p[0]-q[0]),y=p[1]+radial*(p[1]-q[1]),z=p[2]+radial*(p[2]-q[2])
    const age=noise(x*.853+z*.268,y*1.07,571)
    return [x,y,z,p[3]*(.827+.261*age+.93*radial),p[4],p[5],glaze(tint,bark,.71*age*age)]
  })
}
export function brokenLine(out,at,color,width,n,seed=0) {
  const chain=seq(n,(t,j)=>{
    const k=j%n?sin(19.123*j+seed)*.062:0
    return [...at(t,k).slice(0,3),width*(.28+.74*sin(t*3.142))*(1+.18*sin(j*6.8)),.89]
  })
  out.tube(chain,color,4)
}
