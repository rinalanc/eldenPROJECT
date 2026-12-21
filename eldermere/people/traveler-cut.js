import {Etch, mix, range, spline, TAU, vec} from './etch.js'

const {sin,cos,abs,pow}=Math

// These are regions of the traveller's print plate. Keep the local (u,v)
// in [0,1] on every piece, with v pointing along the fibres or the hide.
export const grain={
  wool:0, brim:2, pleat:4, lock:6, skin:8, hide:10, brass:12, stone:14,
  ash:16, felt:18, flax:20, bone:22, cordovan:24
}

export class Cut extends Etch {
  constructor() {
    super()
    this.tile=0
    this.joins=[]
  }
  as(tile) {
    this.tile=tile
    return this
  }
  surface(color,n,m,point,wrap=true,loop=false,flip=false) {
    // The two ends of a full-width panel have separate UVs but a common
    // normal. Sharing just one vertex would stretch the last engraved line
    // all the way across the model at the centre of the back.
    const offset=this.uv.length
    const split=wrap&&n>=6&&this.tile!==0
    super.surface(color,n,m,point,wrap&&!split,loop,flip)
    if(split)this.joins.push(offset/2,n,m+!loop)
    if(this.tile)for(let i=offset;i<this.uv.length;i+=2)this.uv[i]+=this.tile
    return this
  }
  // Re-cut only the plain leather, preserving thread, horn and metal.
  dyeHide() {
    for(let i=0;i<this.uv.length;i+=2){
      const local=this.uv[i]-grain.hide
      if(local>=0&&local<=1)this.uv[i]=grain.cordovan+local
    }
  }
  geometry(){
    const geo=super.geometry(),norm=geo.attributes.normal
    const a=vec(),b=vec()
    for(let i=0;i<this.joins.length;i+=3){
      const [start,n,rows]=this.joins.slice(i,i+3)
      for(let j=0;j<rows;j++){
        const u=start+j*(n+1),v=u+n
        a.fromBufferAttribute(norm,u).add(b.fromBufferAttribute(norm,v)).normalize()
        norm.setXYZ(u,a.x,a.y,a.z)
        norm.setXYZ(v,a.x,a.y,a.z)
      }
    }
    return geo
  }
}

export const xyz=p=>p.slice(0,3)
export const samples=(n,at)=>Array.from({length:n+1},(_,i)=>at(i/n,i))
export const signed=(x,p)=>Math.sign(x)*pow(abs(x),p)
export const bump=x=>Math.exp(-x*x)

// A flat strap measured across the skin, with a rounded lip on each
// side. The optional stitch runs are attached to exactly the same frame.
export function thong(b,paths,width,thickness,color,steps,welt,thread,slope=0) {
  const rail=samples(steps,t=>spline(paths,t))
  const rows=rail.map(([x,y,z,w=1],i)=>{
    const [x0,y0,z0]=rail[i?i-1:i],[x1,y1,z1]=rail[i<steps?i+1:i]
    const t=vec(x1-x0,y1-y0,z1-z0).normalize()
    const side=vec(1,0,0).addScaledVector(t,-t.x).normalize()
    if(slope)side.applyAxisAngle(t,slope*range(i/steps,.11,.37)*range(i/steps,.925,.68))
    const n=vec().crossVectors(t,side)
    return [x,y,z,w,side.x,side.y,side.z,n.x,n.y,n.z]
  })
  function frame(r,u,d=0){
    const [x,y,z,w,sx,sy,sz,nx,ny,nz]=r
    const dx=u*w*width,dz=d*thickness
    return [x+sx*dx+nx*dz,y+sy*dx+ny*dz,z+sz*dx+nz*dz]
  }
  const at=(u,v,d=1)=>frame(spline(rows,v),u,d)
  b.as(grain.hide).surface(color,10,steps,(u,v,i,j)=>{
    const a=TAU*u,c=cos(a),s=sin(a)
    return [...frame(rows[j],signed(c,.47),signed(s,.45)),.83+.15*s+.045*sin(v*27)+.052*cos(4*a)]
  })
  if(welt)for(const s of [-1,1]){
    b.line(welt,rows.map(r=>frame(r,s*.91,.78)),.0028,4,steps)
    if(thread)sew(b,(v,side)=>at(s*(.68+side*.045),v,1.03),thread,steps+1,.00132)
  }
  return at
}

// Running stitch. The short raised sections are a sliver of thread, not
// closed tubes. The reverse passes are hidden on the inside of the seam.
export function sew(b,at,color,n,r=.0017,from=0,to=1) {
  const base=b.tile
  b.as(grain.flax)
  const d=(to-from)/n
  for(let j=0;j<n;j++) {
    const t=from+(j+.51+.036*sin(j*11.6))*d
    const size=d*(.315+.056*cos(12.89*j))
    const a=at(t-size,-1),c=at(t+size,1)
    const left=at(t,-1),right=at(t,1)
    const side=vec(right[0]-left[0],right[1]-left[1],right[2]-left[2]).normalize()
    const p=at(t,0)
    b.surface(color,1,2,(u,v)=>{
      const x=v===.5?p:v===0?a:c
      const w=(2*u-1)*r*(v===.5?1:.36)
      return [x[0]+w*side.x,x[1]+w*side.y,x[2]+w*side.z,.59+.58*sin(v*Math.PI)]
    },false)
  }
  b.as(base)
}

// Elliptical sweeps with an optional flare. The keys include the actual
// half-width, allowing forms to taper, split, then close to a thin point.
export function lock(b,color,keys,axis,depth=.62,m=10,n=7,twist=0) {
  const rows=samples(m,v=>spline(keys,v))
  const east=vec(...axis)
  const frames=rows.map((r,j)=>{
    const a=rows[j===0?0:j-1],c=rows[j<m?j+1:m]
    const t=vec(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize()
    east.addScaledVector(t,-t.dot(east)).normalize()
    const normal=vec().crossVectors(t,east)
    return [east.x,east.y,east.z,normal.x,normal.y,normal.z]
  })
  b.surface(color,n,m,(u,v,i,j)=>{
    const [x,y,z,r]=rows[j],g=frames[j]
    const a=u*TAU+twist*v
    const c=cos(a)*r,s=sin(a)*r*depth
    const light=(.97-.181*cos(2*a)+.119*sin(3*a+.76*v))*(.52+.48*range(v,0,.29))*(1-.23*range(v,.72,1))
    return [x+g[0]*c+g[3]*s,y+g[1]*c+g[4]*s,z+g[2]*c+g[5]*s,light]
  })
}

// Cross section of a heavy fold. The broad crown catches light, a close
// return on just one side of it leaves a narrow trough of dark wool.
export function fold(phase) {
  const a=phase+.31*sin(phase-.82)
  return sin(a)-.257*cos(a*2-.41)+.113*sin(3*a+.39)
}
export function loopAt(b,hue,point,radius,n=46) {
  const line=Array.from({length:n},(_,i)=>xyz(point(TAU*i/n)))
  b.loop(hue,line,radius,4,n)
}
export function shade(b,first,fn) {
  for(let i=first*3;i<b.p.length;i+=3){
    const f=fn(b.p[i],b.p[i+1],b.p[i+2])
    b.c[i]*=f
    b.c[i+1]*=f
    b.c[i+2]*=f
  }
}
