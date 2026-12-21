import * as THREE from 'three'
import { Etch, vec, spline, TAU, range, mix, clamp, dice } from '../../people/etch.js'
export { vec, spline, TAU, range, mix, clamp, dice }

const {sin,cos,max,abs,pow}=Math
export const ash=0xcac0a1, shell=0xd8cbae, root=0x9a8566, honey=0xb89e75
export const enamel=0xe7d5a6, shale=0x493b32, horn=0xa08969

export class Fossil extends Etch {
  get count(){return this.p.length/3}
  geometry(){
    const geo=super.geometry()
    geo.computeBoundingBox()
    return geo
  }
  // Tint the buried edges and set patches of mineral stain across the seams
  // of adjacent bones in world space. The cuts themselves darken separately.
  weather(land){
    for(let i=0;i<this.p.length;i+=3){
      const x=this.p[i],y=this.p[i+1],z=this.p[i+2]
      const level=y-land.heightAt(x,z)
      const m=sin(x*2.61+y*1.17+sin(z*3.83))*.43+sin(z*2.16-y*3.33)*.22
      const q=.54*sin(x*1.74+sin(y*.62-z*.84)*2)+.48*cos(z*1.12+y*1.31)
      const stain=.46*sin(y*1.26+.7*z+.31*x)+.43*sin(.29*z-.69*y+q)
      const fleck=sin(.78*x+z*.45+1.29*stain)
      const silt=range(level+1.74*m+.95*fleck,5.17,.17)
      const scab=range(1.26*stain+.78*q,.48,1.31)
      const moss=range(m+q+.41*silt+stain,.14,1.39)
      const tawny=range(level+.64*q+fleck*.69,3.43,.11)
      const light=.483*(1-.54*silt)*(1+.21*m+.138*q)*(1-.46*scab)
      this.c[i]*=light*(.83-.51*moss+.21*tawny)
      this.c[i+1]*=light*(.93-.35*moss-.28*tawny)
      this.c[i+2]*=light*(1.01-.49*moss-.37*tawny)
    }
    return this
  }
}

// A tapering sweep on a parallel-transported frame. Profiles are x, y, z,
// breadth, depth ratio and value. Broken ends turn in on themselves, exposing
// a deeply recessed canal and the splintered inner edge of the bone.
export function bone(b,keys,n=10,m=10,{
  axis=[1,0,0],color=ash,squash=1,seed=0,snap=0,cut=.13,twist=.38,
  flute=0,rings=0,tip=0,cap=false
}={}){
  const rows=Array.from({length:m+1},(_,i)=>spline(keys,i/m))
  const a=vec(...axis),d=vec(),last=vec(),v=vec(),rot=new THREE.Quaternion()
  const frames=rows.map((l,j)=>{
    const prev=rows[j-1]||l,next=rows[j+1]||l
    d.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize()
    if(!j){
      if(abs(d.dot(a))>.954)a.set(0,abs(d.y)<.86?1:0,abs(d.y)<.86?0:1)
      a.addScaledVector(d,-d.dot(a)).normalize()
    }else a.applyQuaternion(rot.setFromUnitVectors(last,d))
    last.copy(d)
    v.crossVectors(d,a)
    return [a.x,a.y,a.z,v.x,v.y,v.z]
  })
  const end=snap?[[.82,.72,1.09],[.54,.43,.41],[.41,-.57,.13],[.012,-.91,.043]]:cap?[[.06,.027,.59]]:[]
  const old=b.count
  b.surface(color,n,m+end.length,(u,w,i,k)=>{
    const j=Math.min(m,k),t=j/m,[x,y,z,r,flat=1,shade=1]=rows[j],f=frames[j]
    const a=u*TAU,angle=a+twist*t,slant=sin(3*a+seed+1.14*t)
    const grain=.042*sin(5*a+seed+t*4.1)+.063*slant+.03*sin(11*a+seed+t*14)
    const cleft=pow(max(0,cos(2*a+.37*sin(8*t)+seed)),6)
    const grooves=sin(a*7+t*1.76)*flute
    const annulus=sin(t*TAU*rings+sin(a*3+seed)*.55)
    const ridge=rings?.062*annulus+.016*sin(t*TAU*rings*2):0
    const width=max(.009,r)*(1+grain-cut*cleft+grooves+ridge)
    let radius=width,advance=0,gain=1
    if(snap){
      const chip=(.81*cos(2*a+seed)+.31*slant+.41*sin(7*a+seed)+.19*cos(11*a))
      const fracture=range(t,.77,1)
      advance=chip*fracture*snap
      gain-=.13*fracture+.09*fracture*sin(5*a)
    }
    if(k>m){
      const [inset,slope,l]=end[k-m-1]
      radius*=inset
      advance=advance*inset+r*(slope-.92*inset)
      gain=l
    }
    const s=cos(angle)*radius,h=sin(angle)*radius*flat*squash
    const light=(.97+.84*grain-.94*cut*cleft+1.9*grooves+1.32*ridge)*gain*shade*(1-tip*range(t,.36,1))
    return [x+s*f[0]+h*f[3]+advance*d.x,y+s*f[1]+h*f[4]+advance*d.y,z+s*f[2]+h*f[5]+advance*d.z,light]
  })
  // Attachment points for epiphyses, tendrils and the occasional spined edge.
  return (a,t)=>{
    const id=3*(old+Math.round(t*m)*n+(Math.round(a*n)%n+n)%n)
    return b.p.slice(id,id+3)
  }
}

export function block(work,point,x,z,r,low,high,pass=false){
  const [px,py,pz]=point(x,low,z)
  work.nav.trunk(px,pz,r,high-low,py,pass)
}
